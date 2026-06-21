"""
summarizer_agent.py
-------------------
Agent 3: Summarization Agent

Responsibility:
    Condense and synthesise the raw research data collected by the Research Agent
    into structured insights: key findings, major trends, and an executive summary.

Input State Fields:
    - topic         (str):        The original research topic.
    - subtopics     (list[str]):  The list of subtopics.
    - research_data (dict[str, str]): The aggregated research per subtopic.

Output State Fields:
    - summary (str): JSON-serialised string containing key_findings, major_trends, summary.
"""

import json
import logging
import re

from services.gemini_service import call_gemini
from workflow.activity_log import log_event
from workflow.state import ResearchState

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Prompt template
# ---------------------------------------------------------------------------

_SUMMARIZER_PROMPT = """\
You are an expert research analyst. You have been given raw research data collected
from multiple web sources across several subtopics related to the topic below.

Your task is to synthesise this raw data into structured insights.

Research Topic: {topic}

Raw Research Data:
{research_text}

Instructions:
- Identify 5–8 key findings (specific, factual, insightful statements).
- Identify 3–5 major trends (broader patterns or directional movements).
- Write a concise summary paragraph (150–250 words) that captures the essence of the research.
- Remove any duplication. Be precise and factual.
- Return ONLY a valid JSON object. No markdown, no explanation.

Output format:
{{
  "key_findings": [
    "Finding 1",
    "Finding 2"
  ],
  "major_trends": [
    "Trend 1",
    "Trend 2"
  ],
  "summary": "A concise paragraph summarising all research."
}}
"""


# ---------------------------------------------------------------------------
# Agent node function
# ---------------------------------------------------------------------------

async def summarizer_node(state: ResearchState) -> ResearchState:
    """
    LangGraph node: Summarization Agent.

    Calls Gemini with all collected research and extracts key findings,
    trends, and a summary. Updates and returns the shared ResearchState.
    """
    topic: str = state["topic"]
    research_data: dict[str, str] = state["research_data"]

    logger.info("[SummarizerAgent] Summarising research for topic: %r", topic)

    logs = log_event(state, "Summarization Agent Started", level="progress")
    state = {**state, "current_agent": "Summarizer", "activity_logs": logs}

    # Combine all subtopic research into one blob
    research_text = _combine_research(research_data)

    prompt = _SUMMARIZER_PROMPT.format(topic=topic, research_text=research_text)
    raw_response = await call_gemini(prompt)

    summary_str = _parse_summary(raw_response)

    logger.info("[SummarizerAgent] Summary generated (%d chars).", len(summary_str))
    logs = log_event(state, "Research Summary Generated", level="success")
    completed = [*state.get("completed_agents", []), "Summarizer"]
    return {
        **state,
        "summary": summary_str,
        "completed_agents": completed,
        "activity_logs": logs,
    }


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _combine_research(research_data: dict[str, str]) -> str:
    """Concatenate all subtopic research blobs into one formatted string."""
    parts: list[str] = []
    for subtopic, content in research_data.items():
        parts.append(f"### {subtopic}\n{content}\n")
    return "\n".join(parts)


def _parse_summary(raw: str) -> str:
    """
    Parse Gemini's response into a JSON string.
    Validates the structure and re-serialises cleanly.
    """
    cleaned = re.sub(r"```(?:json)?\s*", "", raw).strip().rstrip("`").strip()

    try:
        data = json.loads(cleaned)
        # Validate required keys
        for key in ("key_findings", "major_trends", "summary"):
            if key not in data:
                raise ValueError(f"Missing key in summary output: {key!r}")
        return json.dumps(data, indent=2)
    except (json.JSONDecodeError, ValueError) as exc:
        logger.error("[SummarizerAgent] Failed to parse summary: %s\nRaw: %s", exc, raw)
        raise RuntimeError(f"Summarizer Agent failed to parse output: {exc}") from exc

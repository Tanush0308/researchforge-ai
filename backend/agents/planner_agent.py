"""
planner_agent.py
----------------
Agent 1: Planner Agent

Responsibility:
    Break a high-level research topic into 5–7 focused, non-generic subtopics
    that will guide the subsequent research phase.

Input State Fields:
    - topic (str): The user-supplied research topic.

Output State Fields:
    - subtopics (list[str]): Generated list of subtopics.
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

_PLANNER_PROMPT = """\
You are an expert research planner. Your task is to decompose a broad research topic
into 5 to 7 specific, meaningful, and non-overlapping subtopics.

Rules:
- Each subtopic must be focused and actionable for a researcher.
- Avoid generic subtopics like "Overview" or "Introduction".
- Subtopics should together provide comprehensive coverage of the topic.
- Return ONLY a valid JSON object. No markdown, no explanation.

Output format:
{{
  "subtopics": [
    "Subtopic 1",
    "Subtopic 2",
    "Subtopic 3",
    "Subtopic 4",
    "Subtopic 5"
  ]
}}

Research Topic: {topic}
"""


# ---------------------------------------------------------------------------
# Agent node function
# ---------------------------------------------------------------------------

async def planner_node(state: ResearchState) -> ResearchState:
    """
    LangGraph node: Planner Agent.

    Calls Gemini to generate a structured list of subtopics from the topic.
    Updates and returns the shared ResearchState.
    """
    topic: str = state["topic"]
    logger.info("[PlannerAgent] Starting for topic: %r", topic)

    logs = log_event(state, "Planner Agent Started", level="progress")
    state = {**state, "current_agent": "Planner", "activity_logs": logs}

    prompt = _PLANNER_PROMPT.format(topic=topic)
    raw_response = await call_gemini(prompt)

    # Parse JSON — strip any accidental markdown fences if present
    subtopics = _parse_subtopics(raw_response)

    logger.info("[PlannerAgent] Generated %d subtopics: %s", len(subtopics), subtopics)

    logs = log_event(
        state, f"Generated {len(subtopics)} Research Subtopics", level="success"
    )
    completed = [*state.get("completed_agents", []), "Planner"]
    return {
        **state,
        "subtopics": subtopics,
        "completed_agents": completed,
        "activity_logs": logs,
    }


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _parse_subtopics(raw: str) -> list[str]:
    """
    Parse Gemini's response into a list of subtopic strings.
    Handles edge cases where the model wraps the JSON in markdown code fences.
    """
    # Strip markdown code fences if present
    cleaned = re.sub(r"```(?:json)?\s*", "", raw).strip().rstrip("`").strip()

    try:
        data = json.loads(cleaned)
        subtopics: list[str] = data.get("subtopics", [])
        if not subtopics:
            raise ValueError("Empty subtopics list returned by model.")
        return subtopics
    except (json.JSONDecodeError, ValueError) as exc:
        logger.error("[PlannerAgent] Failed to parse subtopics: %s\nRaw: %s", exc, raw)
        raise RuntimeError(f"Planner Agent failed to parse subtopics: {exc}") from exc

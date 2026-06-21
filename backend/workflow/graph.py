"""
graph.py
--------
LangGraph workflow orchestration for ResearchForge AI.

Pipeline:
    planner_node → research_node → summarizer_node → report_node → END

Each node is an async function that receives the current ResearchState,
performs its work, and returns an updated ResearchState.

Adding a new agent (Phase 2) requires only:
    1. Import the new node function.
    2. Call graph.add_node(...) and graph.add_edge(...) in build_graph().
    3. Add the new field to ResearchState in state.py.

Phase 1 upgrade:
    - run_research_workflow() now returns the FULL final ResearchState (not
      just the report string) so the API can expose every artifact:
      subtopics, research_notes, sources, summary, completed_agents, etc.
    - run_research_workflow_stream() is a new async generator that yields a
      ("agent_start" | "agent_complete" | "final" | "error", payload) tuple
      after every pipeline step, by invoking the LangGraph compiled runnable
      with stream_mode="values". This powers the real-time SSE endpoint
      that drives the Agent Pipeline panel in the frontend (Objective 2/6).
"""

import logging
import time

from langgraph.graph import StateGraph, END

from agents.planner_agent import planner_node
from agents.research_agent import research_node
from agents.summarizer_agent import summarizer_node
from agents.report_agent import report_node
from workflow.quality import compute_quality_score
from workflow.source_analytics import compute_source_analytics
from workflow.state import ResearchState

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Node names (string constants — avoids typos across the codebase)
# ---------------------------------------------------------------------------

NODE_PLANNER = "planner"
NODE_RESEARCH = "research"
NODE_SUMMARIZER = "summarizer"
NODE_REPORT = "report_generator"

# Ordered list of (node_name, display_name) — used to drive agent-status
# bookkeeping for the streaming endpoint without hardcoding the workflow
# shape anywhere else. Adding a Phase 2 agent only requires appending here
# AND registering it in build_graph() below.
PIPELINE_STEPS: list[tuple[str, str]] = [
    (NODE_PLANNER, "Planner"),
    (NODE_RESEARCH, "Research"),
    (NODE_SUMMARIZER, "Summarizer"),
    (NODE_REPORT, "Report"),
]


# ---------------------------------------------------------------------------
# Graph construction
# ---------------------------------------------------------------------------

def build_graph() -> StateGraph:
    """
    Construct and compile the ResearchForge LangGraph StateGraph.

    Returns:
        A compiled LangGraph runnable ready to invoke.
    """
    graph = StateGraph(ResearchState)

    # Register all agent nodes
    graph.add_node(NODE_PLANNER, planner_node)
    graph.add_node(NODE_RESEARCH, research_node)
    graph.add_node(NODE_SUMMARIZER, summarizer_node)
    graph.add_node(NODE_REPORT, report_node)

    # Define the linear execution pipeline
    graph.set_entry_point(NODE_PLANNER)
    graph.add_edge(NODE_PLANNER, NODE_RESEARCH)
    graph.add_edge(NODE_RESEARCH, NODE_SUMMARIZER)
    graph.add_edge(NODE_SUMMARIZER, NODE_REPORT)
    graph.add_edge(NODE_REPORT, END)

    compiled = graph.compile()
    logger.info("LangGraph workflow compiled successfully.")
    return compiled


# Compile once at module import time (re-used across all requests)
_research_graph = build_graph()


def _seed_state(topic: str) -> ResearchState:
    """Build the initial ResearchState — only the topic is known at the start."""
    return {
        "topic": topic,
        "subtopics": [],
        "research_data": {},
        "research_notes": {},
        "sources": [],
        "summary": "",
        "report": "",
        "current_agent": "",
        "completed_agents": [],
        "activity_logs": [],
        "quality_score": {},
        "research_duration": 0.0,
        "source_analytics": {},
    }


def _finalize_metrics(state: ResearchState) -> ResearchState:
    """
    Compute the deterministic, non-LLM derived metrics (Features 3 & 4) from
    the final pipeline state. Called once research_data/sources/notes are
    all available — i.e. after the Report Agent has finished.
    """
    quality_score = compute_quality_score(
        state.get("subtopics", []),
        state.get("sources", []),
        state.get("research_notes", {}),
    )
    source_analytics = compute_source_analytics(state.get("sources", []))
    return {
        **state,
        "quality_score": quality_score,
        "source_analytics": source_analytics,
    }


# ---------------------------------------------------------------------------
# Public interface — blocking (non-streaming)
# ---------------------------------------------------------------------------

async def run_research_workflow(topic: str) -> ResearchState:
    """
    Execute the full multi-agent research workflow for a given topic.

    Args:
        topic: The user-supplied research topic.

    Returns:
        The full final ResearchState (subtopics, research_notes, sources,
        summary, report, completed_agents, etc.)

    Raises:
        RuntimeError: If any agent node fails, or no report was generated.
    """
    logger.info("Starting research workflow for topic: %r", topic)

    start_time = time.monotonic()
    initial_state = _seed_state(topic)
    final_state: ResearchState = await _research_graph.ainvoke(initial_state)
    elapsed = time.monotonic() - start_time

    if not final_state.get("report"):
        raise RuntimeError("Workflow completed but no report was generated.")

    final_state = _finalize_metrics({**final_state, "research_duration": round(elapsed, 2)})

    logger.info(
        "Research workflow complete in %.2fs. Report length: %d chars.",
        elapsed,
        len(final_state["report"]),
    )
    return final_state


# ---------------------------------------------------------------------------
# Public interface — streaming (drives the real-time Agent Pipeline UI)
# ---------------------------------------------------------------------------

async def run_research_workflow_stream(topic: str):
    """
    Execute the workflow step-by-step, yielding progress events as each
    agent starts and completes. Intended to be consumed by an SSE endpoint.

    Yields:
        tuple[str, dict]: (event_type, payload)
            event_type is one of: "agent_start", "agent_complete", "final", "error"
    """
    logger.info("Starting STREAMING research workflow for topic: %r", topic)

    start_time = time.monotonic()
    state = _seed_state(topic)

    # Announce the very first agent before any node has run.
    yield ("agent_start", {"agent": PIPELINE_STEPS[0][1]})

    try:
        # stream_mode="values" yields the full state snapshot after each
        # node finishes executing — exactly what we need to broadcast
        # incremental progress to the frontend.
        async for step_state in _research_graph.astream(
            state, stream_mode="values"
        ):
            state = step_state
            completed = state.get("completed_agents", [])

            # Announce the agent that just started (the one before the
            # most-recently-completed one in pipeline order) and the one
            # that just completed.
            if completed:
                last_completed = completed[-1]
                yield (
                    "agent_complete",
                    {
                        "agent": last_completed,
                        "state": _public_snapshot(state),
                    },
                )

                # Figure out the next agent (if any) and announce its start
                names_in_order = [label for _, label in PIPELINE_STEPS]
                idx = names_in_order.index(last_completed)
                if idx + 1 < len(names_in_order):
                    yield ("agent_start", {"agent": names_in_order[idx + 1]})

        if not state.get("report"):
            raise RuntimeError("Workflow completed but no report was generated.")

        elapsed = time.monotonic() - start_time
        state = _finalize_metrics({**state, "research_duration": round(elapsed, 2)})

        yield ("final", _public_snapshot(state))

    except Exception as exc:
        logger.error("Streaming workflow failed for topic %r: %s", topic, exc, exc_info=True)
        yield ("error", {"message": str(exc)})


def _public_snapshot(state: ResearchState) -> dict:
    """Project the internal ResearchState into the API-facing shape (Objective 7)."""
    return {
        "topic": state.get("topic", ""),
        "subtopics": state.get("subtopics", []),
        "sources": state.get("sources", []),
        "research_notes": state.get("research_notes", {}),
        "summary": state.get("summary", ""),
        "report": state.get("report", ""),
        "completed_agents": state.get("completed_agents", []),
        "current_agent": state.get("current_agent", ""),
        "activity_logs": state.get("activity_logs", []),
        "quality_score": state.get("quality_score", {}),
        "research_duration": state.get("research_duration", 0.0),
        "source_analytics": state.get("source_analytics", {}),
    }

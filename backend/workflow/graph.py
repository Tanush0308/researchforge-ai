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
"""

import logging

from langgraph.graph import StateGraph, END

from agents.planner_agent import planner_node
from agents.research_agent import research_node
from agents.summarizer_agent import summarizer_node
from agents.report_agent import report_node
from workflow.state import ResearchState

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Node names (string constants — avoids typos across the codebase)
# ---------------------------------------------------------------------------

NODE_PLANNER = "planner"
NODE_RESEARCH = "research"
NODE_SUMMARIZER = "summarizer"
NODE_REPORT = "report_generator"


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


# ---------------------------------------------------------------------------
# Public interface
# ---------------------------------------------------------------------------

async def run_research_workflow(topic: str) -> str:
    """
    Execute the full multi-agent research workflow for a given topic.

    Args:
        topic: The user-supplied research topic.

    Returns:
        The final Markdown research report as a string.

    Raises:
        RuntimeError: If any agent node fails.
    """
    logger.info("Starting research workflow for topic: %r", topic)

    # Seed state — only the topic is known at the start
    initial_state: ResearchState = {
        "topic": topic,
        "subtopics": [],
        "research_data": {},
        "summary": "",
        "report": "",
    }

    final_state: ResearchState = await _research_graph.ainvoke(initial_state)

    report: str = final_state.get("report", "")
    if not report:
        raise RuntimeError("Workflow completed but no report was generated.")

    logger.info("Research workflow complete. Report length: %d chars.", len(report))
    return report

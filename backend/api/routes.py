"""
routes.py
---------
FastAPI API router for ResearchForge AI.

Endpoints:
    POST /api/research         — Run the multi-agent research workflow (blocking).
    POST /api/research/stream  — Run the workflow, streaming live agent progress via SSE.
    GET  /health                — Health check.
"""

import json
import logging

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from schemas.request import ResearchRequest
from schemas.response import ResearchResponse, HealthResponse
from workflow.graph import run_research_workflow, run_research_workflow_stream

logger = logging.getLogger(__name__)

router = APIRouter()


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------

@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Health Check",
    tags=["System"],
)
async def health_check() -> HealthResponse:
    """Return a simple health status to confirm the service is running."""
    return HealthResponse(status="ok")


# ---------------------------------------------------------------------------
# Research endpoint (blocking — returns the full final state at once)
# ---------------------------------------------------------------------------

@router.post(
    "/api/research",
    response_model=ResearchResponse,
    summary="Run Multi-Agent Research (blocking)",
    tags=["Research"],
)
async def run_research(request: ResearchRequest) -> ResearchResponse:
    """
    Trigger the full LangGraph multi-agent research pipeline and wait for
    the complete result.

    1. Planner Agent    — Generates subtopics.
    2. Research Agent   — Gathers information via Tavily, extracts notes & sources.
    3. Summarizer Agent — Extracts insights.
    4. Report Agent     — Produces the final Markdown report.

    Returns:
        Full transparency payload: topic, subtopics, sources, research_notes,
        summary, report, completed_agents.
    """
    topic = request.topic.strip()
    logger.info("Research request received for topic: %r", topic)

    try:
        final_state = await run_research_workflow(topic)
        return ResearchResponse(
            topic=final_state.get("topic", topic),
            subtopics=final_state.get("subtopics", []),
            sources=final_state.get("sources", []),
            research_notes=final_state.get("research_notes", {}),
            summary=final_state.get("summary", ""),
            report=final_state.get("report", ""),
            completed_agents=final_state.get("completed_agents", []),
            activity_logs=final_state.get("activity_logs", []),
            quality_score=final_state.get("quality_score") or None,
            research_duration=final_state.get("research_duration", 0.0),
            source_analytics=final_state.get("source_analytics") or None,
        )

    except RuntimeError as exc:
        logger.error("Workflow error for topic %r: %s", topic, exc, exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Research workflow failed: {exc}",
        ) from exc

    except Exception as exc:
        logger.error("Unexpected error for topic %r: %s", topic, exc, exc_info=True)
        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred. Please try again.",
        ) from exc


# ---------------------------------------------------------------------------
# Research endpoint (streaming — Server-Sent Events)
# ---------------------------------------------------------------------------

@router.post(
    "/api/research/stream",
    summary="Run Multi-Agent Research (live SSE progress)",
    tags=["Research"],
)
async def run_research_stream(request: ResearchRequest) -> StreamingResponse:
    """
    Same pipeline as /api/research, but streams real-time progress events
    over Server-Sent Events as each agent starts/completes, so the frontend
    Agent Pipeline panel reflects what is ACTUALLY happening on the backend
    rather than a simulated timer animation (Objective 2 & 6).

    Event stream format (each line is `data: <json>\\n\\n`):
        {"type": "agent_start",    "agent": "Planner"}
        {"type": "agent_complete", "agent": "Planner", "state": {...partial...}}
        {"type": "final",          "state": {...full payload, same shape as /api/research...}}
        {"type": "error",          "message": "..."}
    """
    topic = request.topic.strip()
    logger.info("Streaming research request received for topic: %r", topic)

    async def event_generator():
        try:
            async for event_type, payload in run_research_workflow_stream(topic):
                data = {"type": event_type, **payload}
                yield f"data: {json.dumps(data)}\n\n"
        except Exception as exc:  # pragma: no cover - defensive catch-all
            logger.error("SSE stream failed for topic %r: %s", topic, exc, exc_info=True)
            yield f"data: {json.dumps({'type': 'error', 'message': str(exc)})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )

"""
routes.py
---------
FastAPI API router for ResearchForge AI.

Endpoints:
    POST /api/research  — Run the multi-agent research workflow.
    GET  /health        — Health check.
"""

import logging

from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse

from schemas.request import ResearchRequest
from schemas.response import ResearchResponse, HealthResponse
from workflow.graph import run_research_workflow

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
# Research endpoint
# ---------------------------------------------------------------------------

@router.post(
    "/api/research",
    response_model=ResearchResponse,
    summary="Run Multi-Agent Research",
    tags=["Research"],
)
async def run_research(request: ResearchRequest) -> ResearchResponse:
    """
    Trigger the full LangGraph multi-agent research pipeline.

    1. Planner Agent   — Generates subtopics.
    2. Research Agent  — Gathers information via Tavily.
    3. Summarizer Agent — Extracts insights.
    4. Report Agent    — Produces the final Markdown report.

    Args:
        request: JSON body containing `topic` (str).

    Returns:
        JSON body containing `report` (str, Markdown-formatted).

    Raises:
        422: If the request body is invalid (handled by FastAPI/Pydantic).
        500: If any agent in the pipeline fails.
    """
    topic = request.topic.strip()
    logger.info("Research request received for topic: %r", topic)

    try:
        report = await run_research_workflow(topic)
        return ResearchResponse(report=report)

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

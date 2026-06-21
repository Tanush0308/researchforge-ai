"""
response.py
-----------
Pydantic response schemas for the ResearchForge API.
"""

from pydantic import BaseModel, Field


class ResearchResponse(BaseModel):
    """Response body for the POST /api/research endpoint."""

    report: str = Field(
        ...,
        description="The fully generated Markdown research report.",
    )


class HealthResponse(BaseModel):
    """Response body for the GET /health endpoint."""

    status: str = Field(default="ok", description="Service health status.")

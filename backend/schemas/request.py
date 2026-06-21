"""
request.py
----------
Pydantic request schemas for the ResearchForge API.
"""

from pydantic import BaseModel, Field


class ResearchRequest(BaseModel):
    """Request body for the POST /api/research endpoint."""

    topic: str = Field(
        ...,
        min_length=3,
        max_length=500,
        description="The research topic to investigate.",
        examples=["Future of AI in Healthcare"],
    )

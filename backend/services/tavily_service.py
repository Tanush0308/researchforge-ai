"""
tavily_service.py
-----------------
Thin wrapper around the Tavily Python client.
Used exclusively by the Research Agent to gather web information.
"""

import logging
import os

from dotenv import load_dotenv
from tavily import TavilyClient

load_dotenv()

logger = logging.getLogger(__name__)


def _get_client() -> TavilyClient:
    """Return a configured TavilyClient instance."""
    api_key = os.getenv("TAVILY_API_KEY")
    if not api_key:
        raise EnvironmentError("TAVILY_API_KEY is not set in the environment.")
    return TavilyClient(api_key=api_key)


async def search_tavily(query: str, max_results: int = 5) -> list[dict]:
    """
    Perform a Tavily web search and return a list of result dicts.

    Each result dict contains:
        - title (str)
        - url   (str)
        - content (str) — the extracted page text snippet

    Args:
        query:       The search query string.
        max_results: Maximum number of results to return (default 5).

    Returns:
        A list of result dicts (may be empty if no results found).

    Raises:
        RuntimeError: If the Tavily API call fails.
    """
    try:
        client = _get_client()
        logger.debug("Tavily search: %r (max %d)", query, max_results)

        # TavilyClient.search is synchronous; run in default executor to stay async-friendly
        import asyncio
        loop = asyncio.get_event_loop()
        response = await loop.run_in_executor(
            None,
            lambda: client.search(query=query, max_results=max_results, search_depth="advanced"),
        )

        results: list[dict] = response.get("results", [])
        logger.debug("Tavily returned %d results for %r", len(results), query)
        return results

    except Exception as exc:
        logger.error("Tavily search failed for query %r: %s", query, exc, exc_info=True)
        raise RuntimeError(f"Tavily search error: {exc}") from exc

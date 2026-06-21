"""
gemini_service.py
-----------------
Thin wrapper around langchain-google-genai.
All agents use this service to call the Gemini model.
"""

import logging
import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

load_dotenv()

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Model initialisation
# ---------------------------------------------------------------------------

_MODEL_NAME = "gemini-3.1-flash-lite"

def _get_llm() -> ChatGoogleGenerativeAI:
    """Return a configured ChatGoogleGenerativeAI instance."""
    api_key = os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise EnvironmentError("GOOGLE_API_KEY is not set in the environment.")
    return ChatGoogleGenerativeAI(
        model=_MODEL_NAME,
        google_api_key=api_key,
        temperature=0.3,          # Low temperature for factual, consistent output
        max_output_tokens=8192,
    )


# ---------------------------------------------------------------------------
# Public interface
# ---------------------------------------------------------------------------

async def call_gemini(prompt: str) -> str:
    """
    Send a prompt to Gemini and return the text response.

    Args:
        prompt: The full prompt string to send.

    Returns:
        The model's text response as a string.

    Raises:
        RuntimeError: If the API call fails.
    """
    try:
        llm = _get_llm()
        logger.debug("Sending prompt to Gemini (%d chars)", len(prompt))
        response = await llm.ainvoke(prompt)
        text: str = response.content
        logger.debug("Gemini responded (%d chars)", len(text))
        return text
    except Exception as exc:
        logger.error("Gemini call failed: %s", exc, exc_info=True)
        raise RuntimeError(f"Gemini API error: {exc}") from exc

"""
test_api_keys.py
-----------------
Standalone script to verify your Gemini and Tavily API keys work BEFORE
running the full ResearchForge backend.

Why this exists:
    The sandbox used to build this project has network egress restricted
    to package registries only (pypi, npm, github, etc). It cannot reach
    generativelanguage.googleapis.com or api.tavily.com directly, so the
    keys could not be live-tested there. Run this on your own machine
    instead — it takes about 10-15 seconds.

Usage:
    cd backend
    pip install -r requirements.txt --break-system-packages
    python test_api_keys.py
"""

import sys

GOOGLE_API_KEY = "AIzaSyBgQC8LXP_wFiVQT-sOZE469iwi25oUyGo"
TAVILY_API_KEY = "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"


def test_gemini():
    print("=" * 60)
    print("Testing Gemini API key...")
    print("=" * 60)
    try:
        from langchain_google_genai import ChatGoogleGenerativeAI

        llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=GOOGLE_API_KEY,
        )
        response = llm.invoke("Reply with exactly the word: OK")
        print("Response:", response.content.strip())
        print("✅ GEMINI KEY WORKS\n")
        return True
    except Exception as exc:
        print(f"❌ GEMINI KEY FAILED: {exc}\n")
        return False


def test_tavily():
    print("=" * 60)
    print("Testing Tavily API key...")
    print("=" * 60)
    try:
        from tavily import TavilyClient

        client = TavilyClient(api_key=TAVILY_API_KEY)
        response = client.search(query="AI in healthcare", max_results=2)
        results = response.get("results", [])
        print(f"Got {len(results)} result(s). First title:",
              results[0]["title"] if results else "(none)")
        print("✅ TAVILY KEY WORKS\n")
        return True
    except Exception as exc:
        print(f"❌ TAVILY KEY FAILED: {exc}\n")
        return False


if __name__ == "__main__":
    gemini_ok = test_gemini()
    tavily_ok = test_tavily()

    print("=" * 60)
    if gemini_ok and tavily_ok:
        print("✅ ALL KEYS WORKING — you're ready to run the backend.")
    else:
        print("⚠️  One or more keys failed. Fix the issue above before running the backend.")
        sys.exit(1)

# ResearchForge AI

**Autonomous Multi-Agent Research Intelligence Platform**

A fully-automated research system powered by four specialised AI agents that collaborate to produce a comprehensive research report from any topic.

## Architecture

```
User Query
    ↓
Planner Agent        — Gemini: generates 5–7 subtopics
    ↓
Research Agent       — Tavily: concurrent web search per subtopic
    ↓
Summarization Agent  — Gemini: extracts key findings & trends
    ↓
Report Agent         — Gemini: produces structured Markdown report
    ↓
FastAPI + React Frontend Display
```

The pipeline is orchestrated using **LangGraph**. Each agent is an independent node that reads from and writes to a shared `ResearchState`.

---

## Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- A [Google AI Studio](https://aistudio.google.com/apikey) API key (Gemini)
- A [Tavily](https://tavily.com) API key

### 1. Backend Setup

```bash
cd researchforge-ai/backend

# Add your API keys
cp .env.example .env
# Edit .env and fill in GOOGLE_API_KEY and TAVILY_API_KEY

# Install dependencies
pip install -r requirements.txt

# Start the server
python main.py
# → Runs on http://localhost:8000
```

### 2. Frontend Setup

```bash
cd researchforge-ai/frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
# → Opens on http://localhost:5173
```

### 3. Use It

1. Open `http://localhost:5173`
2. Enter a research topic (e.g. "Future of AI in Healthcare")
3. Click **Generate Research**
4. Watch the 4 agents work in real-time
5. Read the generated report

---

## Project Structure

```
researchforge-ai/
├── backend/
│   ├── agents/
│   │   ├── planner_agent.py       # Agent 1: subtopic generation
│   │   ├── research_agent.py      # Agent 2: Tavily web search
│   │   ├── summarizer_agent.py    # Agent 3: insight extraction
│   │   └── report_agent.py        # Agent 4: report generation
│   ├── workflow/
│   │   ├── state.py               # Shared ResearchState TypedDict
│   │   └── graph.py               # LangGraph pipeline
│   ├── services/
│   │   ├── gemini_service.py      # Gemini 2.5 Flash wrapper
│   │   └── tavily_service.py      # Tavily search wrapper
│   ├── schemas/
│   │   ├── request.py             # Pydantic request models
│   │   └── response.py            # Pydantic response models
│   ├── api/
│   │   └── routes.py              # FastAPI routes
│   ├── main.py                    # App entrypoint
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── TopicInput.jsx     # Search input + example chips
    │   │   ├── AgentProgress.jsx  # Animated pipeline stepper
    │   │   ├── ResearchReport.jsx # Markdown report renderer
    │   │   └── LoadingSpinner.jsx # Loading animation
    │   ├── pages/
    │   │   └── Dashboard.jsx      # Main page
    │   └── App.jsx
    └── package.json
```

---

## API Reference

### `POST /api/research`

Run the full multi-agent workflow.

**Request:**
```json
{ "topic": "Future of AI in Healthcare" }
```

**Response:**
```json
{ "report": "# Future of AI in Healthcare\n\n## Executive Summary\n..." }
```

### `GET /health`

```json
{ "status": "ok" }
```

---

## Adding New Agents (Phase 2)

1. Create `agents/your_agent.py` with a `your_node(state: ResearchState) -> ResearchState` function
2. Add new fields to `workflow/state.py`
3. Register in `workflow/graph.py`:
   ```python
   graph.add_node("your_agent", your_node)
   graph.add_edge(NODE_REPORT, "your_agent")
   graph.add_edge("your_agent", END)
   ```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| AI Orchestration | LangGraph |
| LLM | Google Gemini 2.5 Flash |
| Web Search | Tavily |
| Backend | FastAPI + Python 3.10+ |
| Frontend | React + Vite + TailwindCSS v4 |
| Markdown | react-markdown + remark-gfm |

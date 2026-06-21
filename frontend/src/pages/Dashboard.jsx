/**
 * Dashboard.jsx
 * Main application page — Phase 1 Final Polish.
 *
 * Layout order (per spec):
 *   Research Snapshot → Research Quality → Workflow Visualization →
 *   Agent Activity Timeline → Research Plan → Research Coverage →
 *   Research Tree → Research Notes → Source Analytics → Sources Used →
 *   Generated Report
 *
 * Everything is driven live by the backend's /api/research/stream SSE
 * endpoint — no fake timers, no simulated state.
 */

import { useState, useRef } from 'react';
import TopicInput        from '../components/TopicInput';
import AgentProgress     from '../components/AgentProgress';
import ResearchSnapshot  from '../components/ResearchSnapshot';
import QualityScore      from '../components/QualityScore';
import ActivityTimeline  from '../components/ActivityTimeline';
import ResearchPlan      from '../components/ResearchPlan';
import ResearchCoverage  from '../components/ResearchCoverage';
import ResearchTree      from '../components/ResearchTree';
import ResearchNotes     from '../components/ResearchNotes';
import SourceAnalytics   from '../components/SourceAnalytics';
import SourcesUsed       from '../components/SourcesUsed';
import MetricsPanel      from '../components/MetricsPanel';
import ExportSession     from '../components/ExportSession';
import ResearchReport    from '../components/ResearchReport';
import LoadingSpinner    from '../components/LoadingSpinner';

// ─── Agent definitions (display metadata only — status comes from the backend) ──
const AGENT_DEFINITIONS = [
  { id: 'planner',    name: 'Planner Agent',         description: 'Breaks topic into focused research subtopics' },
  { id: 'research',   name: 'Research Agent',        description: 'Gathers information via Tavily web search' },
  { id: 'summarizer', name: 'Summarization Agent',   description: 'Extracts key findings and major trends' },
  { id: 'report',     name: 'Report Generation Agent', description: 'Compiles insights into a structured report' },
];

const AGENT_NAME_TO_ID = {
  Planner: 'planner',
  Research: 'research',
  Summarizer: 'summarizer',
  Report: 'report',
};

const makeInitialAgents = () =>
  AGENT_DEFINITIONS.map((def) => ({ ...def, status: 'idle' }));

const API_BASE = 'http://localhost:8000';

export default function Dashboard() {
  const [loading, setLoading]   = useState(false);
  const [agents, setAgents]     = useState(makeInitialAgents());
  const [report, setReport]     = useState('');
  const [currentTopic, setCurrentTopic] = useState('');
  const [subtopics, setSubtopics]       = useState([]);
  const [researchNotes, setResearchNotes] = useState({});
  const [sources, setSources]           = useState([]);
  const [completedAgents, setCompletedAgents] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [qualityScore, setQualityScore] = useState(null);
  const [sourceAnalytics, setSourceAnalytics] = useState(null);
  const [researchDuration, setResearchDuration] = useState(null);
  const [error, setError]       = useState('');

  const reportRef = useRef(null);

  // ── Helpers ──────────────────────────────────────────────────────────────

  const updateAgentStatus = (id, status) => {
    setAgents((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const resetForNewRun = (topic) => {
    setError('');
    setReport('');
    setCurrentTopic(topic);
    setSubtopics([]);
    setResearchNotes({});
    setSources([]);
    setCompletedAgents([]);
    setActivityLogs([]);
    setQualityScore(null);
    setSourceAnalytics(null);
    setResearchDuration(null);
    setAgents(makeInitialAgents());
  };

  // ── SSE event handling ───────────────────────────────────────────────────

  const applySnapshot = (snapshot) => {
    if (!snapshot) return;
    if (snapshot.subtopics) setSubtopics(snapshot.subtopics);
    if (snapshot.research_notes) setResearchNotes(snapshot.research_notes);
    if (snapshot.sources) setSources(snapshot.sources);
    if (snapshot.completed_agents) setCompletedAgents(snapshot.completed_agents);
    if (snapshot.activity_logs) setActivityLogs(snapshot.activity_logs);
    if (snapshot.quality_score && Object.keys(snapshot.quality_score).length > 0) {
      setQualityScore(snapshot.quality_score);
    }
    if (snapshot.source_analytics && Object.keys(snapshot.source_analytics).length > 0) {
      setSourceAnalytics(snapshot.source_analytics);
    }
    if (typeof snapshot.research_duration === 'number' && snapshot.research_duration > 0) {
      setResearchDuration(snapshot.research_duration);
    }
  };

  const handleEvent = (evt) => {
    switch (evt.type) {
      case 'agent_start': {
        const id = AGENT_NAME_TO_ID[evt.agent];
        if (id) updateAgentStatus(id, 'active');
        break;
      }
      case 'agent_complete': {
        const id = AGENT_NAME_TO_ID[evt.agent];
        if (id) updateAgentStatus(id, 'done');
        applySnapshot(evt.state);
        break;
      }
      case 'final': {
        applySnapshot(evt);
        setReport(evt.report || '');
        setAgents((prev) => prev.map((a) => ({ ...a, status: 'done' })));
        setTimeout(() => {
          reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 300);
        break;
      }
      case 'error': {
        setAgents((prev) => prev.map((a) => (a.status === 'done' ? a : { ...a, status: a.status === 'active' ? 'error' : a.status })));
        setError(evt.message || 'The research workflow failed.');
        break;
      }
      default:
        break;
    }
  };

  // ── Submit handler — streams live progress via SSE ──────────────────────

  const handleSubmit = async (topic) => {
    resetForNewRun(topic);
    setLoading(true);

    const controller = new AbortController();

    try {
      const response = await fetch(`${API_BASE}/api/research/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server error: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop();

        for (const chunk of lines) {
          const dataLine = chunk.split('\n').find((l) => l.startsWith('data: '));
          if (!dataLine) continue;
          try {
            const evt = JSON.parse(dataLine.slice('data: '.length));
            handleEvent(evt);
          } catch {
            // Skip malformed SSE chunks rather than crashing the UI
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'An unexpected error occurred. Is the backend running?');
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  const hasStarted = agents.some((a) => a.status !== 'idle');
  const notesCount = Object.values(researchNotes).reduce((sum, n) => sum + n.length, 0);
  const isRunning = loading;

  const sessionData = {
    topic: currentTopic,
    subtopics,
    sources,
    research_notes: researchNotes,
    summary: '',
    report,
  };

  return (
    <div className="min-h-screen px-4 py-12 max-w-4xl mx-auto">

      {/* ── Header ── */}
      <header className="text-center mb-12 animate-fade-in">
        <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full
                        bg-brand-500/10 border border-brand-500/20 text-brand-300 text-sm font-medium">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
          </svg>
          Autonomous Multi-Agent Research Platform
        </div>

        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight mb-4"
            style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #a5b8fc 50%, #6675f1 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
          ResearchForge AI
        </h1>

        <p className="text-slate-400 text-lg max-w-xl mx-auto leading-relaxed">
          Enter any topic and watch four specialised AI agents collaborate live to
          produce a comprehensive, fully transparent research report.
        </p>
      </header>

      {/* ── Input card ── */}
      <div className="glass-card p-6 sm:p-8 mb-8">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5">
          Research Topic
        </h2>
        <TopicInput onSubmit={handleSubmit} loading={loading} />
      </div>

      {/* ── Error message ── */}
      {error && (
        <div className="mb-8 px-5 py-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm animate-fade-in flex items-start gap-3">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="flex-shrink-0 mt-0.5">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span><strong>Error:</strong> {error}</span>
        </div>
      )}

      {hasStarted && (
        <div className="flex flex-col gap-8">

          {/* ── 1. Research Snapshot ── */}
          <ResearchSnapshot
            topic={currentTopic}
            subtopicsCount={subtopics.length}
            sourcesCount={sources.length}
            notesCount={notesCount}
            agentsExecutedCount={completedAgents.length}
            durationSeconds={researchDuration}
          />

          {/* ── 2. Research Quality ── */}
          <QualityScore score={qualityScore} />

          {/* ── 3. Workflow Visualization ── */}
          <AgentProgress agents={agents} />

          {/* ── 4. Agent Activity Timeline ── */}
          <ActivityTimeline logs={activityLogs} isRunning={isRunning} />

          {/* ── 5. Research Plan ── */}
          <ResearchPlan subtopics={subtopics} plannerDone={completedAgents.includes('Planner')} />

          {/* ── 6. Research Coverage ── */}
          {subtopics.length > 0 && (
            <ResearchCoverage subtopics={subtopics} researchNotes={researchNotes} />
          )}

          {/* ── 7. Research Tree ── */}
          {subtopics.length > 0 && (
            <ResearchTree topic={currentTopic} subtopics={subtopics} sources={sources} />
          )}

          {/* ── 8. Research Notes ── */}
          {Object.keys(researchNotes).length > 0 && (
            <ResearchNotes researchNotes={researchNotes} />
          )}

          {/* ── 9. Source Analytics ── */}
          {sourceAnalytics && <SourceAnalytics analytics={sourceAnalytics} />}

          {/* ── 10. Sources Used ── */}
          {sources.length > 0 && <SourcesUsed sources={sources} />}

          {/* ── Research Statistics (legacy metrics panel) ── */}
          {(subtopics.length > 0 || sources.length > 0) && (
            <MetricsPanel
              subtopicsCount={subtopics.length}
              sourcesCount={sources.length}
              notesCount={notesCount}
              agentsExecutedCount={completedAgents.length}
            />
          )}
        </div>
      )}

      {/* ── Loading message (while no report yet) ── */}
      {loading && !report && (
        <div className="glass-card p-8 mt-8 animate-fade-in">
          <LoadingSpinner message="Agents are working live… this may take 30–60 seconds." />
        </div>
      )}

      {/* ── 11. Generated Report ── */}
      {report && (
        <div ref={reportRef} className="mt-8">
          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent" />
            <span className="text-sm font-semibold text-brand-400 uppercase tracking-wider">Generated Report</span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent" />
          </div>
          <div className="mb-5">
            <ExportSession sessionData={sessionData} />
          </div>
          <ResearchReport markdown={report} topic={currentTopic} />
        </div>
      )}

      {/* ── Footer ── */}
      <footer className="mt-20 text-center text-xs text-slate-700">
        ResearchForge AI · Phase 1 Final Polish · Powered by Gemini 2.5 Flash + Tavily + LangGraph
      </footer>
    </div>
  );
}

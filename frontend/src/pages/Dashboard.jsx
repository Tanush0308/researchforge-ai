/**
 * Dashboard.jsx
 * Main application page. Orchestrates the full research UX:
 *   1. Topic input
 *   2. Agent progress animation
 *   3. Report display
 */

import { useState, useRef } from 'react';
import TopicInput    from '../components/TopicInput';
import AgentProgress from '../components/AgentProgress';
import ResearchReport from '../components/ResearchReport';
import LoadingSpinner from '../components/LoadingSpinner';

// ─── Agent definitions ─────────────────────────────────────────────────────
const AGENT_DEFINITIONS = [
  {
    id: 'planner',
    name: 'Planner Agent',
    description: 'Breaks topic into focused research subtopics',
    delay: 0,       // ms after API call starts to activate
    duration: 4000, // ms to stay in "active" state before next agent takes over
  },
  {
    id: 'research',
    name: 'Research Agent',
    description: 'Gathers information via Tavily web search',
    delay: 4000,
    duration: 8000,
  },
  {
    id: 'summarizer',
    name: 'Summarization Agent',
    description: 'Extracts key findings and major trends',
    delay: 12000,
    duration: 5000,
  },
  {
    id: 'report',
    name: 'Report Generation Agent',
    description: 'Compiles insights into a structured report',
    delay: 17000,
    duration: 99999, // stays active until API responds
  },
];

const makeInitialAgents = () =>
  AGENT_DEFINITIONS.map((def) => ({ ...def, status: 'idle' }));


// ─── API config ────────────────────────────────────────────────────────────
const API_BASE = 'http://localhost:8000';


// ─── Dashboard component ───────────────────────────────────────────────────
export default function Dashboard() {
  const [loading,     setLoading]     = useState(false);
  const [agents,      setAgents]      = useState(makeInitialAgents());
  const [report,      setReport]      = useState('');
  const [currentTopic, setCurrentTopic] = useState('');
  const [error,       setError]       = useState('');

  const timersRef = useRef([]);
  const reportRef = useRef(null);

  // ── Helpers ──────────────────────────────────────────────────────────────

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  const updateAgentStatus = (id, status) => {
    setAgents((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
  };

  // ── Timed agent animation ────────────────────────────────────────────────

  const startAgentAnimation = () => {
    AGENT_DEFINITIONS.forEach((def, index) => {
      // Activate this agent
      const activateTimer = setTimeout(() => {
        updateAgentStatus(def.id, 'active');
        // Mark previous agent done
        if (index > 0) {
          updateAgentStatus(AGENT_DEFINITIONS[index - 1].id, 'done');
        }
      }, def.delay);

      timersRef.current.push(activateTimer);
    });
  };

  const finaliseAgents = (success) => {
    clearTimers();
    setAgents((prev) =>
      prev.map((a) => ({
        ...a,
        status: success
          ? 'done'
          : a.status === 'idle' ? 'idle' : 'error',
      }))
    );
  };

  // ── Submit handler ────────────────────────────────────────────────────────

  const handleSubmit = async (topic) => {
    // Reset state
    clearTimers();
    setError('');
    setReport('');
    setCurrentTopic(topic);
    setAgents(makeInitialAgents());
    setLoading(true);

    // Start the visual animation
    startAgentAnimation();

    try {
      const response = await fetch(`${API_BASE}/api/research`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ topic }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server error: ${response.status}`);
      }

      const data = await response.json();
      finaliseAgents(true);
      setReport(data.report);

      // Scroll to report smoothly
      setTimeout(() => {
        reportRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 300);

    } catch (err) {
      finaliseAgents(false);
      setError(err.message || 'An unexpected error occurred. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

  const hasStarted = agents.some((a) => a.status !== 'idle');

  return (
    <div className="min-h-screen px-4 py-12 max-w-4xl mx-auto">

      {/* ── Header ── */}
      <header className="text-center mb-12 animate-fade-in">
        {/* Logo badge */}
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
          Enter any topic and watch four specialised AI agents collaborate to
          produce a comprehensive research report in minutes.
        </p>
      </header>

      {/* ── Pipeline visual (decorative) ── */}
      <div className="hidden sm:flex items-center justify-center gap-2 mb-10 text-xs text-slate-600">
        {['Planner', 'Research', 'Summarizer', 'Report'].map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10">{label}</span>
            {i < 3 && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            )}
          </div>
        ))}
      </div>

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

      {/* ── Agent progress ── */}
      {hasStarted && (
        <div className="mb-8 animate-slide-up">
          <AgentProgress agents={agents} />
        </div>
      )}

      {/* ── Loading message (while no report yet) ── */}
      {loading && (
        <div className="glass-card p-8 mb-8 animate-fade-in">
          <LoadingSpinner message="Agents are working… this may take 30–60 seconds." />
        </div>
      )}

      {/* ── Research Report ── */}
      {report && (
        <div ref={reportRef}>
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent" />
            <span className="text-sm font-semibold text-brand-400 uppercase tracking-wider">Generated Report</span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-brand-500/30 to-transparent" />
          </div>
          <ResearchReport markdown={report} topic={currentTopic} />
        </div>
      )}

      {/* ── Footer ── */}
      <footer className="mt-20 text-center text-xs text-slate-700">
        ResearchForge AI · Phase 1 · Powered by Gemini 2.5 Flash + Tavily + LangGraph
      </footer>
    </div>
  );
}

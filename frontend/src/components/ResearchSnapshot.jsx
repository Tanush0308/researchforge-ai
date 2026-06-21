/**
 * ResearchSnapshot.jsx
 * Executive-level overview card shown at the top of the dashboard (Feature 2).
 *
 * Props:
 *   topic, subtopicsCount, sourcesCount, notesCount, agentsExecutedCount,
 *   durationSeconds (number|null) — null while the workflow is still running
 */

function Stat({ label, value }) {
  return (
    <div className="flex flex-col">
      <span className="text-xl sm:text-2xl font-bold text-white">{value}</span>
      <span className="text-xs text-slate-500 mt-0.5">{label}</span>
    </div>
  );
}

export default function ResearchSnapshot({
  topic,
  subtopicsCount = 0,
  sourcesCount = 0,
  notesCount = 0,
  agentsExecutedCount = 0,
  durationSeconds = null,
}) {
  const durationLabel =
    durationSeconds == null ? '—' : `${durationSeconds.toFixed(durationSeconds < 10 ? 1 : 0)}s`;

  return (
    <div className="glass-card p-6 sm:p-7 animate-fade-in border-brand-500/20" style={{ borderColor: 'rgba(102,117,241,0.18)' }}>
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Research Snapshot
        </h3>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-brand-400">
          <path d="M3 3v18h18" /><path d="M18.7 8 12 14.7 8.7 11.4 4 16" />
        </svg>
      </div>
      <p className="text-base font-medium text-slate-200 mb-5 truncate">{topic}</p>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <Stat label="Subtopics" value={subtopicsCount} />
        <Stat label="Sources" value={sourcesCount} />
        <Stat label="Research Notes" value={notesCount} />
        <Stat label="Agents Executed" value={agentsExecutedCount} />
        <Stat label="Duration" value={durationLabel} />
      </div>
    </div>
  );
}

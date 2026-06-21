/**
 * MetricsPanel.jsx
 * Research statistics panel (Objective 9).
 *
 * Props:
 *   subtopicsCount, sourcesCount, notesCount, agentsExecutedCount (numbers)
 */

const METRIC_DEFS = [
  { key: 'subtopicsCount', label: 'Subtopics Generated' },
  { key: 'sourcesCount', label: 'Sources Collected' },
  { key: 'notesCount', label: 'Research Notes' },
  { key: 'agentsExecutedCount', label: 'Agents Executed' },
];

export default function MetricsPanel({
  subtopicsCount = 0,
  sourcesCount = 0,
  notesCount = 0,
  agentsExecutedCount = 0,
}) {
  const values = { subtopicsCount, sourcesCount, notesCount, agentsExecutedCount };

  return (
    <div className="glass-card p-6 animate-fade-in">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5">
        Research Statistics
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {METRIC_DEFS.map((def) => (
          <div key={def.key} className="bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-center">
            <div className="text-2xl font-bold text-brand-300">{values[def.key]}</div>
            <div className="text-xs text-slate-500 mt-1">{def.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

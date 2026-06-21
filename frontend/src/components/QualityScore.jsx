/**
 * QualityScore.jsx
 * Deterministic (non-LLM) research quality scoring panel (Feature 3).
 *
 * Props:
 *   score: { overall, coverage, source_diversity, research_depth, confidence }
 */

const CONFIDENCE_STYLE = {
  High: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
  Medium: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  Low: 'bg-red-500/10 border-red-500/30 text-red-400',
};

function ScoreBar({ label, value }) {
  const color = value >= 85 ? '#34d399' : value >= 65 ? '#fbbf24' : '#f87171';
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm text-slate-400">{label}</span>
        <span className="text-sm font-semibold text-slate-200">{value}/100</span>
      </div>
      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${value}%`, background: color }}
        />
      </div>
    </div>
  );
}

export default function QualityScore({ score }) {
  if (!score || Object.keys(score).length === 0) {
    return (
      <div className="glass-card p-6 animate-fade-in">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Research Quality
        </h3>
        <p className="text-sm text-slate-600">Quality scoring will be calculated once research completes.</p>
      </div>
    );
  }

  const { overall, coverage, source_diversity, research_depth, confidence } = score;

  return (
    <div className="glass-card p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Research Quality
        </h3>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${CONFIDENCE_STYLE[confidence] || CONFIDENCE_STYLE.Medium}`}>
          {confidence} Confidence
        </span>
      </div>

      <div className="flex items-end gap-3 mb-6">
        <span className="text-4xl font-bold text-white">{overall}</span>
        <span className="text-slate-500 text-sm mb-1.5">/ 100 Overall Score</span>
      </div>

      <div className="flex flex-col gap-4">
        <ScoreBar label="Coverage" value={coverage} />
        <ScoreBar label="Source Diversity" value={source_diversity} />
        <ScoreBar label="Research Depth" value={research_depth} />
      </div>
    </div>
  );
}

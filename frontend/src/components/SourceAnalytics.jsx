/**
 * SourceAnalytics.jsx
 * Visual breakdown of source domain categories (Feature 4).
 *
 * Props:
 *   analytics: {
 *     total_sources, unique_domains, academic_sources,
 *     government_sources, organization_sources, other_sources
 *   }
 */

const CATEGORIES = [
  { key: 'academic_sources', label: 'Academic', color: '#8196f8' },
  { key: 'government_sources', label: 'Government', color: '#34d399' },
  { key: 'organization_sources', label: 'Organization', color: '#fbbf24' },
  { key: 'other_sources', label: 'Other', color: '#94a3b8' },
];

export default function SourceAnalytics({ analytics }) {
  if (!analytics || analytics.total_sources === 0) {
    return (
      <div className="glass-card p-6 animate-fade-in">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Source Analytics
        </h3>
        <p className="text-sm text-slate-600">Source analytics will appear once research is collected.</p>
      </div>
    );
  }

  const { total_sources, unique_domains } = analytics;

  return (
    <div className="glass-card p-6 animate-fade-in">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5">
        Source Analytics
      </h3>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-center">
          <div className="text-xl font-bold text-white">{total_sources}</div>
          <div className="text-xs text-slate-500 mt-0.5">Total Sources</div>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-center">
          <div className="text-xl font-bold text-white">{unique_domains}</div>
          <div className="text-xs text-slate-500 mt-0.5">Unique Domains</div>
        </div>
      </div>

      {/* Stacked bar */}
      <div className="h-2.5 rounded-full overflow-hidden flex mb-4 bg-white/5">
        {CATEGORIES.map((cat) => {
          const pct = total_sources ? (analytics[cat.key] / total_sources) * 100 : 0;
          return pct > 0 ? (
            <div key={cat.key} style={{ width: `${pct}%`, background: cat.color }} />
          ) : null;
        })}
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {CATEGORIES.map((cat) => (
          <div key={cat.key} className="flex items-center gap-2 text-sm">
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: cat.color }} />
            <span className="text-slate-400 flex-1">{cat.label}</span>
            <span className="text-slate-200 font-medium">{analytics[cat.key]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

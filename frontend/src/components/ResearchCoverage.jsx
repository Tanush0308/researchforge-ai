/**
 * ResearchCoverage.jsx
 * Shows which subtopics have been researched and an overall coverage
 * percentage (Feature 7).
 *
 * Props:
 *   subtopics: string[]
 *   researchNotes: { [subtopic: string]: string[] }
 */

export default function ResearchCoverage({ subtopics, researchNotes }) {
  const total = subtopics.length;
  const covered = subtopics.filter(
    (s) => researchNotes[s] && researchNotes[s].length > 0
  ).length;
  const pct = total > 0 ? Math.round((covered / total) * 100) : 0;

  return (
    <div className="glass-card p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Research Coverage
        </h3>
        <span className="text-sm font-semibold text-brand-300">{pct}%</span>
      </div>

      {total === 0 ? (
        <p className="text-sm text-slate-600">Coverage will be tracked once subtopics are generated.</p>
      ) : (
        <>
          <div className="h-2 rounded-full bg-white/5 overflow-hidden mb-5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-400 transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
          <ul className="grid sm:grid-cols-2 gap-2">
            {subtopics.map((subtopic) => {
              const isCovered = researchNotes[subtopic] && researchNotes[subtopic].length > 0;
              return (
                <li key={subtopic} className="flex items-center gap-2 text-sm">
                  {isCovered ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="3" className="flex-shrink-0">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <div className="spinner-ring flex-shrink-0" style={{ width: 12, height: 12, borderWidth: 2 }} />
                  )}
                  <span className={isCovered ? 'text-slate-300' : 'text-slate-600'}>{subtopic}</span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

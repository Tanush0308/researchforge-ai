/**
 * SourcesUsed.jsx
 * Every source collected during research, rendered as an expandable card
 * with title, domain, subtopic, a content preview, and an external link
 * (Feature 5 — upgraded from the basic Phase 1 list).
 *
 * Props:
 *   sources: { title, url, domain, subtopic, preview }[]
 */

import { useState } from 'react';

function SourceCard({ source }) {
  const [expanded, setExpanded] = useState(false);
  const preview = source.preview || '';
  const isLong = preview.length > 160;
  const shortPreview = isLong ? `${preview.slice(0, 160)}…` : preview;

  return (
    <div className="flex flex-col gap-2.5 px-4 py-3.5 rounded-lg bg-white/5 border border-white/10 hover:border-brand-500/30 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm font-medium text-slate-200 line-clamp-2">{source.title}</span>
        <a
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-shrink-0 text-slate-500 hover:text-brand-300 transition-colors"
          title="Open source link"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" />
          </svg>
        </a>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <span className="truncate">{source.domain}</span>
        <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-500 flex-shrink-0">
          {source.subtopic}
        </span>
      </div>

      {preview && (
        <div>
          <p className="text-xs text-slate-500 leading-relaxed">
            {expanded ? preview : shortPreview}
          </p>
          {isLong && (
            <button
              onClick={() => setExpanded((e) => !e)}
              className="text-xs text-brand-400 hover:text-brand-300 mt-1.5 font-medium"
            >
              {expanded ? 'Show less' : 'Show more'}
            </button>
          )}
        </div>
      )}

      <a
        href={source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors mt-0.5"
      >
        Open source link
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" />
        </svg>
      </a>
    </div>
  );
}

export default function SourcesUsed({ sources }) {
  return (
    <div className="glass-card p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Sources Used
        </h3>
        {sources.length > 0 && (
          <span className="text-xs text-slate-500">{sources.length} source{sources.length !== 1 ? 's' : ''}</span>
        )}
      </div>

      {sources.length === 0 ? (
        <p className="text-sm text-slate-600">Sources will appear here once the Research Agent collects them.</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {sources.map((source, i) => (
            <SourceCard key={`${source.url}-${i}`} source={source} />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * ResearchTree.jsx
 * Interactive, collapsible hierarchy: Topic -> Subtopic -> Sources (Feature 6).
 *
 * Props:
 *   topic: string
 *   subtopics: string[]
 *   sources: { title, url, domain, subtopic }[]
 */

import { useState } from 'react';

function SubtopicNode({ subtopic, sources, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  const subtopicSources = sources.filter((s) => s.subtopic === subtopic);

  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-2 py-1.5 text-left group"
      >
        <svg
          width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          className={`text-slate-500 transition-transform flex-shrink-0 ${open ? 'rotate-90' : ''}`}
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
        <span className="text-sm font-medium text-slate-200 group-hover:text-brand-300 transition-colors">
          {subtopic}
        </span>
        <span className="text-xs text-slate-600">({subtopicSources.length})</span>
      </button>

      {open && (
        <div className="ml-[18px] pl-4 border-l border-white/10 flex flex-col gap-1 mb-1">
          {subtopicSources.length === 0 ? (
            <span className="text-xs text-slate-600 py-1">No sources yet</span>
          ) : (
            subtopicSources.map((source, i) => (
              <a
                key={`${source.url}-${i}`}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 py-1 text-xs text-slate-500 hover:text-brand-300 transition-colors truncate"
              >
                <span className="w-1 h-1 rounded-full bg-slate-600 flex-shrink-0" />
                <span className="truncate">{source.domain}</span>
              </a>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function ResearchTree({ topic, subtopics, sources }) {
  return (
    <div className="glass-card p-6 animate-fade-in">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5">
        Research Tree
      </h3>

      {subtopics.length === 0 ? (
        <p className="text-sm text-slate-600">The research tree will build as subtopics and sources are collected.</p>
      ) : (
        <div>
          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/10">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#a5b8fc" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
            </svg>
            <span className="text-sm font-semibold text-white">{topic}</span>
          </div>
          <div className="flex flex-col">
            {subtopics.map((subtopic, i) => (
              <SubtopicNode key={subtopic} subtopic={subtopic} sources={sources} defaultOpen={i === 0} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

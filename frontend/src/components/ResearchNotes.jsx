/**
 * ResearchNotes.jsx
 * Collapsible per-subtopic research notes panel (Objective 3).
 *
 * Props:
 *   researchNotes: { [subtopic: string]: string[] }
 */

import { useState } from 'react';

function NoteSection({ subtopic, notes, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-white/10 overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-white/5 hover:bg-white/10 transition-colors text-left"
      >
        <span className="font-medium text-sm text-slate-200">{subtopic}</span>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-xs text-slate-500">{notes.length} note{notes.length !== 1 ? 's' : ''}</span>
          <svg
            width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            className={`text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>

      {open && (
        <ul className="px-4 py-3 flex flex-col gap-2 bg-black/10">
          {notes.map((note, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
              <span className="text-brand-400 mt-0.5">•</span>
              <span>{note}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ResearchNotes({ researchNotes }) {
  const subtopics = Object.keys(researchNotes || {});

  return (
    <div className="glass-card p-6 animate-fade-in">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5">
        Research Notes
      </h3>

      {subtopics.length === 0 ? (
        <p className="text-sm text-slate-600">Research notes will appear here once the Research Agent finishes gathering data.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {subtopics.map((subtopic, i) => (
            <NoteSection
              key={subtopic}
              subtopic={subtopic}
              notes={researchNotes[subtopic]}
              defaultOpen={i === 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}

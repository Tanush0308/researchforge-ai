/**
 * ResearchReport.jsx
 * Renders the final Markdown research report with react-markdown + remark-gfm.
 *
 * Props:
 *   markdown (string) — the full Markdown report from the backend
 *   topic    (string) — the original research topic (for the header)
 */

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function ResearchReport({ markdown, topic }) {
  if (!markdown) return null;

  const wordCount = markdown.trim().split(/\s+/).length;
  const readTime  = Math.ceil(wordCount / 200); // ~200 wpm

  return (
    <div className="animate-slide-up">
      {/* Report header card */}
      <div className="glass-card p-6 mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Icon */}
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-600 to-brand-400 flex items-center justify-center flex-shrink-0 shadow-lg shadow-brand-600/30">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        </div>

        <div className="flex-1">
          <h2 className="text-lg font-bold text-white">{topic}</h2>
          <p className="text-slate-400 text-sm mt-0.5">Research Report Generated</p>
        </div>

        {/* Stats */}
        <div className="flex gap-4 text-center">
          <div className="bg-white/5 rounded-lg px-4 py-2">
            <div className="text-lg font-bold text-brand-300">{wordCount.toLocaleString()}</div>
            <div className="text-xs text-slate-500">Words</div>
          </div>
          <div className="bg-white/5 rounded-lg px-4 py-2">
            <div className="text-lg font-bold text-brand-300">{readTime}</div>
            <div className="text-xs text-slate-500">Min Read</div>
          </div>
        </div>
      </div>

      {/* Download / copy bar */}
      <div className="flex justify-end mb-4 gap-2">
        <button
          onClick={() => {
            navigator.clipboard.writeText(markdown);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                     bg-white/5 border border-white/10 text-slate-400
                     hover:bg-white/10 hover:text-slate-200 transition-all"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          Copy Markdown
        </button>
      </div>

      {/* Markdown content */}
      <div className="glass-card p-8">
        <div className="report-prose">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {markdown}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

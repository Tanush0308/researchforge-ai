/**
 * ExportSession.jsx
 * Client-side export of the full research session as JSON or Markdown
 * (Feature 10). No backend endpoint needed — everything required is
 * already loaded in the Dashboard's state.
 *
 * Props:
 *   sessionData: {
 *     topic, subtopics, sources, research_notes, summary, report
 *   }
 */

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function slugify(text) {
  return (text || 'research-session')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60) || 'research-session';
}

function buildMarkdown(sessionData) {
  const { topic, subtopics, sources, research_notes, report } = sessionData;
  const lines = [];
  lines.push(`# Research Session: ${topic}`, '');
  lines.push('## Subtopics', '');
  subtopics.forEach((s) => lines.push(`- ${s}`));
  lines.push('', '## Research Notes', '');
  Object.entries(research_notes || {}).forEach(([subtopic, notes]) => {
    lines.push(`### ${subtopic}`, '');
    notes.forEach((n) => lines.push(`- ${n}`));
    lines.push('');
  });
  lines.push('## Sources', '');
  (sources || []).forEach((s) => lines.push(`- [${s.title}](${s.url}) — ${s.domain} (${s.subtopic})`));
  lines.push('', '## Generated Report', '', report || '');
  return lines.join('\n');
}

export default function ExportSession({ sessionData }) {
  const handleExportJson = () => {
    downloadFile(
      `${slugify(sessionData.topic)}.json`,
      JSON.stringify(sessionData, null, 2),
      'application/json'
    );
  };

  const handleExportMarkdown = () => {
    downloadFile(
      `${slugify(sessionData.topic)}.md`,
      buildMarkdown(sessionData),
      'text/markdown'
    );
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <button
        onClick={handleExportJson}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:border-brand-500/40 hover:bg-white/[0.07] text-sm text-slate-300 transition-all"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Export JSON
      </button>
      <button
        onClick={handleExportMarkdown}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:border-brand-500/40 hover:bg-white/[0.07] text-sm text-slate-300 transition-all"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Export Markdown
      </button>
    </div>
  );
}

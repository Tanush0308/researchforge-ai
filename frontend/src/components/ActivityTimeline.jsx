/**
 * ActivityTimeline.jsx
 * Chronological, timestamped log of every pipeline event (Feature 1).
 * Auto-scrolls to the latest entry as new events arrive during execution.
 *
 * Props:
 *   logs: { timestamp: string, message: string, level: 'progress'|'success'|'warning'|'info' }[]
 *   isRunning: bool — whether the workflow is still executing (controls auto-scroll)
 */

import { useEffect, useRef } from 'react';

const LEVEL_ICON = {
  success: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="3">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  progress: <div className="spinner-ring" style={{ width: 12, height: 12, borderWidth: 2 }} />,
  warning: (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="3">
      <path d="M12 9v4M12 17h.01" /><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
    </svg>
  ),
  info: <div className="w-1.5 h-1.5 rounded-full bg-slate-500" />,
};

const LEVEL_DOT_CLASS = {
  success: 'bg-emerald-500/15 border-emerald-500/40',
  progress: 'bg-brand-500/15 border-brand-500/40',
  warning: 'bg-amber-500/15 border-amber-500/40',
  info: 'bg-white/5 border-white/15',
};

export default function ActivityTimeline({ logs, isRunning }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (isRunning && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, isRunning]);

  return (
    <div className="glass-card p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Agent Activity
        </h3>
        {isRunning && (
          <span className="text-xs text-brand-400 animate-pulse">Live</span>
        )}
      </div>

      {logs.length === 0 ? (
        <p className="text-sm text-slate-600">Execution events will appear here once the pipeline starts.</p>
      ) : (
        <div ref={scrollRef} className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1">
          {logs.map((log, i) => (
            <div key={i} className="flex items-start gap-3 animate-slide-up" style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}>
              <div className={`w-6 h-6 rounded-full border flex items-center justify-center flex-shrink-0 mt-0.5 ${LEVEL_DOT_CLASS[log.level] || LEVEL_DOT_CLASS.info}`}>
                {LEVEL_ICON[log.level] || LEVEL_ICON.info}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-mono text-slate-600">{log.timestamp}</span>
                </div>
                <p className="text-sm text-slate-300">{log.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

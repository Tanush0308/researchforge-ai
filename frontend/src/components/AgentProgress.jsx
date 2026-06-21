/**
 * AgentProgress.jsx
 * Displays the 4-step agent pipeline with animated status indicators.
 *
 * Props:
 *   agents: Array<{ id: string, name: string, description: string, status: 'idle'|'active'|'done'|'error' }>
 */

const StatusIcon = ({ status }) => {
  switch (status) {
    case 'done':
      return (
        <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center flex-shrink-0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
      );
    case 'active':
      return (
        <div className="w-8 h-8 rounded-full bg-brand-500/20 border border-brand-500/40 flex items-center justify-center flex-shrink-0">
          <div className="spinner-ring" style={{ width: 14, height: 14 }} />
        </div>
      );
    case 'error':
      return (
        <div className="w-8 h-8 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center flex-shrink-0">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </div>
      );
    default: // idle
      return (
        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
          <div className="w-2 h-2 rounded-full bg-slate-600" />
        </div>
      );
  }
};

const AgentIcon = ({ id }) => {
  const icons = {
    planner:    'M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01',
    research:   'M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
    summarizer: 'M4 6h16M4 12h8m-8 6h16',
    report:     'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8',
  };
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-slate-500">
      <path d={icons[id] || icons.planner} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export default function AgentProgress({ agents }) {
  return (
    <div className="glass-card p-6">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5">
        Agent Pipeline
      </h3>

      <div className="flex flex-col gap-1">
        {agents.map((agent, index) => (
          <div key={agent.id}>
            {/* Agent row */}
            <div className={`agent-step ${agent.status}`}>
              <StatusIcon status={agent.status} />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <AgentIcon id={agent.id} />
                  <span className={`font-medium text-sm ${
                    agent.status === 'done'   ? 'text-emerald-400' :
                    agent.status === 'active' ? 'text-brand-300'   :
                    agent.status === 'error'  ? 'text-red-400'     :
                    'text-slate-500'
                  }`}>
                    {agent.name}
                  </span>
                  {agent.status === 'active' && (
                    <span className="text-xs text-brand-400 animate-pulse">Running…</span>
                  )}
                  {agent.status === 'done' && (
                    <span className="text-xs text-emerald-500">Complete</span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-0.5 ml-6">{agent.description}</p>
              </div>
            </div>

            {/* Connector line between steps */}
            {index < agents.length - 1 && (
              <div className="ml-[26px] pl-[13px] border-l border-white/5 h-3" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

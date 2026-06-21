/**
 * LoadingSpinner.jsx
 * Full-page pulsing spinner shown while the API call is in progress.
 */

export default function LoadingSpinner({ message = "Processing…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-8">
      {/* Animated concentric rings */}
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 rounded-full border-2 border-brand-500/20 animate-ping" />
        <div className="absolute inset-2 rounded-full border-2 border-brand-400/30 animate-ping [animation-delay:0.3s]" />
        <div className="absolute inset-0 rounded-full border-t-2 border-brand-500"
             style={{ animation: 'spin-ring 1s linear infinite' }} />
      </div>
      <p className="text-slate-400 text-sm animate-pulse">{message}</p>
    </div>
  );
}

/**
 * TopicInput.jsx
 * Research topic input field and submit button.
 *
 * Props:
 *   onSubmit(topic: string) — called when the user submits a topic
 *   loading (bool)          — disables the form while a request is in flight
 */

import { useState } from 'react';

const EXAMPLE_TOPICS = [
  "Future of AI in Healthcare",
  "Climate Change Impact on Agriculture",
  "Electric Vehicle Adoption in India",
  "Cybersecurity Challenges in Banking",
];

export default function TopicInput({ onSubmit, loading }) {
  const [topic, setTopic] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = topic.trim();
    if (trimmed.length < 3) return;
    onSubmit(trimmed);
  };

  const handleExample = (example) => {
    if (loading) return;
    setTopic(example);
  };

  return (
    <div className="animate-fade-in">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="relative">
          {/* Search icon */}
          <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </div>

          <input
            id="research-topic-input"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter a research topic…"
            disabled={loading}
            className="input-primary pl-14 text-lg"
            autoComplete="off"
            maxLength={500}
          />

          {/* Clear button */}
          {topic && !loading && (
            <button
              type="button"
              onClick={() => setTopic('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        <button
          id="generate-research-btn"
          type="submit"
          disabled={loading || topic.trim().length < 3}
          className="btn-primary text-lg"
        >
          {loading ? (
            <>
              <div className="spinner-ring" />
              Researching…
            </>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Generate Research
            </>
          )}
        </button>
      </form>

      {/* Example topics */}
      <div className="mt-5">
        <p className="text-xs text-slate-500 mb-3 uppercase tracking-wider font-medium">
          Try an example
        </p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_TOPICS.map((example) => (
            <button
              key={example}
              onClick={() => handleExample(example)}
              disabled={loading}
              className="px-3 py-1.5 rounded-lg text-xs font-medium
                         bg-white/5 border border-white/10 text-slate-400
                         hover:bg-white/10 hover:text-slate-200 hover:border-white/20
                         transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { SHOWCASE_QUESTIONS, SHOWCASE_SERVICES } from '../config';

const ROTATE_INTERVAL = 3600;
const FADE_OUT_MS = 450;

export default function PromptShowcase({ onAsk }) {
  const items = useMemo(
    () => [
      ...SHOWCASE_QUESTIONS.map((text) => ({ text, label: 'Try asking' })),
      ...SHOWCASE_SERVICES.map((text) => ({ text, label: 'Yogsnga can help with' })),
    ],
    []
  );

  const [current, setCurrent] = useState(0);
  const [leaving, setLeaving] = useState(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return undefined;
    const interval = setInterval(() => {
      setLeaving(current);
      setCurrent((i) => (i + 1) % items.length);
    }, ROTATE_INTERVAL);
    return () => clearInterval(interval);
  }, [paused, current, items.length]);

  useEffect(() => {
    if (leaving === null) return undefined;
    const timeout = setTimeout(() => setLeaving(null), FADE_OUT_MS);
    return () => clearTimeout(timeout);
  }, [leaving]);

  const item = items[current];
  const leavingItem = leaving !== null ? items[leaving] : null;

  return (
    <section className="prompt-showcase" aria-label="What can I help you with?">
      <h2 className="prompt-showcase-title">What can I help you with?</h2>

      <div
        className="prompt-stage"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        {leavingItem && (
          <button
            type="button"
            className="rotator-item leaving"
            onClick={() => onAsk(leavingItem.text)}
            tabIndex={-1}
            aria-hidden="true"
          >
            <span className="rotator-label">{leavingItem.label}</span>
            <span className="rotator-text">{leavingItem.text}</span>
          </button>
        )}

        <button
          type="button"
          className="rotator-item entering"
          onClick={() => onAsk(item.text)}
          aria-label={`${item.label}: ${item.text}`}
        >
          <span className="rotator-label">{item.label}</span>
          <span className="rotator-text">{item.text}</span>
        </button>
      </div>

      <ul className="visually-hidden">
        {items.map((it) => (
          <li key={it.text}>
            {it.label}: {it.text}
          </li>
        ))}
      </ul>
    </section>
  );
}
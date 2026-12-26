import { ArrowUpRight } from 'lucide-react';
import { SHOWCASE_QUESTIONS } from '../config';

export default function PromptShowcase({ onAsk }) {
  return (
    <section className="prompt-showcase" aria-labelledby="prompt-showcase-title">
      <h2 id="prompt-showcase-title" className="prompt-showcase-title">
        Common questions
      </h2>
      <ul className="prompt-list">
        {SHOWCASE_QUESTIONS.map((question) => (
          <li key={question}>
            <button
              type="button"
              className="prompt-item"
              onClick={() => onAsk(question)}
            >
              <span className="prompt-item-text">{question}</span>
              <ArrowUpRight size={16} aria-hidden="true" className="prompt-item-icon" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

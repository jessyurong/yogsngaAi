import { ArrowRight, Sparkles } from 'lucide-react';
import { APP_NAME } from '../config';
import PromptShowcase from './PromptShowcase';

const LANDING_DESCRIPTION =
  'Meet your campus companion. Yogsnga AI helps students explore the BSIT program, campus information, enrollment, faculty and staff, and programming questions \u2014 all in one friendly chat.';

const FEATURES = [
  { emoji: '\u{1F4DA}', label: 'BSIT Information' },
  { emoji: '\u{1F393}', label: 'Enrollment Assistance' },
  { emoji: '\u{1F4CD}', label: 'Campus Information' },
  { emoji: '\u{1F468}\u200D\u{1F3EB}', label: 'Faculty & Staff' },
  { emoji: '\u{1F4BB}', label: 'Programming Help' },
];

export default function LandingPage({ onStart, onAsk }) {
  return (
    <main className="landing" aria-label="Yogsnga AI landing page">
      <div className="landing-inner">
        <div className="landing-hero">
          <div className="landing-badge" aria-hidden="true">
            <Sparkles size={20} />
          </div>
          <h1 className="landing-title">{APP_NAME}</h1>
          <p className="landing-tagline">Your Campus AI Companion</p>
          <p className="landing-desc">{LANDING_DESCRIPTION}</p>

          <button type="button" className="landing-cta" onClick={onStart}>
            Start Chat
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>

        <section className="landing-features" aria-labelledby="landing-features-title">
          <h2 id="landing-features-title" className="landing-features-title">
            What can Yogsnga help you with?
          </h2>
          <ul className="landing-feature-list">
            {FEATURES.map((feature) => (
              <li key={feature.label} className="landing-feature-item">
                <span className="landing-feature-emoji" aria-hidden="true">
                  {feature.emoji}
                </span>
                <span className="landing-feature-label">{feature.label}</span>
              </li>
            ))}
          </ul>
        </section>

        <PromptShowcase onAsk={onAsk} />
      </div>
    </main>
  );
}
import {
  ArrowRight,
  BookOpen,
  Code2,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react';
import { APP_NAME } from '../config';
import PromptShowcase from './PromptShowcase';

const LANDING_DESCRIPTION =
  'Courses, enrollment, faculty, campus locations, and programming help for the BSIT program at CPSU Main Campus, Kabankalan City.';

const FEATURES = [
  { icon: BookOpen, label: 'BSIT courses', text: 'Curriculum, subjects, and specializations' },
  { icon: GraduationCap, label: 'Enrollment', text: 'Requirements, steps, and where to go' },
  { icon: Users, label: 'Faculty and staff', text: 'Who teaches and who to approach' },
  { icon: MapPin, label: 'Campus and labs', text: 'Where things are on Main Campus' },
  { icon: Code2, label: 'Programming help', text: 'Concepts, code, and debugging' },
];

export default function LandingPage({ onStart, onAsk }) {
  return (
    <main className="landing" id="main-content" tabIndex={-1} aria-label="Yogsnga AI landing page">
      <div className="landing-inner">
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <h1 className="landing-title">BSIT at CPSU, in one chat</h1>
            <p className="landing-desc">{LANDING_DESCRIPTION}</p>
            <button type="button" className="landing-cta" onClick={onStart}>
              Start a chat
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <p className="landing-meta">
              College of Computer Studies · CPSU Main Campus
            </p>
          </div>

          <div className="landing-preview" aria-label="Sample chat with Yogsnga AI">
            <div className="preview-bar">
              <span className="preview-title">{APP_NAME}</span>
              <span className="preview-meta">Sample chat</span>
            </div>
            <div className="preview-thread">
              <div className="preview-msg user">
                <span className="preview-role">You</span>
                <p>What do I need for enrollment?</p>
              </div>
              <div className="preview-msg bot">
                <span className="preview-role">{APP_NAME}</span>
                <p>
                  Start with online pre-registration on the CPSU Student Portal. Then
                  follow the admission test, medical clearance, and the CCS dean&apos;s
                  evaluation before submitting your documents to the Registrar.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-features" aria-labelledby="landing-features-title">
          <h2 id="landing-features-title" className="landing-section-title">
            What it covers
          </h2>
          <ul className="landing-feature-list">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <li key={feature.label} className="landing-feature-item">
                  <span className="landing-feature-icon" aria-hidden="true">
                    <Icon size={16} />
                  </span>
                  <span className="landing-feature-text">
                    <span className="landing-feature-label">{feature.label}</span>
                    <span className="landing-feature-desc">{feature.text}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <PromptShowcase onAsk={onAsk} />
      </div>
    </main>
  );
}

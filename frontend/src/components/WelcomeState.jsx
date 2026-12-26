import { BookOpen, ClipboardList, Users, MapPin, Code2, Coffee } from 'lucide-react';
import { APP_NAME, DESCRIPTION, QUICK_TOPICS, DEPARTMENT_NAME, SCHOOL_NAME } from '../config';
import PromptShowcase from './PromptShowcase';

const ICONS = { BookOpen, ClipboardList, Users, MapPin, Code2, Coffee };

export default function WelcomeState({ onAsk }) {
  return (
    <div className="welcome" aria-label={`Welcome to ${APP_NAME}`}>
      <div className="welcome-inner">
        <div className="welcome-head">
          <h1 className="welcome-title">{APP_NAME}</h1>
          <p className="welcome-sub">BSIT campus assistant · CPSU Main Campus</p>
          <p className="welcome-desc">{DESCRIPTION}</p>
        </div>

        <PromptShowcase onAsk={onAsk} />

        <div className="quick-grid">
          {QUICK_TOPICS.map((topic) => {
            const Icon = ICONS[topic.icon] || BookOpen;
            return (
              <button
                key={topic.label}
                type="button"
                className="quick-card"
                onClick={() => onAsk(topic.prompt)}
              >
                <span className="quick-card-icon" aria-hidden="true">
                  <Icon size={16} />
                </span>
                <span className="quick-card-text">
                  <span className="quick-card-label">{topic.label}</span>
                  <span className="quick-card-desc">{topic.description}</span>
                </span>
              </button>
            );
          })}
        </div>

        <p className="welcome-context">
          {SCHOOL_NAME} · {DEPARTMENT_NAME}
        </p>
      </div>
    </div>
  );
}

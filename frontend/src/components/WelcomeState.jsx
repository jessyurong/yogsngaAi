import { BookOpen, ClipboardList, Users, MapPin, Code2, Coffee, Sparkles } from 'lucide-react';
import { APP_NAME, DESCRIPTION, QUICK_TOPICS, DEPARTMENT_NAME, SCHOOL_NAME, TAGLINE } from '../config';
import PromptShowcase from './PromptShowcase';

const ICONS = { BookOpen, ClipboardList, Users, MapPin, Code2, Coffee };

export default function WelcomeState({ onAsk }) {
  return (
    <div className="welcome" aria-label="Welcome to Yogsnga AI">
      <div className="welcome-inner">
        <div className="welcome-badge" aria-hidden="true">
          <Sparkles size={18} />
        </div>
        <h1 className="welcome-title">
          Hey, I&apos;m <span className="welcome-name">{APP_NAME}</span> 👋
        </h1>
        <p className="welcome-sub">{TAGLINE}</p>
        <p className="welcome-desc">{DESCRIPTION}</p>

        <PromptShowcase onAsk={onAsk} />

        <div className="quick-grid">
          {QUICK_TOPICS.map((topic) => {
            const Icon = ICONS[topic.icon] || Sparkles;
            return (
              <button
                key={topic.label}
                type="button"
                className="quick-card"
                onClick={() => onAsk(topic.prompt)}
              >
                <span className="quick-card-icon" aria-hidden="true">
                  <Icon size={18} />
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
          Gathered for {SCHOOL_NAME} · {DEPARTMENT_NAME}
        </p>
      </div>
    </div>
  );
}
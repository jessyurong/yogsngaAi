import { Coffee, History, Home, Plus } from 'lucide-react';
import ThemePicker from './ThemePicker';
import { APP_NAME, DEPARTMENT_NAME, SCHOOL_NAME } from '../config';

export default function TopBar({
  theme,
  compact,
  sidebarExpanded,
  onToggleSidebar,
  onSetTheme,
  onNewChat,
  onGoHome,
}) {
  return (
    <header className={`topbar ${compact ? 'topbar-compact' : ''}`}>
      <div className="topbar-left">
        {!compact && (
          <button
            type="button"
            className={`topbar-icon-btn topbar-sidebar-btn ${sidebarExpanded ? 'active' : ''}`}
            onClick={onToggleSidebar}
            aria-label={sidebarExpanded ? 'Close conversation history' : 'Open conversation history'}
            aria-haspopup="dialog"
            aria-expanded={sidebarExpanded}
          >
            <History size={16} aria-hidden="true" />
          </button>
        )}

        <div className="brand-block">
          <span className="brand-mark" aria-hidden="true">
            <Coffee size={16} />
          </span>
          <div className="brand-texts">
            <span className="brand-app">{APP_NAME}</span>
            <span className="brand-context">
              {DEPARTMENT_NAME} · {SCHOOL_NAME}
            </span>
          </div>
        </div>
      </div>

      <div className="topbar-right">
        {!compact && (
          <div
            className="status-pill"
            title={`Assistant online · ${DEPARTMENT_NAME} at ${SCHOOL_NAME}`}
          >
            <span className="status-dot" aria-hidden="true" />
            <span className="status-text">Online</span>
          </div>
        )}

        {!compact && (
          <button
            type="button"
            className="topbar-icon-btn"
            onClick={onNewChat}
            aria-label="Start a new chat"
            title="New chat"
          >
            <Plus size={16} aria-hidden="true" />
          </button>
        )}

        {!compact && (
          <button
            type="button"
            className="topbar-icon-btn topbar-home-btn"
            onClick={onGoHome}
            aria-label="Back to home"
            title="Home"
          >
            <Home size={16} aria-hidden="true" />
          </button>
        )}

        <ThemePicker theme={theme} onSetTheme={onSetTheme} />
      </div>
    </header>
  );
}

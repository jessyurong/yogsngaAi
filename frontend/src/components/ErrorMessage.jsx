import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="chat-message error" role="alert">
      <div className="error-body">
        <span className="error-body-icon" aria-hidden="true">
          <AlertTriangle size={16} />
        </span>
        <div>
          <p className="error-text">
            {message || 'The answer did not come through. Try again in a moment.'}
          </p>
          {onRetry && (
            <button type="button" className="error-retry" onClick={onRetry}>
              <RefreshCw size={16} aria-hidden="true" />
              Try again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
import { Sparkles } from 'lucide-react';

export default function LoadingMessage() {
  return (
    <div className="chat-message bot" role="status" aria-live="polite">
      <div className="ai-body loading-row">
        <span className="loading-icon" aria-hidden="true">
          <Sparkles size={15} />
        </span>
        <span className="loading-text">
          Yogsnga AI is thinking
          <span className="loading-dots" aria-hidden="true">
            <span>.</span>
            <span>.</span>
            <span>.</span>
          </span>
        </span>
      </div>
    </div>
  );
}
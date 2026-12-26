export default function LoadingMessage() {
  return (
    <div className="chat-message bot" role="status" aria-live="polite">
      <div className="ai-body loading-row">
        <span className="loading-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span className="loading-text">Writing an answer</span>
      </div>
    </div>
  );
}

import { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import MessageActions from './MessageActions';

function ChatMessage({ message, onRegenerate, regenerateLoading }) {
  const isUser = message.sender === 'user';

  const content = isUser ? (
    <div className="markdown-write">{message.text}</div>
  ) : (
    <div className="markdown-body">
      <ReactMarkdown
        components={{
          a: ({ children, ...rest }) => (
            <a {...rest} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {message.text}
      </ReactMarkdown>
    </div>
  );

  return (
    <div className={`chat-message ${isUser ? 'user' : 'bot'}`}>
      <div className={isUser ? 'user-bubble' : 'ai-body'}>
        {content}
        {!isUser && (
          <MessageActions
            text={message.text}
            onRegenerate={onRegenerate}
            regenerateLoading={regenerateLoading}
          />
        )}
      </div>
    </div>
  );
}

export default memo(ChatMessage);
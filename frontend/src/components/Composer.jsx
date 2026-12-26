import { useEffect, useRef, useState } from 'react';
import { Send, Loader2 } from 'lucide-react';

export default function Composer({ onSend, disabled, innerRef }) {
  const [value, setValue] = useState('');
  const localRef = useRef(null);

  const setRefs = (node) => {
    localRef.current = node;
    if (typeof innerRef === 'function') innerRef(node);
    else if (innerRef) innerRef.current = node;
  };

  const canSend = !disabled && value.trim().length > 0;

  // Return focus to the composer once a request finishes.
  useEffect(() => {
    if (
      !disabled &&
      window.matchMedia?.('(pointer: fine)').matches &&
      window.matchMedia?.('(min-width: 768px)').matches
    ) {
      localRef.current?.focus?.();
    }
  }, [disabled]);

  const submit = () => {
    if (!canSend) return;
    onSend(value.trim());
    setValue('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submit();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="composer-wrap">
      <form className="composer" onSubmit={handleSubmit}>
        <label htmlFor="chat-input" className="visually-hidden">
          Message Yogsnga AI
        </label>
        <textarea
          ref={setRefs}
          id="chat-input"
          className="composer-input"
          rows={1}
          placeholder="Ask about BSIT…"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            e.target.style.height = 'auto';
            e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
          }}
          onKeyDown={handleKeyDown}
          disabled={disabled}
        />
        <button
          type="submit"
          className="composer-send"
          disabled={!canSend}
          aria-label="Send message"
        >
          {disabled ? (
            <Loader2 size={16} aria-hidden="true" className="spin" />
          ) : (
            <Send size={16} aria-hidden="true" />
          )}
        </button>
      </form>
    </div>
  );
}
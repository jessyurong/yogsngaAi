import { useState } from 'react';
import { Copy, Check, RotateCcw, Loader2 } from 'lucide-react';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    return false;
  }
}

export default function MessageActions({ text, onRegenerate, regenerateLoading }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyText(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="msg-actions">
      <button
        type="button"
        className="msg-action"
        onClick={handleCopy}
        aria-label={copied ? 'Answer copied' : 'Copy answer'}
        title={copied ? 'Copied' : 'Copy'}
      >
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      </button>
      {onRegenerate && (
        <button
          type="button"
          className="msg-action"
          onClick={onRegenerate}
          aria-label="Regenerate answer"
          title="Regenerate"
          disabled={regenerateLoading}
        >
          {regenerateLoading ? (
            <Loader2 size={16} aria-hidden="true" className="spin" />
          ) : (
            <RotateCcw size={16} aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}
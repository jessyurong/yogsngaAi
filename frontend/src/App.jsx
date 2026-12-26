import React, { useCallback, useEffect, useRef, useState } from 'react';
import TopBar from './components/TopBar';
import LandingPage from './components/LandingPage';
import WelcomeState from './components/WelcomeState';
import ChatMessage from './components/ChatMessage';
import LoadingMessage from './components/LoadingMessage';
import ErrorMessage from './components/ErrorMessage';
import Composer from './components/Composer';
import Sidebar from './components/Sidebar';
import SupportModal from './components/SupportModal';
import { playSupportSound } from './supportSound';
import ConfirmDialog from './components/ConfirmDialog';
import { useTheme } from './hooks/useTheme';
import { useConversations } from './hooks/useConversations';
import './App.css';

const GENERIC_ERROR_TEXT = 'The answer did not come through. Try again in a moment.';
const NETWORK_ERROR_TEXT = 'Cannot reach the server. Check your connection, then try again.';

function sanitizeError(msg) {
  if (typeof msg !== 'string' || !msg.trim()) return GENERIC_ERROR_TEXT;
  return msg.trim().length > 120 ? GENERIC_ERROR_TEXT : msg.trim();
}

function App() {
  const { theme, setTheme } = useTheme();
  const {
    history,
    activeChatId,
    currentMessages,
    newChat,
    selectChat,
    setConversation,
    deleteChat,
    clearConversations,
  } = useConversations();

  const messages = currentMessages;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null); // { text, retryText }
  const [regeneratingIndex, setRegeneratingIndex] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [confirmState, setConfirmState] = useState(null);
  const [view, setView] = useState('landing');

  const scrollRef = useRef(null);
  const composerRef = useRef(null);
  const lastAttemptRef = useRef(null);

  const busy = loading;

  const performRequest = useCallback(
    async (userText, onOk) => {
      if (userText.length > 4000) {
        setError({ text: 'That message is over 4,000 characters. Shorten it and send again.', retryText: userText });
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: userText }),
        });

        let data = null;
        try {
          data = await response.json();
        } catch (e) {
          data = null;
        }

        if (!response.ok) {
          const errMsg = sanitizeError(data && data.error);
          setError({ text: errMsg, retryText: userText });
          return;
        }

        const reply = (data && (data.reply || data.error)) || 'No response received from backend.';
        onOk(reply);
      } catch (e) {
        setError({ text: NETWORK_ERROR_TEXT, retryText: userText });
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Autoscroll whenever messages or loading change
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (messages.length === 0 && !loading) return;
    try {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    } catch (e) {
      // jsdom/test environments may not implement scrollTo on elements
    }
  }, [messages, loading]);

  // Focus the composer in an empty chat so typing is immediate
  useEffect(() => {
    const canAutoFocus =
      window.matchMedia?.('(pointer: fine)').matches &&
      window.matchMedia?.('(min-width: 768px)').matches;
    if (view === 'chat' && messages.length === 0 && !loading && canAutoFocus) {
      const t = setTimeout(() => composerRef.current?.focus?.(), 60);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [view, messages.length, loading]);

  const sendMessage = useCallback(
    (raw) => {
      const text = raw.trim();
      if (!text || busy) return;

      const userMessage = { sender: 'user', text };
      const base = messages;
      setConversation([...base, userMessage]);

      lastAttemptRef.current = {
        userText: text,
        apply: (reply) =>
          setConversation([...base, userMessage, { sender: 'bot', text: reply }]),
      };
      performRequest(text, lastAttemptRef.current.apply);
    },
    [busy, messages, performRequest, setConversation]
  );

  const regenerate = useCallback(
    (botIndex) => {
      if (busy) return;
      const botMsg = messages[botIndex];
      if (!botMsg || botMsg.sender !== 'bot') return;

      let userText = null;
      for (let i = botIndex - 1; i >= 0; i--) {
        if (messages[i].sender === 'user') {
          userText = messages[i].text;
          break;
        }
      }
      if (!userText) return;

      const base = messages;
      setRegeneratingIndex(botIndex);
      lastAttemptRef.current = {
        userText,
        apply: (reply) =>
          setConversation(base.map((m, i) => (i === botIndex ? { ...m, text: reply } : m))),
      };
      performRequest(userText, lastAttemptRef.current.apply).finally(() =>
        setRegeneratingIndex(null)
      );
    },
    [busy, messages, performRequest, setConversation]
  );

  const retry = useCallback(() => {
    const attempt = lastAttemptRef.current;
    if (!attempt || busy) return;
    performRequest(attempt.userText, attempt.apply);
  }, [busy, performRequest]);

  const handleNewChat = useCallback(() => {
    newChat();
    setSidebarOpen(false);
    setLoading(false);
    setError(null);
    setRegeneratingIndex(null);
    lastAttemptRef.current = null;
  }, [newChat]);

  const handleSelectChat = useCallback(
    (id) => {
      selectChat(id);
      setSidebarOpen(false);
      setLoading(false);
      setError(null);
      setRegeneratingIndex(null);
      lastAttemptRef.current = null;
    },
    [selectChat]
  );

  const handleDeleteChat = useCallback(
    (id) => {
      deleteChat(id);
      setLoading(false);
      setError(null);
      setRegeneratingIndex(null);
      lastAttemptRef.current = null;
    },
    [deleteChat]
  );

  const requestDeleteChat = useCallback(
    (id) => {
      const chat = history.find((c) => c.id === id);
      setConfirmState({ type: 'delete', id, title: chat?.title || 'This conversation' });
    },
    [history]
  );

  const handleClear = useCallback(() => {
    clearConversations();
    setSidebarOpen(false);
    setLoading(false);
    setError(null);
    setRegeneratingIndex(null);
    lastAttemptRef.current = null;
  }, [clearConversations]);

  // View navigation — Landing ↔ Chat
  const handleStartChat = useCallback(() => {
    setView('chat');
  }, []);

  const handleLandingAsk = useCallback(
    (text) => {
      setView('chat');
      sendMessage(text);
    },
    [sendMessage]
  );

  const goHome = useCallback(() => {
    setSidebarOpen(false);
    setView('landing');
  }, []);

  const showWelcome = messages.length === 0 && !loading;

  const chatView = (
    <div className="chat-view" key="chat">
      <TopBar
        theme={theme}
        sidebarExpanded={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        onSetTheme={setTheme}
        onNewChat={handleNewChat}
        onGoHome={goHome}
      />

      <div className="shell-body">
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          history={history}
          activeChatId={activeChatId}
          onSelect={handleSelectChat}
          onNew={handleNewChat}
          onDelete={requestDeleteChat}
          onClear={() => setConfirmState({ type: 'clear' })}
          onOpenSupport={() => {
            playSupportSound();
            setSupportOpen(true);
          }}
        />

        <main className="chat-area" id="main-content" tabIndex={-1}>
          <div className="chat-scroll" ref={scrollRef}>
            <div className={`chat-inner ${showWelcome ? 'welcome-mode' : ''}`}>
              {showWelcome ? (
                <WelcomeState onAsk={sendMessage} />
              ) : (
                <div className="message-list" aria-live="polite">
                  {messages.map((msg, index) => {
                    const isLast = index === messages.length - 1;
                    const isLastBot = msg.sender === 'bot' && isLast;
                    return (
                      <ChatMessage
                        key={`${msg.sender}-${index}`}
                        message={msg}
                        onRegenerate={isLastBot ? () => regenerate(index) : null}
                        regenerateLoading={regeneratingIndex === index}
                      />
                    );
                  })}
                  {loading && <LoadingMessage />}
                  {error && !loading && (
                    <ErrorMessage message={error.text} onRetry={retry} />
                  )}
                </div>
              )}
            </div>
          </div>

          <Composer onSend={sendMessage} disabled={busy} innerRef={composerRef} />
        </main>
      </div>
    </div>
  );

  const confirmCopy =
    confirmState?.type === 'clear'
      ? {
          title: 'Clear all conversations',
          message: 'This removes every saved conversation on this device. It cannot be undone.',
          confirmLabel: 'Clear conversations',
        }
      : confirmState?.type === 'delete'
        ? {
            title: 'Delete conversation',
            message: `\u201c${confirmState.title}\u201d will be removed from this device. It cannot be undone.`,
            confirmLabel: 'Delete conversation',
          }
        : { title: '', message: '', confirmLabel: '' };

  const handleConfirm = () => {
    if (confirmState?.type === 'clear') handleClear();
    if (confirmState?.type === 'delete') handleDeleteChat(confirmState.id);
    setConfirmState(null);
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      {view === 'landing'
        ? (
            <div className="landing-view" key="landing">
              <TopBar theme={theme} compact onSetTheme={setTheme} />
              <LandingPage onStart={handleStartChat} onAsk={handleLandingAsk} />
            </div>
          )
        : chatView}

      <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />

      <ConfirmDialog
        open={confirmState !== null}
        title={confirmCopy.title}
        message={confirmCopy.message}
        confirmLabel={confirmCopy.confirmLabel}
        onClose={() => setConfirmState(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}

export default App;
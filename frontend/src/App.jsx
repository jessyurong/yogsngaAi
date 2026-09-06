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

const GENERIC_ERROR_TEXT = 'Something went wrong while generating a reply. Please try again.';
const NETWORK_ERROR_TEXT = 'Unable to reach the server. Please check your connection and try again.';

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
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [view, setView] = useState('landing');

  const scrollRef = useRef(null);
  const composerRef = useRef(null);
  const lastAttemptRef = useRef(null);

  const busy = loading;

  const performRequest = useCallback(
    async (userText, onOk) => {
      if (userText.length > 4000) {
        setError({ text: `Message must be at most 4000 characters.`, retryText: userText });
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
    try {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    } catch (e) {
      // jsdom/test environments may not implement scrollTo on elements
    }
  }, [messages, loading]);

  // Focus the composer in an empty chat so typing is immediate
  useEffect(() => {
    if (view === 'chat' && messages.length === 0 && !loading) {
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
          onDelete={handleDeleteChat}
          onClear={() => setClearConfirmOpen(true)}
          onOpenSupport={() => {
            playSupportSound();
            setSupportOpen(true);
          }}
        />

        <main className="chat-area">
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

  return (
    <div className="app-shell">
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
        open={clearConfirmOpen}
        title="Clear all conversations?"
        message="This will permanently remove all saved conversations from this device."
        confirmLabel="Clear conversations"
        onClose={() => setClearConfirmOpen(false)}
        onConfirm={() => {
          setClearConfirmOpen(false);
          handleClear();
        }}
      />
    </div>
  );
}

export default App;
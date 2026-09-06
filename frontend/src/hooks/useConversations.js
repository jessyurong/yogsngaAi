import { useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'yogsnga-history:v1';
const MAX_CONVERSATIONS = 30;

function readHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (c) =>
          c &&
          typeof c === 'object' &&
          typeof c.id === 'string' &&
          Array.isArray(c.messages)
      )
      .slice(0, MAX_CONVERSATIONS);
  } catch (e) {
    return [];
  }
}

function writeHistory(history) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    // storage full/unavailable — conversation stays in memory only
  }
}

function makeId() {
  return `chat-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function deriveTitle(messages) {
  const firstUser = messages.find((m) => m.sender === 'user');
  if (!firstUser) return 'New conversation';
  const clean = firstUser.text.trim().replace(/\s+/g, ' ');
  return clean.length > 42 ? `${clean.slice(0, 42).trimEnd()}\u2026` : clean;
}

export function useConversations() {
  const [history, setHistory] = useState(readHistory);
  const [activeChatId, setActiveChatId] = useState(null);
  const activeChatIdRef = useRef(null);

  useEffect(() => {
    writeHistory(history);
  }, [history]);

  const currentMessages = activeChatId
    ? (history.find((c) => c.id === activeChatId)?.messages ?? [])
    : [];

  const newChat = () => {
    activeChatIdRef.current = null;
    setActiveChatId(null);
  };

  const selectChat = (id) => {
    activeChatIdRef.current = id;
    setActiveChatId(id);
  };

  const setConversation = (nextMessages) => {
    const id = activeChatIdRef.current || makeId();
    activeChatIdRef.current = id;
    setActiveChatId(id);
    setHistory((prev) => {
      const chat = {
        id,
        title: deriveTitle(nextMessages),
        messages: nextMessages,
        updatedAt: Date.now(),
      };
      return [chat, ...prev.filter((c) => c.id !== id)].slice(0, MAX_CONVERSATIONS);
    });
  };

  const deleteChat = (id) => {
    setHistory((prev) => prev.filter((c) => c.id !== id));
    if (activeChatIdRef.current === id) {
      activeChatIdRef.current = null;
      setActiveChatId(null);
    }
  };

  const clearConversations = () => {
    setHistory([]);
    activeChatIdRef.current = null;
    setActiveChatId(null);
  };

  return {
    history,
    activeChatId,
    currentMessages,
    newChat,
    selectChat,
    setConversation,
    deleteChat,
    clearConversations,
  };
}
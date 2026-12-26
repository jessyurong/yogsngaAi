import { Coffee, History, Plus, Trash2, X } from 'lucide-react';

export default function Sidebar({
  open,
  onClose,
  history,
  activeChatId,
  onSelect,
  onNew,
  onDelete,
  onClear,
  onOpenSupport,
}) {
  return (
    <>
      <div
        className={`sidebar-overlay ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`sidebar ${open ? 'open' : ''}`}
        role="dialog"
        aria-label="Conversation history"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="sidebar-head">
          <span className="sidebar-title">
            <History size={16} aria-hidden="true" />
            Conversations
          </span>
          <button
            type="button"
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close history"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <button type="button" className="sidebar-new" onClick={onNew}>
          <Plus size={16} aria-hidden="true" />
          New chat
        </button>

        <nav className="sidebar-list" aria-label="Saved conversations">
          {history.length === 0 ? (
            <p className="sidebar-empty">No conversations yet</p>
          ) : (
            history.map((chat) => (
              <div
                key={chat.id}
                className={`sidebar-item ${chat.id === activeChatId ? 'active' : ''}`}
              >
                <button
                  type="button"
                  className="sidebar-item-main"
                  onClick={() => onSelect(chat.id)}
                >
                  <span className="sidebar-item-title">{chat.title}</span>
                </button>
                <button
                  type="button"
                  className="sidebar-item-del"
                  onClick={() => onDelete(chat.id)}
                  aria-label={`Delete conversation: ${chat.title}`}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            ))
          )}
        </nav>

        <div className="sidebar-footer">
          {history.length > 0 && (
            <button type="button" className="sidebar-clear" onClick={onClear}>
              <Trash2 size={16} aria-hidden="true" />
              Clear all
            </button>
          )}
          <div className="sidebar-footer-sep" aria-hidden="true" />
          <button type="button" className="sidebar-support" onClick={onOpenSupport}>
            <Coffee size={16} aria-hidden="true" />
            Support the developer
          </button>
        </div>
      </aside>
    </>
  );
}

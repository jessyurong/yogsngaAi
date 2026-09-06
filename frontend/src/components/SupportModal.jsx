import { useEffect, useRef } from 'react';
import { Coffee, X } from 'lucide-react';
import { stopSupportSound } from '../supportSound';

export default function SupportModal({ open, onClose }) {
  const modalRef = useRef(null);
  const priorFocus = useRef(null);

  useEffect(() => {
    if (open) return undefined;
    stopSupportSound();
  }, [open]);

  useEffect(() => stopSupportSound, []);

  useEffect(() => {
    if (!open) return;
    priorFocus.current = document.activeElement;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = modalRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    modalRef.current?.querySelector('button')?.focus();
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      priorFocus.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={modalRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="support-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close support dialog"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className="modal-badge" aria-hidden="true">
          <Coffee size={22} />
        </div>
        <h2 id="support-modal-title" className="modal-title">
          Support the developer
        </h2>
        <p className="modal-text">
          Enjoying Yogsnga AI? If you&apos;d like to support its continued
          development, a small treat is always appreciated. Thank you and Merry Christmas!
        </p>

        <div className="qr-area">
          <img
            src={`${process.env.PUBLIC_URL}/796568025_1776157290089522_6417005773791049913_n.jpg`}
            alt="GCash QR code for supporting the developer"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling.style.display = 'flex';
            }}
          />
          <div className="qr-placeholder" style={{ display: 'none' }}>
            <span className="qr-placeholder-icon" aria-hidden="true">
              <Coffee size={24} />
            </span>
            <p>QR code coming soon.</p>
          </div>
        </div>

        <button type="button" className="modal-done" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
}
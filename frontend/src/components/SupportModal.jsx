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
    <div className="modal-backdrop" onClick={onClose} role="presentation">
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
          <X size={16} aria-hidden="true" />
        </button>

        <h2 id="support-modal-title" className="modal-title">
          Support the developer
        </h2>
        <p className="modal-text">
          Yogsnga AI is built and maintained by Jessie, a third-year BSIT student. If
          it helped you, a small tip through GCash goes a long way.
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
              <Coffee size={16} />
            </span>
            <p>QR code coming soon</p>
          </div>
        </div>

        <button type="button" className="modal-done" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

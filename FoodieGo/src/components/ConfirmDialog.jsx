// components/ConfirmDialog.jsx
// A small "Are you sure?" pop-up (used before deleting food).
// Pressing Escape or clicking outside the box cancels.

import { useEffect } from 'react';

export default function ConfirmDialog({ open, title, message, confirmText = 'Confirm', busy = false, onConfirm, onCancel }) {
  // Close with the Escape key while the dialog is open.
  useEffect(() => {
    if (!open) return undefined;
    function handleKey(event) {
      if (event.key === 'Escape') onCancel();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-backdrop no-print" onClick={onCancel}>
      {/* stopPropagation: clicks INSIDE the box must not reach the backdrop and close it */}
      <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="confirm-title">{title}</h2>
        <p className="text-muted">{message}</p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel} disabled={busy} autoFocus>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Please wait...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

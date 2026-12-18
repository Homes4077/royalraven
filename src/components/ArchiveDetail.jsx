import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, Bookmark, Check, Trash2, X } from 'lucide-react';

export default function ArchiveDetail({ item, isSaved, onToggleSave, onRemoveReference, onEnquire, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus();
    const dialog = dialogRef.current;
    const onKey = (event) => {
      if (event.key === 'Escape') { onClose(); return; }
      if (event.key !== 'Tab' || !dialog) return;
      const focusable = dialog.querySelectorAll('button, a[href]');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" ref={dialogRef}>
        <button ref={closeRef} type="button" className="dialog-close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>
        <div className="dialog-photo">
          <img src={item.image} alt={item.alt || item.title} width={item.width} height={item.height} />
        </div>
        <div className="dialog-copy">
          <p className="eyebrow">{item.isReference ? 'Your reference' : `Completed work · ${item.category}`}</p>
          <h2 id="dialog-title">{item.title}</h2>
          {item.placement && <p className="dialog-placement">{item.placement}</p>}
          {item.description && <p className="dialog-text">{item.description}</p>}

          <div className="dialog-actions">
            <button type="button" className="btn btn-ghost" onClick={onToggleSave} aria-pressed={isSaved}>
              {isSaved ? <Check size={16} /> : <Bookmark size={16} />}
              {isSaved ? 'Saved to my board' : 'Save to my board'}
            </button>
            {!item.isReference && (
              <button type="button" className="btn btn-primary" onClick={onEnquire}>
                Enquire about a similar piece <ArrowUpRight size={16} />
              </button>
            )}
          </div>
          {onRemoveReference && (
            <button type="button" className="text-button danger" onClick={onRemoveReference}>
              <Trash2 size={15} aria-hidden="true" /> Remove this reference
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

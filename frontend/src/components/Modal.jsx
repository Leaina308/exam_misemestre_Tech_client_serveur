import { useEffect, useRef } from 'react';

// Fenêtre centrée (formulaires) ou panneau latéral (détails avec side=true)
export default function Modal({ title, onClose, children, side = false }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div
      className={`overlay ${side ? 'overlay-side' : ''}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`panel ${side ? 'panel-side' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="panel-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </header>
        <div className="panel-body">{children}</div>
      </div>
    </div>
  );
}

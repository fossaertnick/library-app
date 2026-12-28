import { useEffect, useRef, type ReactNode } from 'react';

export function BaseDialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => dialog.current?.showModal(), []);

  // the browser closes a dialog on Escape; the parent then removes it
  return (
    <dialog ref={dialog} onClose={onClose}>
      <div className="spread">
        <h2>{title}</h2>
        <button type="button" className="link" aria-label="Close" onClick={onClose}>
          ✕
        </button>
      </div>
      {children}
    </dialog>
  );
}

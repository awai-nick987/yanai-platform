import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface AkariDialogProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

/** 開いているあいだだけマウントする。Escで閉じ、背面のスクロールは止める。 */
export const AkariDialog: React.FC<AkariDialogProps> = ({ title, onClose, children }) => {
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="ak ak-dialog"
      aria-label={title}
      onCancel={(e: React.SyntheticEvent) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e: React.MouseEvent) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="ak-dh">
        <h2>{title}</h2>
        <button type="button" className="ak-x" onClick={onClose} aria-label="閉じる">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="ak-db">{children}</div>
    </dialog>
  );
};

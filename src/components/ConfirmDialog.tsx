import { useEffect } from "react";
import { Button, Icon } from "./ui";

interface Props {
  title: string;
  text: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ title, text, confirmLabel, busy, onConfirm, onCancel }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onCancel} aria-label="Sulje"><Icon name="close" /></button>
        <div className="danger-icon"><Icon name="trash" /></div>
        <span className="eyebrow">Vahvista toiminto</span>
        <h2>{title}</h2>
        <p>{text}</p>
        <div className="modal-actions">
          <Button kind="secondary" onClick={onCancel}>Peruuta</Button>
          <Button kind="danger" onClick={onConfirm} disabled={busy}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}
import { useEffect } from "react";
import { useSettings } from "../lib/settings";

type DemoModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function DemoModal({ open, onClose }: DemoModalProps) {
  const { dict } = useSettings();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const modal = dict.modal;

  return (
    <div className="modal">
      <div className="modal-backdrop" onClick={onClose} />
      <div
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-title"
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label={dict.a11y.close}
          title={dict.a11y.close}
        >
          ✕
        </button>

        <p className="eyebrow">
          <span className="live-dot" /> {modal.eyebrow}
        </p>
        <h3 className="modal-title" id="demo-title">
          {modal.titlePre} <em>{modal.titleEm}</em>
          {modal.titlePost}
        </h3>
        <p className="modal-desc">{modal.desc}</p>

        <ul className="modal-list">
          {modal.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <p className="modal-desc modal-desc--small">{modal.small}</p>

        <div className="modal-actions">
          <a
            className="btn btn-primary btn-sm"
            href="mailto:hello@harvest.uz?subject=Harvest%20early%20access"
          >
            {modal.primary}
            <span className="btn-arrow" aria-hidden="true">
              ↗
            </span>
          </a>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            {modal.close}
          </button>
        </div>
      </div>
    </div>
  );
}

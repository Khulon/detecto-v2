"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./Modal.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label: string;
  /** Overlay colour; the original used a few different darknesses. */
  overlay?: string;
  className?: string;
};

/** Fading overlay dialog. Escape and overlay clicks close it. */
export function Modal({ open, onClose, children, label, overlay, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const first = ref.current?.querySelector<HTMLElement>("button, [href], input");
    first?.focus({ preventScroll: true });
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prev?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div
      className={styles.overlay}
      style={overlay ? { background: overlay } : undefined}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} className={className}>
        {children}
      </div>
    </div>,
    document.body,
  );
}

type PromptProps = {
  open: boolean;
  title?: string;
  message: ReactNode;
  confirmText: string;
  cancelText?: string;
  confirmTone?: "amber" | "red" | "orange";
  onConfirm: () => void;
  onCancel: () => void;
  children?: ReactNode;
  confirmDisabled?: boolean;
};

/** The shared confirm/give-up/ad prompt card. */
export function PromptModal({
  open,
  title,
  message,
  confirmText,
  cancelText = "Cancel",
  confirmTone = "amber",
  onConfirm,
  onCancel,
  children,
  confirmDisabled,
}: PromptProps) {
  return (
    <Modal open={open} onClose={onCancel} label={title ?? "Confirm"} className={styles.prompt}>
      {title && <h2 className={styles.title}>{title}</h2>}
      <p className={styles.message}>{message}</p>
      {children}
      <div className={styles.buttons}>
        <button type="button" className={`press ${styles.button} ${styles.cancel}`} onClick={onCancel}>
          {cancelText}
        </button>
        <button
          type="button"
          className={`press ${styles.button} ${styles[confirmTone]}`}
          onClick={onConfirm}
          disabled={confirmDisabled}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}

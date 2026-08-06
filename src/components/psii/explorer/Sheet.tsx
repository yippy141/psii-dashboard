"use client";

import { useEffect, useId, useRef } from "react";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow: string;
  /** "right" slides in a side panel, "bottom" raises a drawer. */
  side?: "right" | "bottom";
  children: React.ReactNode;
};

export function Sheet({
  open,
  onClose,
  title,
  eyebrow,
  side = "right",
  children,
}: SheetProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) {
      return;
    }

    restoreRef.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      restoreRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const panelClass =
    side === "right"
      ? "absolute inset-y-0 right-0 w-[min(34rem,94vw)] border-l"
      : "absolute inset-x-0 bottom-0 max-h-[82vh] border-t";

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close panel"
        onClick={onClose}
        className="absolute inset-0 bg-deep/45"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`anim-slide ${panelClass} flex flex-col border-rule-2 bg-paper`}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-deep-rule bg-deep px-5 py-3.5">
          <div>
            <div className="mono text-[10px] uppercase tracking-[0.13em] text-deep-ink-2">
              {eyebrow}
            </div>
            <h2
              id={titleId}
              className="font-serif text-[1.05rem] leading-tight text-deep-ink"
            >
              {title}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="mono shrink-0 border border-deep-rule px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-deep-ink transition-colors duration-150 hover:border-deep-ink-2"
          >
            Close
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

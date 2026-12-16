"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useDialogOverlay } from "./useDialogOverlay";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  side?: "right" | "left" | "bottom";
  footer?: ReactNode;
  children: ReactNode;
}

const SIDE_CONTAINER: Record<NonNullable<DrawerProps["side"]>, string> = {
  right: "justify-end items-stretch",
  left: "justify-start items-stretch",
  bottom: "justify-center items-end",
};

const SIDE_PANEL: Record<NonNullable<DrawerProps["side"]>, string> = {
  right: "h-full w-full max-w-md border-l border-hairline",
  left: "h-full w-full max-w-md border-r border-hairline",
  bottom: "max-h-[85vh] w-full max-w-2xl border-t border-hairline",
};

/**
 * Accessible slide-over drawer for mobile filters, navigation, and price ledgers.
 */
export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  side = "right",
  footer,
  children,
}: DrawerProps) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const subtitleId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useDialogOverlay(open, onClose, panelRef);

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className={`carola-canvas fixed inset-0 z-50 flex bg-black/75 ${SIDE_CONTAINER[side]}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitle ? subtitleId : undefined}
        tabIndex={-1}
        className={`flex flex-col bg-surface text-ink shadow-2xl focus:outline-none ${SIDE_PANEL[side]}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-hairline px-6 py-5">
          <div>
            {subtitle && (
              <p
                id={subtitleId}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-ember-text"
              >
                {subtitle}
              </p>
            )}
            <h2 id={titleId} className="mt-0.5 font-display text-3xl text-ink">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="flex h-9 w-9 shrink-0 items-center justify-center border border-hairline bg-inset text-silver transition-colors hover:border-border-strong hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="border-t border-hairline bg-inset px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

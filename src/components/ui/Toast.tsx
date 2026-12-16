"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import toast from "react-hot-toast";

type ToastKind = "success" | "error" | "info";

interface ToastOptions {
  title?: string;
  description?: string;
}

const KIND_META: Record<
  ToastKind,
  { label: string; borderClass: string; textClass: string; Icon: typeof Info }
> = {
  success: {
    label: "Confirmed",
    borderClass: "border-l-status-success",
    textClass: "text-status-success",
    Icon: CheckCircle2,
  },
  error: {
    label: "Action Required",
    borderClass: "border-l-status-danger",
    textClass: "text-status-danger",
    Icon: AlertCircle,
  },
  info: {
    label: "Notice",
    borderClass: "border-l-ember",
    textClass: "text-ember-text",
    Icon: Info,
  },
};

function showCarolaToast(
  kind: ToastKind,
  message: string,
  options?: ToastOptions
) {
  const meta = KIND_META[kind];
  const Icon = meta.Icon;

  return toast.custom(
    (t) => (
      <div
        role="status"
        aria-live="polite"
        className={`carola-canvas flex w-full max-w-sm items-start justify-between gap-3 border border-hairline border-l-2 bg-surface p-4 shadow-xl transition-opacity ${
          meta.borderClass
        } ${t.visible ? "opacity-100" : "opacity-0"}`}
      >
        <div className="flex items-start gap-3">
          <Icon
            className={`mt-0.5 h-4 w-4 shrink-0 ${meta.textClass}`}
            aria-hidden="true"
          />
          <div>
            <div
              className={`font-mono text-[10px] uppercase tracking-[0.14em] ${meta.textClass}`}
            >
              {options?.title || meta.label}
            </div>
            <p className="mt-0.5 text-sm font-medium text-ink">{message}</p>
            {options?.description && (
              <p className="mt-1 text-xs text-silver">{options.description}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => toast.dismiss(t.id)}
          aria-label="Dismiss notification"
          className="flex h-7 w-7 shrink-0 items-center justify-center border border-hairline bg-inset text-silver hover:text-ink"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    ),
    { duration: 4200 }
  );
}

/**
 * Architectural toast helper matching Atelier Nocturne tokens.
 */
export const carolaToast = {
  success: (message: string, options?: ToastOptions) =>
    showCarolaToast("success", message, options),
  error: (message: string, options?: ToastOptions) =>
    showCarolaToast("error", message, options),
  info: (message: string, options?: ToastOptions) =>
    showCarolaToast("info", message, options),
};

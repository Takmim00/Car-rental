import type { ReactNode } from "react";

export interface EmptyStateProps {
  title: string;
  description: string;
  eyebrow?: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Editorial empty state with custom hairline garage vector mark.
 */
export function EmptyState({
  title,
  description,
  eyebrow = "No Records",
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={`hairline-crosshair flex flex-col items-center justify-center border border-hairline bg-surface px-6 py-14 text-center ${className}`}
    >
      <svg
        width="48"
        height="48"
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="mb-4 text-silver"
      >
        <rect
          x="4"
          y="10"
          width="40"
          height="32"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path d="M4 18H44" stroke="currentColor" strokeWidth="1.25" />
        <path
          d="M14 31H34L31 24H17L14 31Z"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <circle cx="17.5" cy="34" r="2" fill="#C8452D" />
        <circle cx="30.5" cy="34" r="2" fill="#C8452D" />
      </svg>

      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ember-text">
        {eyebrow}
      </div>
      <h3 className="mt-2 font-display text-3xl text-ink">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-silver">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

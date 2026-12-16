import type { ReactNode } from "react";

export type BadgeVariant =
  | "available"
  | "unavailable"
  | "maintenance"
  | "ember"
  | "neutral";

export interface BadgeProps {
  variant?: BadgeVariant;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, { box: string; dot: string }> = {
  available: {
    box: "border-hairline bg-surface text-ink",
    dot: "bg-status-success",
  },
  unavailable: {
    box: "border-hairline bg-inset text-muted",
    dot: "bg-status-danger",
  },
  maintenance: {
    box: "border-hairline bg-surface text-ink",
    dot: "bg-status-warning",
  },
  ember: {
    box: "border-ember bg-ember-subtle text-ember-text",
    dot: "bg-ember",
  },
  neutral: {
    box: "border-hairline bg-surface text-silver",
    dot: "bg-silver",
  },
};

/**
 * Architectural status and specification pill.
 */
export function Badge({
  variant = "neutral",
  dot = false,
  children,
  className = "",
}: BadgeProps) {
  const styles = VARIANT_CLASSES[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.11em] ${styles.box} ${className}`}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 rounded-full ${styles.dot}`}
        />
      )}
      <span>{children}</span>
    </span>
  );
}

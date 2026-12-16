"use client";

import { useTheme } from "@/providers/ThemeProvider";

interface ThemeToggleProps {
  className?: string;
}

/**
 * Architectural polarity toggle between Nocturne (dark) and Porcelain Day (light).
 */
export function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={
        isDark
          ? "Switch to Porcelain Day light mode"
          : "Switch to Nocturne dark mode"
      }
      aria-pressed={!isDark}
      className={`inline-flex items-center gap-2 border border-hairline bg-surface px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-silver transition-colors hover:border-border-strong hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-2.5 w-2.5 rounded-full border border-border-strong ${
          isDark ? "bg-[#0D0E10]" : "bg-[#F4F2EE]"
        }`}
      />
      <span className={isDark ? "text-ink font-medium" : "text-muted"}>
        Nocturne
      </span>
      <span aria-hidden="true" className="text-muted">
        /
      </span>
      <span
        aria-hidden="true"
        className={`h-2.5 w-2.5 rounded-full border border-border-strong ${
          !isDark ? "bg-[#F4F2EE] ring-1 ring-ember" : "bg-[#F4F2EE]/80"
        }`}
      />
      <span className={!isDark ? "text-ink font-medium" : "text-muted"}>
        Day
      </span>
      <span className="sr-only"> theme switch</span>
    </button>
  );
}

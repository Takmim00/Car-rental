import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "./Button";

export interface ErrorStateProps {
  title?: string;
  description: string;
  code?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

/**
 * Clear, actionable error boundary/state panel.
 */
export function ErrorState({
  title = "Unable to Load Data",
  description,
  code,
  onRetry,
  retryLabel = "Try Again",
  className = "",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`border border-hairline border-l-2 border-l-status-danger bg-surface p-6 sm:p-8 ${className}`}
    >
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-hairline bg-inset text-status-danger">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-status-danger">
                System Notice
              </span>
              {code && (
                <span className="border border-hairline bg-inset px-2 py-0.5 font-mono text-[10px] text-muted">
                  {code}
                </span>
              )}
            </div>
            <h3 className="mt-1.5 font-display text-2xl text-ink">{title}</h3>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-silver">
              {description}
            </p>
          </div>
        </div>

        {onRetry && (
          <Button
            variant="secondary"
            size="sm"
            onClick={onRetry}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            className="shrink-0"
          >
            {retryLabel}
          </Button>
        )}
      </div>
    </div>
  );
}

import type { ReactNode } from "react";

type SkeletonProps = { className?: string };

export function Skeleton({ className = "" }: SkeletonProps) {
  return <div aria-hidden className={`skeleton ${className}`} />;
}

type ErrorStateProps = {
  message: string;
  onRetry?: () => void;
  compact?: boolean;
};

export function ErrorState({ message, onRetry, compact = false }: ErrorStateProps) {
  return (
    <div role="alert" className={`border-l-2 border-brand pl-3 text-sm ${compact ? "py-1" : "py-2"}`}>
      <p className="font-semibold text-ink">No se pudieron cargar los datos.</p>
      <p className="text-ink-soft">
        {message}
        {onRetry && (
          <>
            {" "}
            <button type="button" onClick={onRetry} className="link font-medium">
              Reintentar
            </button>
          </>
        )}
      </p>
    </div>
  );
}

type EmptyStateProps = {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
};

export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="border border-dashed border-rule-strong px-5 py-6">
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 max-w-prose text-sm text-ink-soft">{children}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

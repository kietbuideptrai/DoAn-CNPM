import type { ReactNode } from "react";

interface LoadingStateProps {
  label: string;
  className?: string;
}

export function LoadingState({ label, className = "loading-state" }: LoadingStateProps) {
  return (
    <div className={className} role="status" aria-live="polite">
      <span className="loading-spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

interface ErrorStateProps {
  title: string;
  message?: string;
  icon?: string;
  heading?: "h1" | "h2" | "h3";
  className?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  children?: ReactNode;
}

export function ErrorState({
  title, message, icon, heading: Heading = "h2", className = "",
  onRetry, isRetrying, children,
}: ErrorStateProps) {
  return (
    <div className={`empty-state error-state${className ? ` ${className}` : ""}`} role="alert">
      {icon ? <span className="empty-icon" aria-hidden="true">{icon}</span> : null}
      <Heading>{title}</Heading>
      {message !== undefined ? <p>{message}</p> : null}
      {onRetry ? (
        <button className="button button-primary" type="button"
          disabled={isRetrying} onClick={onRetry}>
          {isRetrying ? "Đang thử lại..." : "Thử lại"}
        </button>
      ) : null}
      {children}
    </div>
  );
}

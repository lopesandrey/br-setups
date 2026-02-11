import { Loader2 } from "lucide-react";

interface PageLoadingSpinnerProps {
  message?: string;
  className?: string;
}

/**
 * Full page loading spinner component
 * Used for page transitions and initial data loading
 */
export function PageLoadingSpinner({
  message = "Carregando...",
  className = "",
}: PageLoadingSpinnerProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center min-h-[400px] ${className}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Loader2
        className="h-10 w-10 animate-spin text-primary mb-4"
        aria-hidden="true"
      />
      <p className="text-muted-foreground text-sm">{message}</p>
      <span className="sr-only">{message}</span>
    </div>
  );
}

export default PageLoadingSpinner;

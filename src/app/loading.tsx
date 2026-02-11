import { PageLoadingSpinner } from "@/components/shared/PageLoadingSpinner";

/**
 * Global loading page for Next.js App Router
 * Shows during page transitions
 */
export default function Loading() {
  return (
    <div className="min-h-screen">
      <PageLoadingSpinner message="Carregando..." />
    </div>
  );
}

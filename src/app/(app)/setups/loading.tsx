import { Skeleton } from "@/components/ui/skeleton";
import { SetupListSkeleton } from "@/components/shared/SetupCardSkeleton";

/**
 * Loading state for the setups page
 * Shows skeleton placeholders for filters and results
 */
export default function SetupsLoading() {
  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar filters skeleton */}
        <aside className="lg:w-80 shrink-0" aria-hidden="true">
          <div className="space-y-4 p-4 bg-card rounded-lg border">
            <Skeleton className="h-8 w-32" />
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
            <Skeleton className="h-10 w-full" />
          </div>
        </aside>

        {/* Main content skeleton */}
        <main className="flex-1">
          {/* Header skeleton */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <Skeleton className="h-8 w-32 mb-2" />
              <Skeleton className="h-4 w-48" />
            </div>
            <Skeleton className="h-10 w-48" />
          </div>

          {/* Results grid skeleton */}
          <SetupListSkeleton count={6} />
        </main>
      </div>
    </div>
  );
}

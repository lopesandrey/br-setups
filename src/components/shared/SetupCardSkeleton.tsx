import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

/**
 * Skeleton loading placeholder for setup cards
 * Matches the layout of SetupCard for seamless loading experience
 */
export function SetupCardSkeleton() {
  return (
    <Card className="overflow-hidden animate-pulse">
      <CardHeader className="pb-2">
        {/* Title skeleton */}
        <Skeleton className="h-6 w-3/4 mb-2" />
        {/* Description skeleton */}
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3 mt-1" />
      </CardHeader>

      <CardContent className="pb-2">
        {/* Tags skeleton */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>

        {/* Rating skeleton */}
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-4 w-4 rounded" />
            ))}
          </div>
          <Skeleton className="h-4 w-16" />
        </div>
      </CardContent>

      <CardFooter className="pt-2 flex justify-between items-center">
        {/* Downloads/date skeleton */}
        <Skeleton className="h-4 w-24" />
        {/* Author skeleton */}
        <Skeleton className="h-4 w-20" />
      </CardFooter>
    </Card>
  );
}

/**
 * Grid of skeleton cards for setup list loading state
 */
export function SetupListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
      role="status"
      aria-label="Carregando setups..."
    >
      {[...Array(count)].map((_, i) => (
        <SetupCardSkeleton key={i} />
      ))}
      <span className="sr-only">Carregando...</span>
    </div>
  );
}

export default SetupCardSkeleton;

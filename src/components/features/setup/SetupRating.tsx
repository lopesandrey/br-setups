"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RatingInput } from "@/components/features/rating/RatingInput";
import { useRatingViewModel } from "@/viewmodels/rating/useRatingViewModel";
import { Skeleton } from "@/components/ui/skeleton";

interface SetupRatingProps {
  /** Setup ID to rate */
  setupId: string;
  /** Additional class names */
  className?: string;
}

/**
 * Setup rating section component
 * Full rating functionality for setup detail page
 */
export const SetupRating = ({ setupId, className }: SetupRatingProps) => {
  const {
    average,
    count,
    userRating,
    isLoading,
    isSubmitting,
    isDeleting,
    isAuthenticated,
    handleRatingSubmit,
    handleRatingDelete,
  } = useRatingViewModel(setupId);

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-lg">Avaliação</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-8 w-40" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg">Avaliação</CardTitle>
      </CardHeader>
      <CardContent>
        <RatingInput
          userRating={userRating}
          average={average}
          count={count}
          isAuthenticated={isAuthenticated}
          isSubmitting={isSubmitting}
          isDeleting={isDeleting}
          onSubmit={handleRatingSubmit}
          onDelete={handleRatingDelete}
        />
      </CardContent>
    </Card>
  );
};

export default SetupRating;

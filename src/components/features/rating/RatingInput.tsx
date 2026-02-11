"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { StarRating } from "./StarRating";
import { RatingDisplay } from "./RatingDisplay";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RATING_LABELS } from "@/constants/rating.constants";

interface RatingInputProps {
  /** Current user's rating */
  userRating: number | null;
  /** Average rating for display */
  average: number;
  /** Total count for display */
  count: number;
  /** Whether the user is authenticated */
  isAuthenticated: boolean;
  /** Loading state for submission */
  isSubmitting?: boolean;
  /** Loading state for deletion */
  isDeleting?: boolean;
  /** Callback when rating is submitted */
  onSubmit: (stars: number) => Promise<{ success: boolean; error?: string }>;
  /** Callback when rating is deleted */
  onDelete?: () => Promise<{ success: boolean; error?: string }>;
  /** Additional class names */
  className?: string;
}

/**
 * Rating input component with submit functionality
 * Combines star rating with average display and actions
 */
export const RatingInput = ({
  userRating,
  average,
  count,
  isAuthenticated,
  isSubmitting = false,
  isDeleting = false,
  onSubmit,
  onDelete,
  className,
}: RatingInputProps) => {
  const [selectedRating, setSelectedRating] = useState<number | null>(
    userRating,
  );
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleRatingChange = async (stars: number) => {
    if (!isAuthenticated) {
      setError("Você precisa estar logado para avaliar");
      return;
    }

    setSelectedRating(stars);
    setError(null);
    setSuccess(false);

    const result = await onSubmit(stars);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } else {
      setError(result.error || "Erro ao salvar avaliação");
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;

    setError(null);
    const result = await onDelete();

    if (result.success) {
      setSelectedRating(null);
    } else {
      setError(result.error || "Erro ao remover avaliação");
    }
  };

  const currentRating = selectedRating ?? userRating;
  const isLoading = isSubmitting || isDeleting;

  return (
    <div className={cn("space-y-3", className)}>
      {/* Average rating display */}
      <div className="flex items-center justify-between">
        <RatingDisplay average={average} count={count} size="md" />
      </div>

      {/* User rating input */}
      <div className="border-t pt-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <p className="text-sm font-medium mb-2">
              {currentRating ? "Sua avaliação" : "Avaliar este setup"}
            </p>

            <div className="flex items-center gap-3">
              <StarRating
                value={currentRating}
                onChange={handleRatingChange}
                disabled={isLoading || !isAuthenticated}
                size="lg"
              />

              {currentRating && (
                <span className="text-sm text-muted-foreground">
                  {RATING_LABELS[currentRating]}
                </span>
              )}

              {isSubmitting && (
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              )}
            </div>
          </div>

          {/* Delete button */}
          {currentRating && onDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              disabled={isLoading}
              className="text-muted-foreground hover:text-destructive"
            >
              {isDeleting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
            </Button>
          )}
        </div>

        {/* Not authenticated message */}
        {!isAuthenticated && (
          <p className="text-xs text-muted-foreground mt-2">
            Faça login para avaliar este setup
          </p>
        )}

        {/* Error message */}
        {error && <p className="text-xs text-destructive mt-2">{error}</p>}

        {/* Success message */}
        {success && (
          <p className="text-xs text-green-600 mt-2">
            Avaliação salva com sucesso!
          </p>
        )}
      </div>
    </div>
  );
};

export default RatingInput;

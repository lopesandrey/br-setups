"use client";

import { useCallback } from "react";
import {
  useSetupRatings,
  useSubmitRating,
  useDeleteRating,
} from "@/hooks/useRatingService";
import { useAuthContext } from "@/components/providers/AuthProvider";

/**
 * Rating ViewModel
 * Handles rating state and submission logic
 */
export const useRatingViewModel = (setupId: string) => {
  const { isAuthenticated } = useAuthContext();

  // React Query hooks
  const { data: ratingStats, isLoading: isLoadingStats } =
    useSetupRatings(setupId);
  const submitMutation = useSubmitRating();
  const deleteMutation = useDeleteRating();

  /**
   * Submit a rating
   */
  const handleRatingSubmit = useCallback(
    async (stars: number) => {
      if (!isAuthenticated) {
        return {
          success: false,
          error: "Você precisa estar logado para avaliar",
        };
      }

      try {
        await submitMutation.mutateAsync({ setupId, stars });
        return { success: true };
      } catch (error) {
        return {
          success: false,
          error:
            error instanceof Error ? error.message : "Erro ao salvar avaliação",
        };
      }
    },
    [setupId, isAuthenticated, submitMutation],
  );

  /**
   * Delete user's rating
   */
  const handleRatingDelete = useCallback(async () => {
    if (!isAuthenticated) {
      return { success: false, error: "Você precisa estar logado" };
    }

    try {
      await deleteMutation.mutateAsync(setupId);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Erro ao remover avaliação",
      };
    }
  }, [setupId, isAuthenticated, deleteMutation]);

  return {
    // Rating data
    average: ratingStats?.average ?? 0,
    count: ratingStats?.count ?? 0,
    userRating: ratingStats?.userRating ?? null,
    distribution: ratingStats?.distribution ?? { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },

    // Loading states
    isLoading: isLoadingStats,
    isSubmitting: submitMutation.isPending,
    isDeleting: deleteMutation.isPending,

    // Error states
    submitError: submitMutation.error?.message ?? null,
    deleteError: deleteMutation.error?.message ?? null,

    // Auth state
    isAuthenticated,

    // Actions
    handleRatingSubmit,
    handleRatingDelete,
  };
};

export default useRatingViewModel;

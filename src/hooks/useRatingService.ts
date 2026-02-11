"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as ratingModel from "@/models/rating.model";
import { setupKeys } from "@/hooks/useSetupService";
import type { RatingInput, RatingStats } from "@/types/rating.types";

/**
 * Query keys for rating operations
 */
export const ratingKeys = {
  all: ["ratings"] as const,
  stats: () => [...ratingKeys.all, "stats"] as const,
  setupStats: (setupId: string) => [...ratingKeys.stats(), setupId] as const,
};

/**
 * Hook to get rating statistics for a setup
 */
export const useSetupRatings = (setupId: string | undefined) => {
  return useQuery({
    queryKey: ratingKeys.setupStats(setupId || ""),
    queryFn: async () => {
      if (!setupId) return null;
      const response = await ratingModel.getSetupRatings(setupId);
      if (!response.success) {
        throw new Error(response.error || "Erro ao carregar avaliações");
      }
      return response.data;
    },
    enabled: !!setupId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

/**
 * Hook to submit a rating
 */
export const useSubmitRating = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: RatingInput) => {
      const response = await ratingModel.submitRating(data);
      if (!response.success) {
        throw new Error(response.error || "Erro ao salvar avaliação");
      }
      return response.data;
    },
    onSuccess: (_data, variables) => {
      // Invalidate rating stats for this setup
      queryClient.invalidateQueries({
        queryKey: ratingKeys.setupStats(variables.setupId),
      });
      // Also invalidate setup queries since rating_average/rating_count changed
      queryClient.invalidateQueries({
        queryKey: setupKeys.all,
      });
    },
  });
};

/**
 * Hook to delete a rating
 */
export const useDeleteRating = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (setupId: string) => {
      const response = await ratingModel.deleteRating(setupId);
      if (!response.success) {
        throw new Error(response.error || "Erro ao remover avaliação");
      }
      return setupId;
    },
    onSuccess: (setupId) => {
      // Invalidate rating stats for this setup
      queryClient.invalidateQueries({
        queryKey: ratingKeys.setupStats(setupId),
      });
      // Also invalidate setup queries since rating_average/rating_count changed
      queryClient.invalidateQueries({
        queryKey: setupKeys.all,
      });
    },
  });
};

/**
 * Optimistic update helper for rating submission
 */
export const useOptimisticRating = (setupId: string) => {
  const queryClient = useQueryClient();

  const setOptimisticRating = (stars: number) => {
    // Get current stats
    const currentStats = queryClient.getQueryData<RatingStats>(
      ratingKeys.setupStats(setupId),
    );

    if (currentStats) {
      // Calculate new average (simplified - proper calc would need to know if updating vs new)
      const newStats: RatingStats = {
        ...currentStats,
        userRating: stars,
      };

      // Set optimistic data
      queryClient.setQueryData(ratingKeys.setupStats(setupId), newStats);
    }
  };

  const rollbackRating = () => {
    queryClient.invalidateQueries({
      queryKey: ratingKeys.setupStats(setupId),
    });
  };

  return { setOptimisticRating, rollbackRating };
};

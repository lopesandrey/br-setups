/**
 * User hooks - React Query hooks for user profile and favorites
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getUserProfile,
  updateProfile,
  getUserFavoriteIds,
  getUserFavoriteSetups,
  addToFavorites,
  removeFromFavorites,
} from "@/models/user.model";
import type { ProfileUpdate } from "@/types";

// Query keys
export const userKeys = {
  all: ["user"] as const,
  profile: () => [...userKeys.all, "profile"] as const,
  favorites: () => [...userKeys.all, "favorites"] as const,
  favoriteIds: () => [...userKeys.favorites(), "ids"] as const,
  favoriteSetups: (page: number) =>
    [...userKeys.favorites(), "setups", page] as const,
};

/**
 * Hook to get user profile with stats
 */
export const useUserProfile = () => {
  return useQuery({
    queryKey: userKeys.profile(),
    queryFn: async () => {
      const response = await getUserProfile();
      if (!response.success) {
        throw new Error(response.error || "Erro ao carregar perfil");
      }
      return response.data;
    },
  });
};

/**
 * Hook to update user profile
 */
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ProfileUpdate) => {
      const response = await updateProfile(data);
      if (!response.success) {
        throw new Error(response.error || "Erro ao atualizar perfil");
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.profile() });
    },
  });
};

/**
 * Hook to get user's favorite setup IDs
 */
export const useFavoriteIds = () => {
  return useQuery({
    queryKey: userKeys.favoriteIds(),
    queryFn: async () => {
      const response = await getUserFavoriteIds();
      if (!response.success) {
        throw new Error(response.error || "Erro ao carregar favoritos");
      }
      return response.data || [];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

interface FavoriteSetupsOptions {
  page?: number;
  limit?: number;
  enabled?: boolean;
}

/**
 * Hook to get user's favorite setups with details
 */
export const useFavoriteSetups = (options: FavoriteSetupsOptions = {}) => {
  const { page = 1, limit = 12, enabled = true } = options;

  return useQuery({
    queryKey: userKeys.favoriteSetups(page),
    queryFn: async () => {
      const response = await getUserFavoriteSetups(page, limit);
      if (!response.success) {
        throw new Error(response.error || "Erro ao carregar favoritos");
      }
      return response.data;
    },
    enabled,
  });
};

/**
 * Hook to add setup to favorites
 */
export const useAddToFavorites = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (setupId: string) => {
      const response = await addToFavorites(setupId);
      if (!response.success) {
        throw new Error(response.error || "Erro ao adicionar favorito");
      }
      return response.data;
    },
    onMutate: async (setupId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: userKeys.favoriteIds() });

      // Snapshot the previous value
      const previousIds = queryClient.getQueryData<string[]>(
        userKeys.favoriteIds(),
      );

      // Optimistically update
      queryClient.setQueryData<string[]>(userKeys.favoriteIds(), (old) => [
        ...(old || []),
        setupId,
      ]);

      return { previousIds };
    },
    onError: (_err, _setupId, context) => {
      // Rollback on error
      if (context?.previousIds) {
        queryClient.setQueryData(userKeys.favoriteIds(), context.previousIds);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.favorites() });
    },
  });
};

/**
 * Hook to remove setup from favorites
 */
export const useRemoveFromFavorites = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (setupId: string) => {
      const response = await removeFromFavorites(setupId);
      if (!response.success) {
        throw new Error(response.error || "Erro ao remover favorito");
      }
      return response.data;
    },
    onMutate: async (setupId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: userKeys.favoriteIds() });

      // Snapshot the previous value
      const previousIds = queryClient.getQueryData<string[]>(
        userKeys.favoriteIds(),
      );

      // Optimistically update
      queryClient.setQueryData<string[]>(userKeys.favoriteIds(), (old) =>
        (old || []).filter((id) => id !== setupId),
      );

      return { previousIds };
    },
    onError: (_err, _setupId, context) => {
      // Rollback on error
      if (context?.previousIds) {
        queryClient.setQueryData(userKeys.favoriteIds(), context.previousIds);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.favorites() });
    },
  });
};

/**
 * Hook to toggle favorite status
 */
export const useToggleFavorite = () => {
  const addToFavorites = useAddToFavorites();
  const removeFromFavorites = useRemoveFromFavorites();

  return {
    toggle: (setupId: string, isFavorited: boolean) => {
      if (isFavorited) {
        return removeFromFavorites.mutate(setupId);
      }
      return addToFavorites.mutate(setupId);
    },
    isLoading: addToFavorites.isPending || removeFromFavorites.isPending,
  };
};

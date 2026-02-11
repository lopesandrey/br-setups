"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as setupModel from "@/models/setup.model";
import type { SetupListFilters } from "@/models/setup.model";
import type { Setup, SetupWithAuthor } from "@/types";

/**
 * Query keys for setup-related queries
 */
export const setupKeys = {
  all: ["setups"] as const,
  lists: () => [...setupKeys.all, "list"] as const,
  list: (filters: SetupListFilters) => [...setupKeys.lists(), filters] as const,
  details: () => [...setupKeys.all, "detail"] as const,
  detail: (id: string) => [...setupKeys.details(), id] as const,
};

/**
 * Options for useSetups hook
 */
interface UseSetupsOptions {
  enabled?: boolean;
}

/**
 * Hook to fetch setup list with filters
 * Only executes when enabled is true (default: true)
 */
export const useSetups = (
  filters: SetupListFilters = {},
  options: UseSetupsOptions = {},
) => {
  const { enabled = true } = options;

  return useQuery({
    queryKey: setupKeys.list(filters),
    queryFn: async () => {
      const result = await setupModel.listSetups(filters);
      if (!result.success) {
        throw new Error(result.error || "Erro ao carregar setups");
      }
      return result.data!;
    },
    enabled,
  });
};

/**
 * Hook to fetch a single setup by ID
 */
export const useSetup = (id: string) => {
  return useQuery({
    queryKey: setupKeys.detail(id),
    queryFn: async () => {
      const result = await setupModel.getSetupById(id);
      if (!result.success) {
        throw new Error(result.error || "Setup não encontrado");
      }
      return result.data!;
    },
    enabled: Boolean(id),
  });
};

/**
 * Hook to create a new setup
 */
export const useCreateSetup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      title: string;
      description?: string;
      simulator: string;
      car: string;
      track: string;
      conditions?: string[];
      fileName: string;
      fileSize: number;
      fileType: string;
      fileUrl: string;
    }) => {
      const result = await setupModel.createSetup(data);
      if (!result.success) {
        throw new Error(result.error || "Erro ao criar setup");
      }
      return result.data!;
    },
    onSuccess: () => {
      // Invalidate setup list queries
      queryClient.invalidateQueries({ queryKey: setupKeys.lists() });
    },
  });
};

/**
 * Hook to update a setup
 */
export const useUpdateSetup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: {
        title?: string;
        description?: string;
        simulator?: string;
        car?: string;
        track?: string;
        conditions?: string[];
      };
    }) => {
      const result = await setupModel.updateSetup(id, data);
      if (!result.success) {
        throw new Error(result.error || "Erro ao atualizar setup");
      }
      return result.data!;
    },
    onSuccess: (data: Setup) => {
      // Update cache for this specific setup
      queryClient.setQueryData(setupKeys.detail(data.id), data);
      // Invalidate list queries
      queryClient.invalidateQueries({ queryKey: setupKeys.lists() });
    },
  });
};

/**
 * Hook to delete a setup
 */
export const useDeleteSetup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const result = await setupModel.deleteSetup(id);
      if (!result.success) {
        throw new Error(result.error || "Erro ao excluir setup");
      }
      return id;
    },
    onSuccess: (id: string) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: setupKeys.detail(id) });
      // Invalidate list queries
      queryClient.invalidateQueries({ queryKey: setupKeys.lists() });
    },
  });
};

/**
 * Hook to download a setup
 */
export const useDownloadSetup = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const result = await setupModel.downloadSetup(id);
      if (!result.success || !result.data) {
        throw new Error(result.error || "Erro ao baixar setup");
      }
      return result.data;
    },
  });
};

/**
 * Prefetch setup details
 */
export const usePrefetchSetup = () => {
  const queryClient = useQueryClient();

  return (id: string) => {
    queryClient.prefetchQuery({
      queryKey: setupKeys.detail(id),
      queryFn: async () => {
        const result = await setupModel.getSetupById(id);
        if (!result.success) {
          throw new Error(result.error || "Setup não encontrado");
        }
        return result.data!;
      },
    });
  };
};

/**
 * Get setup from cache
 */
export const useSetupFromCache = (id: string): SetupWithAuthor | undefined => {
  const queryClient = useQueryClient();
  return queryClient.getQueryData(setupKeys.detail(id));
};

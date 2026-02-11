"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  useSetup,
  useDeleteSetup,
  useDownloadSetup,
} from "@/hooks/useSetupService";

/**
 * Setup Detail ViewModel
 * Handles fetching and displaying a single setup using React Query
 */
export const useSetupDetailViewModel = (setupId: string) => {
  const router = useRouter();

  // Use React Query hooks
  const { data: setup, isLoading, error, refetch } = useSetup(setupId);

  const deleteMutation = useDeleteSetup();
  const downloadMutation = useDownloadSetup();

  /**
   * Download setup file
   */
  const downloadSetup = useCallback(async () => {
    if (!setup) return;

    try {
      const result = await downloadMutation.mutateAsync(setupId);

      if (result?.downloadUrl) {
        // Open download URL in new tab
        window.open(result.downloadUrl, "_blank");
      } else if (setup.fileUrl) {
        // Fallback to direct file URL
        window.open(setup.fileUrl, "_blank");
      }
    } catch (error) {
      console.error("Download error:", error);
    }
  }, [setupId, setup, downloadMutation]);

  /**
   * Delete setup
   */
  const deleteSetup = useCallback(async () => {
    if (!setup) return false;

    try {
      await deleteMutation.mutateAsync(setupId);
      router.push("/setups");
      return true;
    } catch (error) {
      console.error("Delete error:", error);
      return false;
    }
  }, [setupId, setup, deleteMutation, router]);

  /**
   * Navigate back to list
   */
  const goBack = useCallback(() => {
    router.push("/setups");
  }, [router]);

  /**
   * Navigate to edit page
   */
  const goToEdit = useCallback(() => {
    router.push(`/setups/${setupId}/edit`);
  }, [router, setupId]);

  return {
    // State from React Query
    setup: setup || null,
    isLoading,
    error: error ? (error as Error).message : null,
    isDownloading: downloadMutation.isPending,
    isDeleting: deleteMutation.isPending,

    // Computed
    isNotFound: !isLoading && !setup && !error,
    hasError: Boolean(error),

    // Actions
    downloadSetup,
    deleteSetup,
    goBack,
    goToEdit,
    refresh: refetch,
  };
};

export default useSetupDetailViewModel;

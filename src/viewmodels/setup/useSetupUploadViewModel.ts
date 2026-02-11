"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import * as setupModel from "@/models/setup.model";
import { useCreateSetup, setupKeys } from "@/hooks/useSetupService";
import { validateFile } from "@/lib/validators/file.validator";
import { UPLOAD_STATUS, type UploadStatus } from "@/constants/file.constants";
import type { Setup } from "@/types";

/**
 * Upload state
 */
interface UploadState {
  status: UploadStatus;
  progress: number;
  error: string | null;
  setup: Setup | null;
}

/**
 * Upload form data
 * Matches the Zod schema for setup upload
 */
export interface SetupFormData {
  title: string;
  description?: string;
  simulator: string;
  car: string;
  track: string;
  conditions?: string[];
}

/**
 * Check if we're in development mode (client-side)
 */
const isDevelopment = (): boolean => {
  return process.env.NODE_ENV === "development";
};

/**
 * Setup Upload ViewModel
 * Handles file upload and setup creation flow
 * Supports both local (development) and R2 (production) uploads
 * Uses React Query for cache invalidation
 */
export const useSetupUploadViewModel = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const createSetupMutation = useCreateSetup();

  const [state, setState] = useState<UploadState>({
    status: UPLOAD_STATUS.IDLE,
    progress: 0,
    error: null,
    setup: null,
  });
  const [file, setFile] = useState<File | null>(null);

  /**
   * Handle file selection
   */
  const handleFileSelect = useCallback((selectedFile: File | null) => {
    if (!selectedFile) {
      setFile(null);
      return { success: true };
    }

    // Validate file
    const validation = validateFile(selectedFile);
    if (!validation.isValid) {
      setState((prev) => ({
        ...prev,
        status: UPLOAD_STATUS.ERROR,
        error: validation.error || "Arquivo inválido",
      }));
      return { success: false, error: validation.error };
    }

    setFile(selectedFile);
    setState((prev) => ({
      ...prev,
      status: UPLOAD_STATUS.IDLE,
      error: null,
    }));
    return { success: true };
  }, []);

  /**
   * Upload file locally (development mode)
   * Uses multipart/form-data directly to the server
   */
  const uploadLocally = async (
    formData: SetupFormData,
    selectedFile: File,
  ): Promise<boolean> => {
    // Start upload
    setState((prev) => ({
      ...prev,
      status: UPLOAD_STATUS.UPLOADING,
      progress: 0,
    }));

    // Upload file via multipart form data
    const uploadResult = await setupModel.uploadFileLocally(
      selectedFile,
      (progress) => {
        setState((prev) => ({
          ...prev,
          progress,
        }));
      },
    );

    if (!uploadResult.success || !uploadResult.data) {
      setState((prev) => ({
        ...prev,
        status: UPLOAD_STATUS.ERROR,
        error: uploadResult.error || "Erro no upload do arquivo",
      }));
      return false;
    }

    // Create setup in database with the local file URL using mutation
    try {
      const setup = await createSetupMutation.mutateAsync({
        ...formData,
        fileName: uploadResult.data.fileName,
        fileSize: uploadResult.data.fileSize,
        fileType: uploadResult.data.fileType,
        fileUrl: uploadResult.data.url,
      });

      // Success!
      setState({
        status: UPLOAD_STATUS.SUCCESS,
        progress: 100,
        error: null,
        setup,
      });
      return true;
    } catch (error) {
      setState((prev) => ({
        ...prev,
        status: UPLOAD_STATUS.ERROR,
        error: (error as Error).message || "Erro ao criar setup",
      }));
      return false;
    }
  };

  /**
   * Upload file to R2 (production mode)
   * Uses presigned URL for direct upload to R2
   */
  const uploadToR2 = async (
    formData: SetupFormData,
    selectedFile: File,
  ): Promise<boolean> => {
    // Step 1: Get presigned URL
    const urlResult = await setupModel.getUploadUrl(
      selectedFile.name,
      selectedFile.size,
      selectedFile.type || "application/octet-stream",
    );

    if (!urlResult.success || !urlResult.data) {
      setState((prev) => ({
        ...prev,
        status: UPLOAD_STATUS.ERROR,
        error: urlResult.error || "Erro ao preparar upload",
      }));
      return false;
    }

    // Step 2: Upload file to R2
    setState((prev) => ({
      ...prev,
      status: UPLOAD_STATUS.UPLOADING,
      progress: 0,
    }));

    const uploadResult = await setupModel.uploadFileToR2(
      urlResult.data.uploadUrl,
      selectedFile,
      (progress) => {
        setState((prev) => ({
          ...prev,
          progress,
        }));
      },
    );

    if (!uploadResult.success) {
      setState((prev) => ({
        ...prev,
        status: UPLOAD_STATUS.ERROR,
        error: uploadResult.error || "Erro no upload do arquivo",
      }));
      return false;
    }

    // Step 3: Create setup in database
    // Build file URL from the key
    const fileUrl = `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL || ""}/${urlResult.data.key}`;

    try {
      const setup = await createSetupMutation.mutateAsync({
        ...formData,
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        fileType: selectedFile.type || "application/octet-stream",
        fileUrl,
      });

      // Success!
      setState({
        status: UPLOAD_STATUS.SUCCESS,
        progress: 100,
        error: null,
        setup,
      });
      return true;
    } catch (error) {
      setState((prev) => ({
        ...prev,
        status: UPLOAD_STATUS.ERROR,
        error: (error as Error).message || "Erro ao criar setup",
      }));
      return false;
    }
  };

  /**
   * Upload file and create setup
   * Automatically chooses local or R2 upload based on environment
   */
  const handleSubmit = useCallback(
    async (formData: SetupFormData) => {
      if (!file) {
        setState((prev) => ({
          ...prev,
          status: UPLOAD_STATUS.ERROR,
          error: "Selecione um arquivo",
        }));
        return;
      }

      // Start validation
      setState({
        status: UPLOAD_STATUS.VALIDATING,
        progress: 0,
        error: null,
        setup: null,
      });

      try {
        // Choose upload method based on environment
        const success = isDevelopment()
          ? await uploadLocally(formData, file)
          : await uploadToR2(formData, file);

        // Invalidate setup list cache on success
        if (success) {
          queryClient.invalidateQueries({ queryKey: setupKeys.lists() });
        }
      } catch (error) {
        console.error("Upload error:", error);
        setState((prev) => ({
          ...prev,
          status: UPLOAD_STATUS.ERROR,
          error: "Erro inesperado. Tente novamente.",
        }));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [file, queryClient],
  );

  /**
   * Reset form state
   */
  const resetForm = useCallback(() => {
    setFile(null);
    setState({
      status: UPLOAD_STATUS.IDLE,
      progress: 0,
      error: null,
      setup: null,
    });
  }, []);

  /**
   * Navigate to setup details
   */
  const goToSetup = useCallback(() => {
    if (state.setup) {
      router.push(`/setups/${state.setup.id}`);
    }
  }, [router, state.setup]);

  /**
   * Navigate to setups list
   */
  const goToSetups = useCallback(() => {
    router.push("/setups");
  }, [router]);

  return {
    // State
    file,
    status: state.status,
    progress: state.progress,
    error: state.error,
    setup: state.setup,

    // Computed
    isIdle: state.status === UPLOAD_STATUS.IDLE,
    isValidating: state.status === UPLOAD_STATUS.VALIDATING,
    isUploading: state.status === UPLOAD_STATUS.UPLOADING,
    isSuccess: state.status === UPLOAD_STATUS.SUCCESS,
    isError: state.status === UPLOAD_STATUS.ERROR,
    isLoading:
      state.status === UPLOAD_STATUS.VALIDATING ||
      state.status === UPLOAD_STATUS.UPLOADING,

    // Actions
    handleFileSelect,
    handleSubmit,
    resetForm,
    goToSetup,
    goToSetups,
  };
};

export default useSetupUploadViewModel;

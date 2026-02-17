"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import * as setupModel from "@/models/setup.model";
import { useCreateSetup, setupKeys } from "@/hooks/useSetupService";
import { validateFile } from "@/lib/validators/file.validator";
import {
  extractZipFiles,
  extractedFileToFile,
  isZipFile,
  type ExtractedFile,
} from "@/lib/utils/zip.utils";
import { UPLOAD_STATUS, type UploadStatus } from "@/constants/file.constants";
import type { Setup } from "@/types";

/**
 * Upload state for batch
 */
interface BatchUploadState {
  status: UploadStatus;
  progress: number;
  currentFileIndex: number;
  totalFiles: number;
  error: string | null;
  completedSetups: Setup[];
}

/**
 * Single file for upload
 */
export interface FileForUpload {
  file: File;
  name: string;
  size: number;
  selected: boolean;
}

/**
 * Upload form data for batch (shared metadata)
 */
export interface BatchFormData {
  simulator: string;
  car: string;
  track: string;
  description?: string;
}

/**
 * Check if we're in development mode
 */
const isDevelopment = (): boolean => {
  return process.env.NODE_ENV === "development";
};

/**
 * Batch Upload ViewModel
 * Handles ZIP extraction and multiple setup creation
 */
export const useBatchUploadViewModel = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const createSetupMutation = useCreateSetup();

  const [state, setState] = useState<BatchUploadState>({
    status: UPLOAD_STATUS.IDLE,
    progress: 0,
    currentFileIndex: 0,
    totalFiles: 0,
    error: null,
    completedSetups: [],
  });

  const [zipFile, setZipFile] = useState<File | null>(null);
  const [extractedFiles, setExtractedFiles] = useState<FileForUpload[]>([]);

  /**
   * Handle ZIP file selection
   */
  const handleZipSelect = useCallback(async (file: File | null) => {
    if (!file) {
      setZipFile(null);
      setExtractedFiles([]);
      return { success: true };
    }

    // Check if it's a ZIP file
    if (!isZipFile(file)) {
      setState((prev) => ({
        ...prev,
        status: UPLOAD_STATUS.ERROR,
        error: "Por favor, selecione um arquivo ZIP",
      }));
      return { success: false, error: "Arquivo não é um ZIP" };
    }

    // Extract files from ZIP
    setState((prev) => ({
      ...prev,
      status: UPLOAD_STATUS.VALIDATING,
      error: null,
    }));

    const result = await extractZipFiles(file);

    if (!result.success || !result.files) {
      setState((prev) => ({
        ...prev,
        status: UPLOAD_STATUS.ERROR,
        error: result.error || "Erro ao extrair arquivos",
      }));
      return { success: false, error: result.error };
    }

    // Convert to FileForUpload format
    const files = result.files.map((ef: ExtractedFile) => ({
      file: extractedFileToFile(ef),
      name: ef.name,
      size: ef.size,
      selected: true, // All files selected by default
    }));

    setZipFile(file);
    setExtractedFiles(files);
    setState((prev) => ({
      ...prev,
      status: UPLOAD_STATUS.IDLE,
      error: null,
    }));

    return { success: true };
  }, []);

  /**
   * Toggle file selection
   */
  const toggleFileSelection = useCallback((index: number) => {
    setExtractedFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, selected: !f.selected } : f)),
    );
  }, []);

  /**
   * Select all files
   */
  const selectAllFiles = useCallback(() => {
    setExtractedFiles((prev) => prev.map((f) => ({ ...f, selected: true })));
  }, []);

  /**
   * Deselect all files
   */
  const deselectAllFiles = useCallback(() => {
    setExtractedFiles((prev) => prev.map((f) => ({ ...f, selected: false })));
  }, []);

  /**
   * Upload a single file (local or R2)
   */
  const uploadSingleFile = async (
    file: File,
    formData: BatchFormData,
    fileName: string,
  ): Promise<Setup | null> => {
    try {
      if (isDevelopment()) {
        // Local upload
        const uploadResult = await setupModel.uploadFileLocally(file);

        if (!uploadResult.success || !uploadResult.data) {
          throw new Error(uploadResult.error || "Upload failed");
        }

        // Create setup
        const setup = await createSetupMutation.mutateAsync({
          title: fileName.replace(/\.[^/.]+$/, ""), // Remove extension for title
          description: formData.description,
          simulator: formData.simulator,
          car: formData.car,
          track: formData.track,
          fileName: uploadResult.data.fileName,
          fileSize: uploadResult.data.fileSize,
          fileType: uploadResult.data.fileType,
          fileUrl: uploadResult.data.url,
        });

        return setup;
      } else {
        // R2 upload (production)
        const urlResult = await setupModel.getUploadUrl(
          file.name,
          file.size,
          file.type || "application/octet-stream",
        );

        if (!urlResult.success || !urlResult.data) {
          throw new Error(urlResult.error || "Failed to get upload URL");
        }

        const uploadResult = await setupModel.uploadFileToR2(
          urlResult.data.uploadUrl,
          file,
        );

        if (!uploadResult.success) {
          throw new Error(uploadResult.error || "Upload failed");
        }

        const fileUrl = `${process.env.NEXT_PUBLIC_R2_PUBLIC_URL || ""}/${urlResult.data.key}`;

        const setup = await createSetupMutation.mutateAsync({
          title: fileName.replace(/\.[^/.]+$/, ""),
          description: formData.description,
          simulator: formData.simulator,
          car: formData.car,
          track: formData.track,
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type || "application/octet-stream",
          fileUrl,
        });

        return setup;
      }
    } catch (error) {
      console.error("Upload error for file:", fileName, error);
      return null;
    }
  };

  /**
   * Submit batch upload
   */
  const handleSubmit = useCallback(
    async (formData: BatchFormData) => {
      const selectedFiles = extractedFiles.filter((f) => f.selected);

      if (selectedFiles.length === 0) {
        setState((prev) => ({
          ...prev,
          status: UPLOAD_STATUS.ERROR,
          error: "Selecione pelo menos um arquivo para enviar",
        }));
        return;
      }

      // Validate form data
      if (!formData.simulator || !formData.car || !formData.track) {
        setState((prev) => ({
          ...prev,
          status: UPLOAD_STATUS.ERROR,
          error: "Preencha todos os campos obrigatórios",
        }));
        return;
      }

      setState({
        status: UPLOAD_STATUS.UPLOADING,
        progress: 0,
        currentFileIndex: 0,
        totalFiles: selectedFiles.length,
        error: null,
        completedSetups: [],
      });

      const completedSetups: Setup[] = [];
      const errors: string[] = [];

      for (let i = 0; i < selectedFiles.length; i++) {
        const fileToUpload = selectedFiles[i];

        setState((prev) => ({
          ...prev,
          currentFileIndex: i + 1,
          progress: Math.round(((i + 1) / selectedFiles.length) * 100),
        }));

        // Validate file
        const validation = validateFile(fileToUpload.file);
        if (!validation.isValid) {
          errors.push(`${fileToUpload.name}: ${validation.error}`);
          continue;
        }

        // Upload file
        const setup = await uploadSingleFile(
          fileToUpload.file,
          formData,
          fileToUpload.name,
        );

        if (setup) {
          completedSetups.push(setup);
        } else {
          errors.push(`${fileToUpload.name}: Falha no upload`);
        }
      }

      // Invalidate cache
      queryClient.invalidateQueries({ queryKey: setupKeys.lists() });

      if (completedSetups.length > 0) {
        setState({
          status: UPLOAD_STATUS.SUCCESS,
          progress: 100,
          currentFileIndex: selectedFiles.length,
          totalFiles: selectedFiles.length,
          error:
            errors.length > 0
              ? `${errors.length} arquivo(s) com erro: ${errors.join(", ")}`
              : null,
          completedSetups,
        });
      } else {
        setState((prev) => ({
          ...prev,
          status: UPLOAD_STATUS.ERROR,
          error:
            errors.length > 0
              ? errors.join("; ")
              : "Nenhum arquivo foi enviado com sucesso",
        }));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [extractedFiles, queryClient],
  );

  /**
   * Reset form
   */
  const resetForm = useCallback(() => {
    setZipFile(null);
    setExtractedFiles([]);
    setState({
      status: UPLOAD_STATUS.IDLE,
      progress: 0,
      currentFileIndex: 0,
      totalFiles: 0,
      error: null,
      completedSetups: [],
    });
  }, []);

  /**
   * Navigate to setups list
   */
  const goToSetups = useCallback(() => {
    router.push("/setups");
  }, [router]);

  return {
    // State
    zipFile,
    extractedFiles,
    status: state.status,
    progress: state.progress,
    currentFileIndex: state.currentFileIndex,
    totalFiles: state.totalFiles,
    error: state.error,
    completedSetups: state.completedSetups,

    // Computed
    selectedCount: extractedFiles.filter((f) => f.selected).length,
    isIdle: state.status === UPLOAD_STATUS.IDLE,
    isValidating: state.status === UPLOAD_STATUS.VALIDATING,
    isUploading: state.status === UPLOAD_STATUS.UPLOADING,
    isSuccess: state.status === UPLOAD_STATUS.SUCCESS,
    isError: state.status === UPLOAD_STATUS.ERROR,
    isLoading:
      state.status === UPLOAD_STATUS.VALIDATING ||
      state.status === UPLOAD_STATUS.UPLOADING,
    hasExtractedFiles: extractedFiles.length > 0,

    // Actions
    handleZipSelect,
    toggleFileSelection,
    selectAllFiles,
    deselectAllFiles,
    handleSubmit,
    resetForm,
    goToSetups,
  };
};

export default useBatchUploadViewModel;

import { http } from "@/lib/http/api.client";
import { API_ROUTES } from "@/constants/api.constants";
import type { ApiResponse } from "@/types";
import type { Setup, SetupWithAuthor } from "@/types";

/**
 * Upload URL response data for production (presigned URL)
 */
export interface PresignedUrlData {
  uploadUrl: string;
  key: string;
  expiresIn: number;
  uploadMode: "presigned";
}

/**
 * Upload response data for development (direct upload)
 */
export interface DirectUploadData {
  uploadMode: "direct";
  url: string;
  key: string;
  fileName: string;
  fileSize: number;
  fileType: string;
}

/**
 * Combined upload response type
 */
export type UploadResponseData = PresignedUrlData | DirectUploadData;

/**
 * Setup list response data
 */
export interface SetupListData {
  setups: SetupWithAuthor[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Setup list filters
 */
export interface SetupListFilters {
  simulator?: string;
  car?: string;
  track?: string;
  search?: string;
  minRating?: number;
  conditions?: string[];
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

/**
 * Check if response is a direct upload (development mode)
 */
export const isDirectUpload = (
  data: UploadResponseData,
): data is DirectUploadData => {
  return data.uploadMode === "direct";
};

/**
 * Check if response is a presigned upload (production mode)
 */
export const isPresignedUpload = (
  data: UploadResponseData,
): data is PresignedUrlData => {
  return data.uploadMode === "presigned";
};

/**
 * Upload file directly to local storage (development mode)
 * Uses multipart/form-data to upload the file to the server
 */
export const uploadFileLocally = async (
  file: File,
  onProgress?: (progress: number) => void,
): Promise<ApiResponse<DirectUploadData>> => {
  try {
    const formData = new FormData();
    formData.append("file", file);

    // Use XMLHttpRequest for progress tracking
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable && onProgress) {
          const progress = Math.round((event.loaded / event.total) * 100);
          onProgress(progress);
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response);
          } catch {
            resolve({
              success: false,
              error: "Failed to parse upload response",
            });
          }
        } else {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve({
              success: false,
              error:
                response.error || `Upload failed with status ${xhr.status}`,
            });
          } catch {
            resolve({
              success: false,
              error: `Upload failed with status ${xhr.status}`,
            });
          }
        }
      });

      xhr.addEventListener("error", () => {
        resolve({
          success: false,
          error: "Erro de rede durante o upload",
        });
      });

      xhr.open("POST", API_ROUTES.SETUPS.UPLOAD);
      // Don't set Content-Type header - browser will set it with boundary for FormData
      xhr.send(formData);
    });
  } catch (error) {
    console.error("Local upload error:", error);
    return {
      success: false,
      error: "Falha no upload do arquivo",
    };
  }
};

/**
 * Get presigned URL for direct upload to R2 (production mode)
 */
export const getUploadUrl = async (
  fileName: string,
  fileSize: number,
  fileType: string,
): Promise<ApiResponse<PresignedUrlData>> => {
  return http.post(API_ROUTES.SETUPS.UPLOAD, {
    fileName,
    fileSize,
    fileType,
  });
};

/**
 * Upload file directly to R2 using presigned URL (production mode)
 */
export const uploadFileToR2 = async (
  presignedUrl: string,
  file: File,
  onProgress?: (progress: number) => void,
): Promise<{ success: boolean; error?: string }> => {
  try {
    // Use XMLHttpRequest for progress tracking
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable && onProgress) {
          const progress = Math.round((event.loaded / event.total) * 100);
          onProgress(progress);
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({ success: true });
        } else {
          resolve({
            success: false,
            error: `Upload failed with status ${xhr.status}`,
          });
        }
      });

      xhr.addEventListener("error", () => {
        resolve({
          success: false,
          error: "Network error during upload",
        });
      });

      xhr.open("PUT", presignedUrl);
      xhr.setRequestHeader(
        "Content-Type",
        file.type || "application/octet-stream",
      );
      xhr.send(file);
    });
  } catch (error) {
    console.error("Upload error:", error);
    return {
      success: false,
      error: "Falha no upload do arquivo",
    };
  }
};

/**
 * Create setup after file upload
 */
export const createSetup = async (data: {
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
}): Promise<ApiResponse<Setup>> => {
  return http.post(API_ROUTES.SETUPS.BASE, data);
};

/**
 * List setups with filters
 */
export const listSetups = async (
  filters: SetupListFilters = {},
): Promise<ApiResponse<SetupListData>> => {
  const params = new URLSearchParams();

  if (filters.simulator) params.append("simulator", filters.simulator);
  if (filters.car) params.append("car", filters.car);
  if (filters.track) params.append("track", filters.track);
  if (filters.search) params.append("search", filters.search);
  if (filters.minRating) params.append("minRating", String(filters.minRating));
  if (filters.conditions?.length)
    params.append("conditions", filters.conditions.join(","));
  if (filters.page) params.append("page", String(filters.page));
  if (filters.pageSize) params.append("pageSize", String(filters.pageSize));
  if (filters.sortBy) params.append("sortBy", filters.sortBy);
  if (filters.sortOrder) params.append("sortOrder", filters.sortOrder);

  const queryString = params.toString();
  const url = queryString
    ? `${API_ROUTES.SETUPS.BASE}?${queryString}`
    : API_ROUTES.SETUPS.BASE;

  return http.get(url);
};

/**
 * Get setup by ID
 */
export const getSetupById = async (
  id: string,
): Promise<ApiResponse<SetupWithAuthor>> => {
  return http.get(API_ROUTES.SETUPS.DETAIL(id));
};

/**
 * Download setup file
 */
export const downloadSetup = async (
  id: string,
): Promise<ApiResponse<{ downloadUrl: string }>> => {
  return http.get(API_ROUTES.SETUPS.DOWNLOAD(id));
};

/**
 * Update setup
 */
export const updateSetup = async (
  id: string,
  data: {
    title?: string;
    description?: string;
    simulator?: string;
    car?: string;
    track?: string;
    conditions?: string[];
  },
): Promise<ApiResponse<Setup>> => {
  return http.patch(API_ROUTES.SETUPS.DETAIL(id), data);
};

/**
 * Delete setup
 */
export const deleteSetup = async (id: string): Promise<ApiResponse> => {
  return http.delete(API_ROUTES.SETUPS.DETAIL(id));
};

/**
 * Storage adapter that switches between local (dev) and R2 (production)
 */

import { uploadFileLocally, deleteLocalFile } from "./local.storage";
import {
  uploadFileToR2,
  deleteFileFromR2,
  getDownloadUrl as getR2DownloadUrl,
} from "@/lib/services/upload.service";

/**
 * Check if we're in development mode
 */
const isDevelopment = (): boolean => {
  return process.env.NODE_ENV === "development";
};

/**
 * Upload result type
 */
export interface StorageUploadResult {
  success: boolean;
  data?: {
    url: string;
    key: string;
    fileName: string;
    fileSize: number;
    fileType: string;
  };
  error?: string;
}

/**
 * Upload file using appropriate storage backend
 * - Development: saves to local .uploads folder
 * - Production: uploads to Cloudflare R2
 */
export const uploadFile = async (
  fileBuffer: Buffer,
  userId: string,
  originalFilename: string,
  contentType: string,
): Promise<StorageUploadResult> => {
  if (isDevelopment()) {
    console.log("[Storage] Using local storage (development mode)");
    return uploadFileLocally(fileBuffer, userId, originalFilename, contentType);
  }

  console.log("[Storage] Using R2 storage (production mode)");
  return uploadFileToR2(fileBuffer, userId, originalFilename, contentType);
};

/**
 * Delete file from appropriate storage backend
 */
export const deleteFile = async (key: string): Promise<boolean> => {
  if (isDevelopment()) {
    return deleteLocalFile(key);
  }
  return deleteFileFromR2(key);
};

/**
 * Get download URL for file
 * - Development: returns local API route
 * - Production: returns R2 URL (public or presigned)
 */
export const getDownloadUrl = async (key: string): Promise<string> => {
  if (isDevelopment()) {
    // Return local API route
    return `/api/uploads/${encodeURIComponent(key)}`;
  }
  return getR2DownloadUrl(key);
};

/**
 * Check if we're using local storage
 */
export const isLocalStorage = (): boolean => {
  return isDevelopment();
};

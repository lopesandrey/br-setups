import { writeFile, mkdir, unlink, readFile } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import {
  generateStorageKey,
  sanitizeFilename,
} from "@/lib/validators/file.validator";

/**
 * Local storage directory for development
 */
const LOCAL_UPLOAD_DIR = ".uploads";

/**
 * Get full path to local uploads directory
 */
const getUploadDir = (): string => {
  return path.join(process.cwd(), LOCAL_UPLOAD_DIR);
};

/**
 * Ensure upload directory exists
 */
const ensureUploadDir = async (): Promise<void> => {
  const dir = getUploadDir();
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true });
  }
};

/**
 * Upload result type
 */
export interface LocalUploadResult {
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
 * Save file locally (for development)
 */
export const uploadFileLocally = async (
  fileBuffer: Buffer,
  userId: string,
  originalFilename: string,
  contentType: string,
): Promise<LocalUploadResult> => {
  try {
    await ensureUploadDir();

    const sanitizedName = sanitizeFilename(originalFilename);
    const key = generateStorageKey(userId, sanitizedName);
    const filePath = path.join(getUploadDir(), key);

    // Ensure subdirectory exists
    const fileDir = path.dirname(filePath);
    if (!existsSync(fileDir)) {
      await mkdir(fileDir, { recursive: true });
    }

    // Write file
    await writeFile(filePath, fileBuffer);

    // Generate local URL
    const url = `/api/uploads/${key}`;

    return {
      success: true,
      data: {
        url,
        key,
        fileName: sanitizedName,
        fileSize: fileBuffer.length,
        fileType: contentType,
      },
    };
  } catch (error) {
    console.error("Local upload error:", error);
    return {
      success: false,
      error: "Falha ao salvar arquivo localmente",
    };
  }
};

/**
 * Get local file path
 */
export const getLocalFilePath = (key: string): string => {
  return path.join(getUploadDir(), key);
};

/**
 * Read local file
 */
export const readLocalFile = async (key: string): Promise<Buffer | null> => {
  try {
    const filePath = getLocalFilePath(key);
    if (!existsSync(filePath)) {
      return null;
    }
    return await readFile(filePath);
  } catch (error) {
    console.error("Local read error:", error);
    return null;
  }
};

/**
 * Delete local file
 */
export const deleteLocalFile = async (key: string): Promise<boolean> => {
  try {
    const filePath = getLocalFilePath(key);
    if (existsSync(filePath)) {
      await unlink(filePath);
    }
    return true;
  } catch (error) {
    console.error("Local delete error:", error);
    return false;
  }
};

/**
 * Check if local file exists
 */
export const localFileExists = (key: string): boolean => {
  return existsSync(getLocalFilePath(key));
};

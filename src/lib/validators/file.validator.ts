import { z } from "zod";
import {
  MAX_FILE_SIZE,
  ALLOWED_EXTENSIONS,
  ALLOWED_MIME_TYPES,
  FILE_ERROR_MESSAGES,
  MAX_FILE_SIZE_LABEL,
} from "@/constants/file.constants";

/**
 * File validation result type
 */
export interface FileValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Get file extension from filename
 */
export const getFileExtension = (filename: string): string => {
  const lastDot = filename.lastIndexOf(".");
  if (lastDot === -1) return "";
  return filename.slice(lastDot).toLowerCase();
};

/**
 * Check if file extension is allowed
 */
export const isAllowedExtension = (filename: string): boolean => {
  const ext = getFileExtension(filename);
  return (ALLOWED_EXTENSIONS as readonly string[]).includes(ext);
};

/**
 * Check if MIME type is allowed
 */
export const isAllowedMimeType = (mimeType: string): boolean => {
  return (ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType);
};

/**
 * Validate file size
 */
export const validateFileSize = (size: number): FileValidationResult => {
  if (size > MAX_FILE_SIZE) {
    return {
      isValid: false,
      error: FILE_ERROR_MESSAGES.TOO_LARGE,
    };
  }
  return { isValid: true };
};

/**
 * Validate file extension
 */
export const validateFileExtension = (
  filename: string,
): FileValidationResult => {
  if (!isAllowedExtension(filename)) {
    return {
      isValid: false,
      error: FILE_ERROR_MESSAGES.INVALID_EXTENSION,
    };
  }
  return { isValid: true };
};

/**
 * Validate MIME type
 */
export const validateMimeType = (mimeType: string): FileValidationResult => {
  if (!isAllowedMimeType(mimeType)) {
    return {
      isValid: false,
      error: FILE_ERROR_MESSAGES.INVALID_MIME_TYPE,
    };
  }
  return { isValid: true };
};

/**
 * Validate complete file
 * Checks size, extension, and MIME type
 */
export const validateFile = (file: File): FileValidationResult => {
  // Check size
  const sizeResult = validateFileSize(file.size);
  if (!sizeResult.isValid) return sizeResult;

  // Check extension
  const extResult = validateFileExtension(file.name);
  if (!extResult.isValid) return extResult;

  // Check MIME type (allow octet-stream for unknown extensions)
  if (file.type && file.type !== "application/octet-stream") {
    const mimeResult = validateMimeType(file.type);
    if (!mimeResult.isValid) return mimeResult;
  }

  return { isValid: true };
};

/**
 * Generate unique storage key for file
 */
export const generateStorageKey = (
  userId: string,
  filename: string,
): string => {
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  const ext = getFileExtension(filename);
  const sanitizedName = filename
    .replace(ext, "")
    .replace(/[^a-zA-Z0-9]/g, "_")
    .substring(0, 50);

  return `setups/${userId}/${timestamp}_${sanitizedName}_${randomSuffix}${ext}`;
};

/**
 * Sanitize filename for storage
 */
export const sanitizeFilename = (filename: string): string => {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .substring(0, 200);
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

/**
 * Zod schema for file validation (client-side form)
 */
export const fileSchema = z
  .custom<File>((file) => file instanceof File, {
    message: FILE_ERROR_MESSAGES.NO_FILE,
  })
  .refine((file) => file.size <= MAX_FILE_SIZE, {
    message: FILE_ERROR_MESSAGES.TOO_LARGE,
  })
  .refine((file) => isAllowedExtension(file.name), {
    message: FILE_ERROR_MESSAGES.INVALID_EXTENSION,
  });

/**
 * Zod schema for setup upload form
 */
export const setupUploadSchema = z.object({
  title: z
    .string()
    .min(3, "Título deve ter pelo menos 3 caracteres")
    .max(200, "Título muito longo"),
  description: z.string().max(2000, "Descrição muito longa").optional(),
  simulator: z.string().min(1, "Selecione o simulador"),
  car: z.string().min(1, "Informe o carro"),
  track: z.string().min(1, "Informe a pista"),
  conditions: z.array(z.string()).optional().default([]),
});

/**
 * Validate file URL - allows both absolute URLs and relative paths (for local development)
 */
const fileUrlSchema = z
  .string()
  .min(1, "URL do arquivo é obrigatória")
  .refine(
    (url) => {
      // Allow absolute URLs (production - R2)
      try {
        new URL(url);
        return true;
      } catch {
        // Allow relative paths starting with /api/uploads/ (development)
        return url.startsWith("/api/uploads/");
      }
    },
    { message: "URL do arquivo inválida" },
  );

/**
 * Zod schema for API (includes file metadata)
 */
export const setupCreateApiSchema = setupUploadSchema.extend({
  fileName: z.string().min(1, "Nome do arquivo é obrigatório"),
  fileSize: z
    .number()
    .max(MAX_FILE_SIZE, `Tamanho máximo: ${MAX_FILE_SIZE_LABEL}`),
  fileType: z.string().min(1, "Tipo do arquivo é obrigatório"),
  fileUrl: fileUrlSchema,
});

// Type exports
export type SetupUploadInput = z.infer<typeof setupUploadSchema>;
export type SetupCreateApiInput = z.infer<typeof setupCreateApiSchema>;

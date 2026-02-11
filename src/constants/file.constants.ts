/**
 * File upload constants
 * Racing simulator setup file validation rules
 */

/**
 * Maximum file size in bytes (5MB)
 */
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

/**
 * Maximum file size formatted for display
 */
export const MAX_FILE_SIZE_LABEL = "5MB";

/**
 * Allowed file extensions for racing setups
 */
export const ALLOWED_EXTENSIONS = [
  ".ini", // Assetto Corsa, ACC
  ".json", // Various simulators
  ".txt", // Generic text configs
  ".svm", // iRacing
  ".sto", // iRacing
  ".setup", // rFactor, AMS2
  ".cml", // Project CARS
  ".xml", // Various simulators
] as const;

/**
 * Allowed MIME types
 */
export const ALLOWED_MIME_TYPES = [
  "text/plain",
  "application/json",
  "application/xml",
  "text/xml",
  "application/octet-stream", // Generic binary (for unknown extensions)
] as const;

/**
 * Setup file type mapping by simulator
 */
export const SIMULATOR_FILE_EXTENSIONS: Record<string, string[]> = {
  "Assetto Corsa": [".ini"],
  "Assetto Corsa Competizione": [".json"],
  iRacing: [".sto", ".svm"],
  "rFactor 2": [".json", ".setup"],
  "Automobilista 2": [".setup", ".json"],
  "Project CARS 2": [".cml", ".xml"],
  "Gran Turismo 7": [".json"],
  "F1 24": [".json", ".xml"],
} as const;

/**
 * Upload status enum
 */
export const UPLOAD_STATUS = {
  IDLE: "idle",
  VALIDATING: "validating",
  UPLOADING: "uploading",
  SUCCESS: "success",
  ERROR: "error",
} as const;

export type UploadStatus = (typeof UPLOAD_STATUS)[keyof typeof UPLOAD_STATUS];

/**
 * Error messages for file validation
 */
export const FILE_ERROR_MESSAGES = {
  NO_FILE: "Nenhum arquivo selecionado",
  TOO_LARGE: `Arquivo muito grande. Tamanho máximo: ${MAX_FILE_SIZE_LABEL}`,
  INVALID_EXTENSION: "Tipo de arquivo não permitido",
  INVALID_MIME_TYPE: "Tipo de conteúdo inválido",
  INVALID_CONTENT: "Conteúdo do arquivo inválido",
  UPLOAD_FAILED: "Falha no upload. Tente novamente",
} as const;

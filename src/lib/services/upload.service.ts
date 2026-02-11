import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  r2Client,
  R2_BUCKET_NAME,
  R2_PUBLIC_URL,
} from "@/lib/storage/r2.client";
import {
  generateStorageKey,
  sanitizeFilename,
  validateFile,
} from "@/lib/validators/file.validator";

/**
 * Upload result type
 */
export interface UploadResult {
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
 * Presigned URL result type
 */
export interface PresignedUrlResult {
  success: boolean;
  data?: {
    uploadUrl: string;
    key: string;
    expiresIn: number;
  };
  error?: string;
}

/**
 * Upload file directly to R2
 * Use this for server-side uploads
 */
export const uploadFileToR2 = async (
  file: Buffer,
  userId: string,
  originalFilename: string,
  contentType: string,
): Promise<UploadResult> => {
  try {
    const sanitizedName = sanitizeFilename(originalFilename);
    const key = generateStorageKey(userId, sanitizedName);

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      Body: file,
      ContentType: contentType,
      Metadata: {
        "original-filename": sanitizedName,
        "user-id": userId,
        "uploaded-at": new Date().toISOString(),
      },
    });

    await r2Client.send(command);

    // Generate public URL
    const url = R2_PUBLIC_URL
      ? `${R2_PUBLIC_URL}/${key}`
      : await getDownloadUrl(key);

    return {
      success: true,
      data: {
        url,
        key,
        fileName: sanitizedName,
        fileSize: file.length,
        fileType: contentType,
      },
    };
  } catch (error) {
    console.error("R2 upload error:", error);
    return {
      success: false,
      error: "Falha ao fazer upload do arquivo",
    };
  }
};

/**
 * Generate presigned URL for direct browser upload
 * Use this for client-side uploads to avoid server memory usage
 */
export const generateUploadPresignedUrl = async (
  userId: string,
  filename: string,
  contentType: string,
  expiresIn: number = 3600, // 1 hour default
): Promise<PresignedUrlResult> => {
  try {
    const sanitizedName = sanitizeFilename(filename);
    const key = generateStorageKey(userId, sanitizedName);

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      ContentType: contentType,
      Metadata: {
        "original-filename": sanitizedName,
        "user-id": userId,
        "uploaded-at": new Date().toISOString(),
      },
    });

    const uploadUrl = await getSignedUrl(r2Client, command, { expiresIn });

    return {
      success: true,
      data: {
        uploadUrl,
        key,
        expiresIn,
      },
    };
  } catch (error) {
    console.error("Presigned URL generation error:", error);
    return {
      success: false,
      error: "Falha ao gerar URL de upload",
    };
  }
};

/**
 * Generate presigned download URL
 */
export const getDownloadUrl = async (
  key: string,
  expiresIn: number = 3600,
): Promise<string> => {
  // If public URL is configured, use it directly
  if (R2_PUBLIC_URL) {
    return `${R2_PUBLIC_URL}/${key}`;
  }

  // Otherwise generate presigned URL
  const command = new GetObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: key,
  });

  return getSignedUrl(r2Client, command, { expiresIn });
};

/**
 * Delete file from R2
 */
export const deleteFileFromR2 = async (key: string): Promise<boolean> => {
  try {
    const command = new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    });

    await r2Client.send(command);
    return true;
  } catch (error) {
    console.error("R2 delete error:", error);
    return false;
  }
};

/**
 * Extract storage key from full URL
 */
export const extractKeyFromUrl = (url: string): string | null => {
  try {
    // Handle public URL format
    if (R2_PUBLIC_URL && url.startsWith(R2_PUBLIC_URL)) {
      return url.replace(`${R2_PUBLIC_URL}/`, "");
    }

    // Handle presigned URL format
    const urlObj = new URL(url);
    const path = urlObj.pathname;
    // Remove leading slash
    return path.startsWith("/") ? path.slice(1) : path;
  } catch {
    return null;
  }
};

/**
 * Process and validate upload file
 * Combines validation and upload in one operation
 */
export const processUpload = async (
  file: File,
  userId: string,
): Promise<UploadResult> => {
  // Validate file
  const validation = validateFile(file);
  if (!validation.isValid) {
    return {
      success: false,
      error: validation.error,
    };
  }

  // Convert File to Buffer for server-side upload
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Upload to R2
  return uploadFileToR2(
    buffer,
    userId,
    file.name,
    file.type || "application/octet-stream",
  );
};

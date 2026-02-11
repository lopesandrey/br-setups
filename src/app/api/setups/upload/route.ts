import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/db/supabase-server";
import { generateUploadPresignedUrl } from "@/lib/services/upload.service";
import { uploadFileLocally } from "@/lib/storage/local.storage";
import {
  getFileExtension,
  generateStorageKey,
  sanitizeFilename,
} from "@/lib/validators/file.validator";
import {
  MAX_FILE_SIZE,
  ALLOWED_EXTENSIONS,
  FILE_ERROR_MESSAGES,
} from "@/constants/file.constants";

/**
 * Check if in development mode
 */
const isDevelopment = process.env.NODE_ENV === "development";

/**
 * POST /api/setups/upload
 * In development: accepts file directly and saves locally
 * In production: generates presigned URL for direct R2 upload
 */
export async function POST(request: Request) {
  try {
    // Get authenticated user
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Não autorizado. Faça login para continuar.",
        },
        { status: 401 },
      );
    }

    // Check content type to determine if it's a file upload or URL request
    const contentType = request.headers.get("content-type") || "";
    const isMultipart = contentType.includes("multipart/form-data");

    // Development mode with direct file upload
    if (isDevelopment && isMultipart) {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;

      if (!file) {
        return NextResponse.json(
          {
            success: false,
            error: FILE_ERROR_MESSAGES.NO_FILE,
          },
          { status: 400 },
        );
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            error: FILE_ERROR_MESSAGES.TOO_LARGE,
          },
          { status: 400 },
        );
      }

      // Validate file extension
      const ext = getFileExtension(file.name);
      if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
        return NextResponse.json(
          {
            success: false,
            error: FILE_ERROR_MESSAGES.INVALID_EXTENSION,
            allowedExtensions: ALLOWED_EXTENSIONS,
          },
          { status: 400 },
        );
      }

      // Read file and save locally
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const result = await uploadFileLocally(
        buffer,
        user.id,
        file.name,
        file.type || "application/octet-stream",
      );

      if (!result.success) {
        return NextResponse.json(
          {
            success: false,
            error: result.error,
          },
          { status: 500 },
        );
      }

      return NextResponse.json(
        {
          success: true,
          data: {
            ...result.data,
            uploadMode: "direct",
          },
        },
        { status: 200 },
      );
    }

    // JSON request - either dev URL request or production presigned URL
    const body = await request.json();
    const { fileName, fileSize, fileType } = body;

    if (!fileName || !fileSize) {
      return NextResponse.json(
        {
          success: false,
          error: "Nome e tamanho do arquivo são obrigatórios",
        },
        { status: 400 },
      );
    }

    // Validate file size
    if (fileSize > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: FILE_ERROR_MESSAGES.TOO_LARGE,
        },
        { status: 400 },
      );
    }

    // Validate file extension
    const ext = getFileExtension(fileName);
    if (!(ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
      return NextResponse.json(
        {
          success: false,
          error: FILE_ERROR_MESSAGES.INVALID_EXTENSION,
          allowedExtensions: ALLOWED_EXTENSIONS,
        },
        { status: 400 },
      );
    }

    // In development, generate local URL path
    if (isDevelopment) {
      const sanitizedName = sanitizeFilename(fileName);
      const key = generateStorageKey(user.id, sanitizedName);

      return NextResponse.json(
        {
          success: true,
          data: {
            uploadUrl: `/api/setups/upload`, // Will use multipart
            key,
            expiresIn: 3600,
            uploadMode: "local",
          },
        },
        { status: 200 },
      );
    }

    // Production: Generate presigned URL for R2
    const result = await generateUploadPresignedUrl(
      user.id,
      fileName,
      fileType || "application/octet-stream",
    );

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          ...result.data,
          uploadMode: "presigned",
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Upload API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
      },
      { status: 500 },
    );
  }
}

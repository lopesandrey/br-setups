import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/db/supabase-server";
import { getSetupById, incrementDownloads } from "@/lib/services/setup.service";
import { getDownloadUrl } from "@/lib/storage/storage.adapter";

/**
 * GET /api/setups/download/[id]
 * Get download URL for a setup file
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    // Get setup details
    const result = await getSetupById(id);

    if (!result.success || !result.data) {
      return NextResponse.json(
        {
          success: false,
          error: result.error || "Setup não encontrado",
        },
        { status: 404 },
      );
    }

    const setup = result.data;

    // Get supabase to check if user is authenticated (for tracking)
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Increment download count (best effort)
    incrementDownloads(id).catch(console.error);

    // Generate download URL
    // For local URLs, the fileUrl is already the download path
    // For R2 URLs, we need to extract the key from the URL
    let downloadUrl: string;

    if (setup.fileUrl.startsWith("/api/uploads/")) {
      // Local development URL - use as-is
      downloadUrl = setup.fileUrl;
    } else {
      // R2 URL - get download URL from adapter
      downloadUrl = await getDownloadUrl(setup.fileUrl);
    }

    // Log download if user is authenticated
    if (user) {
      // TODO: Log download to user history if needed
    }

    return NextResponse.json({
      success: true,
      data: {
        downloadUrl,
        fileName: setup.fileName,
        fileSize: setup.fileSize,
        fileType: setup.fileType,
      },
    });
  } catch (error) {
    console.error("Download setup error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
      },
      { status: 500 },
    );
  }
}

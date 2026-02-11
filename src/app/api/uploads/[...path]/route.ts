import { NextResponse } from "next/server";
import { readLocalFile } from "@/lib/storage/local.storage";
import path from "path";

/**
 * GET /api/uploads/[...path]
 * Serve local files in development mode
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  // Only allow in development
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "Not available in production" },
      { status: 404 },
    );
  }

  const resolvedParams = await params;
  const filePath = resolvedParams.path.join("/");

  try {
    const fileBuffer = await readLocalFile(filePath);

    if (!fileBuffer) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    // Determine content type from extension
    const ext = path.extname(filePath).toLowerCase();
    const contentTypeMap: Record<string, string> = {
      ".ini": "text/plain",
      ".json": "application/json",
      ".txt": "text/plain",
      ".xml": "application/xml",
      ".svm": "application/octet-stream",
      ".sto": "application/octet-stream",
      ".setup": "application/octet-stream",
      ".cml": "application/xml",
    };

    const contentType = contentTypeMap[ext] || "application/octet-stream";

    // Convert Buffer to Uint8Array for NextResponse
    const uint8Array = new Uint8Array(fileBuffer);

    return new NextResponse(uint8Array, {
      headers: {
        "Content-Type": contentType,
        "Content-Length": fileBuffer.length.toString(),
        "Content-Disposition": `attachment; filename="${path.basename(filePath)}"`,
      },
    });
  } catch (error) {
    console.error("Error serving local file:", error);
    return NextResponse.json({ error: "Error reading file" }, { status: 500 });
  }
}

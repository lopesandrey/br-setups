import JSZip from "jszip";
import { ALLOWED_EXTENSIONS } from "@/constants/file.constants";

/**
 * Extracted file from ZIP
 */
export interface ExtractedFile {
  name: string;
  content: Blob;
  size: number;
}

/**
 * ZIP extraction result
 */
export interface ZipExtractionResult {
  success: boolean;
  files?: ExtractedFile[];
  error?: string;
}

/**
 * Check if a file extension is allowed for setup files
 */
const isAllowedSetupFile = (filename: string): boolean => {
  const ext = filename.toLowerCase().split(".").pop();
  if (!ext) return false;
  return (ALLOWED_EXTENSIONS as readonly string[]).includes(`.${ext}`);
};

/**
 * Extract setup files from a ZIP archive
 * Only extracts files with allowed extensions
 */
export const extractZipFiles = async (
  zipFile: File,
): Promise<ZipExtractionResult> => {
  try {
    const zip = new JSZip();
    const contents = await zip.loadAsync(zipFile);

    const extractedFiles: ExtractedFile[] = [];

    // Get all files from the ZIP (excluding directories)
    const filePromises: Promise<void>[] = [];

    contents.forEach((relativePath, zipEntry) => {
      // Skip directories and hidden files
      if (zipEntry.dir || relativePath.startsWith("__MACOSX")) {
        return;
      }

      // Get just the filename (not the full path)
      const filename = relativePath.split("/").pop() || relativePath;

      // Skip hidden files and files that start with .
      if (filename.startsWith(".")) {
        return;
      }

      // Only extract allowed file types
      if (!isAllowedSetupFile(filename)) {
        return;
      }

      // Extract the file
      const extractPromise = zipEntry.async("blob").then((content) => {
        extractedFiles.push({
          name: filename,
          content,
          size: content.size,
        });
      });

      filePromises.push(extractPromise);
    });

    await Promise.all(filePromises);

    if (extractedFiles.length === 0) {
      return {
        success: false,
        error:
          "Nenhum arquivo de setup válido encontrado no ZIP. Extensões aceitas: " +
          (ALLOWED_EXTENSIONS as readonly string[]).join(", "),
      };
    }

    // Sort files by name for consistent ordering
    extractedFiles.sort((a, b) => a.name.localeCompare(b.name));

    return {
      success: true,
      files: extractedFiles,
    };
  } catch (error) {
    console.error("ZIP extraction error:", error);
    return {
      success: false,
      error:
        "Erro ao extrair arquivos do ZIP. Verifique se o arquivo é válido.",
    };
  }
};

/**
 * Convert ExtractedFile to File object
 */
export const extractedFileToFile = (extracted: ExtractedFile): File => {
  return new File([extracted.content], extracted.name, {
    type: "application/octet-stream",
  });
};

/**
 * Check if a file is a ZIP archive
 */
export const isZipFile = (file: File): boolean => {
  return (
    file.type === "application/zip" ||
    file.type === "application/x-zip-compressed" ||
    file.name.toLowerCase().endsWith(".zip")
  );
};

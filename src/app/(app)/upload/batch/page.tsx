import { Metadata } from "next";
import { BatchUploadForm } from "@/components/features/setup/BatchUploadForm";

export const metadata: Metadata = {
  title: "Upload em Lote | BR Setups",
  description: "Envie múltiplos setups de uma vez usando um arquivo ZIP",
};

/**
 * Batch upload page
 * Allows uploading ZIP files with multiple setups
 */
export default function BatchUploadPage() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-4 pt-8">
      <BatchUploadForm />
    </div>
  );
}

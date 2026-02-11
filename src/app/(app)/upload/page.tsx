"use client";

import { SetupUploadForm } from "@/components/features/setup/SetupUploadForm";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Upload Setup page
 * Protected route - requires authentication
 */
export default function UploadPage() {
  const { user, isLoading } = useAuthContext();
  const router = useRouter();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login?redirect=/upload");
    }
  }, [user, isLoading, router]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="container mx-auto py-8 flex justify-center">
        <div className="animate-pulse text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  // Don't render form if not authenticated
  if (!user) {
    return null;
  }

  return (
    <div className="container mx-auto py-8 flex justify-center">
      <SetupUploadForm />
    </div>
  );
}

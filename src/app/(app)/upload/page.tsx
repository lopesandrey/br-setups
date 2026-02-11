"use client";

import { SetupUploadForm } from "@/components/features/setup/SetupUploadForm";
import { useAuthContext } from "@/components/providers/AuthProvider";

/**
 * Upload Setup page
 * Protected route - middleware handles authentication redirect
 */
export default function UploadPage() {
  const { user, isLoading } = useAuthContext();

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="container mx-auto py-8 flex justify-center">
        <div className="animate-pulse text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  // Middleware handles redirect, but we still guard the render
  // This prevents flash of content before middleware redirect
  if (!user) {
    return null;
  }

  return (
    <div className="container mx-auto py-8 flex justify-center">
      <SetupUploadForm />
    </div>
  );
}

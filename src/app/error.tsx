"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw, Home } from "lucide-react";

/**
 * Error page for Next.js App Router
 * Handles errors within the app layout
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("App error:", error);
  }, [error]);

  return (
    <main
      className="min-h-[80vh] flex flex-col items-center justify-center p-8 text-center"
      role="main"
      aria-labelledby="error-title"
    >
      <div className="bg-destructive/10 p-4 rounded-full mb-6">
        <AlertCircle
          className="h-12 w-12 text-destructive"
          aria-hidden="true"
        />
      </div>

      <h1 id="error-title" className="text-2xl font-bold mb-2">
        Ocorreu um erro
      </h1>

      <p className="text-muted-foreground mb-6 max-w-md">
        Não foi possível carregar esta página. Por favor, tente novamente.
      </p>

      {error.digest && (
        <p className="text-xs text-muted-foreground mb-4">
          Código: {error.digest}
        </p>
      )}

      <div className="flex gap-4">
        <Button
          onClick={reset}
          variant="default"
          aria-label="Tentar carregar a página novamente"
        >
          <RefreshCw className="h-4 w-4 mr-2" aria-hidden="true" />
          Tentar novamente
        </Button>
        <Button variant="outline" asChild>
          <Link href="/" aria-label="Voltar para a página inicial">
            <Home className="h-4 w-4 mr-2" aria-hidden="true" />
            Página inicial
          </Link>
        </Button>
      </div>
    </main>
  );
}

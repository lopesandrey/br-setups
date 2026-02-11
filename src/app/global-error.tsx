"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

/**
 * Global error page for Next.js App Router
 * Catches errors at the root level
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="pt-BR" className="dark">
      <body className="min-h-screen bg-background antialiased">
        <main
          className="min-h-screen flex flex-col items-center justify-center p-8 text-center"
          role="main"
          aria-labelledby="error-title"
        >
          <div className="bg-destructive/10 p-4 rounded-full mb-6">
            <AlertTriangle
              className="h-12 w-12 text-destructive"
              aria-hidden="true"
            />
          </div>

          <h1 id="error-title" className="text-2xl font-bold mb-2">
            Algo deu errado
          </h1>

          <p className="text-muted-foreground mb-6 max-w-md">
            Ocorreu um erro inesperado na aplicação. Por favor, tente novamente
            ou volte para a página inicial.
          </p>

          {error.digest && (
            <p className="text-xs text-muted-foreground mb-4">
              Código do erro: {error.digest}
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
            <Button
              onClick={() => (window.location.href = "/")}
              variant="outline"
              aria-label="Voltar para a página inicial"
            >
              <Home className="h-4 w-4 mr-2" aria-hidden="true" />
              Página inicial
            </Button>
          </div>
        </main>
      </body>
    </html>
  );
}

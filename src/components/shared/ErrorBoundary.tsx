"use client";

import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error Boundary component for catching and displaying errors gracefully
 * Wraps children and catches any errors in the component tree below
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Log error for debugging (in production, send to error tracking service)
    console.error("Error caught by boundary:", error, errorInfo);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  handleGoHome = (): void => {
    window.location.href = "/";
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-[400px] flex flex-col items-center justify-center p-8 text-center">
          <div className="bg-destructive/10 p-4 rounded-full mb-6">
            <AlertTriangle className="h-12 w-12 text-destructive" />
          </div>

          <h2 className="text-2xl font-bold mb-2">Algo deu errado</h2>

          <p className="text-muted-foreground mb-6 max-w-md">
            Ocorreu um erro inesperado. Por favor, tente novamente ou volte para
            a página inicial.
          </p>

          {process.env.NODE_ENV === "development" && this.state.error && (
            <pre className="bg-muted p-4 rounded-lg text-sm text-left overflow-auto max-w-full mb-6">
              {this.state.error.message}
            </pre>
          )}

          <div className="flex gap-4">
            <Button
              onClick={this.handleRetry}
              variant="default"
              aria-label="Tentar carregar a página novamente"
            >
              <RefreshCw className="h-4 w-4 mr-2" aria-hidden="true" />
              Tentar novamente
            </Button>
            <Button
              onClick={this.handleGoHome}
              variant="outline"
              aria-label="Voltar para a página inicial"
            >
              <Home className="h-4 w-4 mr-2" aria-hidden="true" />
              Página inicial
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

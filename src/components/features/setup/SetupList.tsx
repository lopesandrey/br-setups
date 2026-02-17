"use client";

import { SetupCard } from "./SetupCard";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Loader2,
  Search,
} from "lucide-react";
import type { SetupWithAuthor } from "@/types";

interface SetupListProps {
  setups: SetupWithAuthor[];
  isLoading: boolean;
  error: string | null;
  isEmpty: boolean;
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  onNextPage: () => void;
  onPrevPage: () => void;
  showingFavorites?: boolean;
  isAuthenticated?: boolean;
  hasRequiredFilters?: boolean;
}

/**
 * SetupList component
 * Displays a grid of setup cards with pagination
 * Shows favorites for authenticated users, search results after filtering
 */
export const SetupList = ({
  setups,
  isLoading,
  error,
  isEmpty,
  page,
  totalPages,
  hasNextPage,
  hasPrevPage,
  onNextPage,
  onPrevPage,
  showingFavorites = false,
  isAuthenticated = false,
  hasRequiredFilters = false,
}: SetupListProps) => {
  // Loading state
  if (isLoading && setups.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-destructive text-lg font-medium">
          Erro ao carregar setups
        </p>
        <p className="text-muted-foreground mt-1">{error}</p>
      </div>
    );
  }

  // No filters applied state (for non-authenticated users)
  if (!isAuthenticated && !hasRequiredFilters) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Search className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-lg font-medium">Selecione os filtros para buscar</p>
        <p className="text-muted-foreground mt-1">
          Escolha simulador, carro e pista para encontrar setups
        </p>
      </div>
    );
  }

  // Empty favorites state
  if (showingFavorites && isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Heart className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-lg font-medium">Nenhum favorito ainda</p>
        <p className="text-muted-foreground mt-1">
          Use os filtros acima para encontrar setups e adicione aos seus
          favoritos!
        </p>
      </div>
    );
  }

  // Empty search results state
  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-lg font-medium">Nenhum setup encontrado</p>
        <p className="text-muted-foreground mt-1">
          Tente ajustar os filtros ou seja o primeiro a compartilhar um setup!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {setups.map((setup) => (
          <SetupCard key={setup.id} setup={setup} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t">
          <p className="text-sm text-muted-foreground">
            Página {page} de {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onPrevPage}
              disabled={!hasPrevPage || isLoading}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={onNextPage}
              disabled={!hasNextPage || isLoading}
            >
              Próximo
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* Loading overlay for pagination */}
      {isLoading && setups.length > 0 && (
        <div className="fixed inset-0 bg-background/50 flex items-center justify-center z-50">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      )}
    </div>
  );
};

export default SetupList;

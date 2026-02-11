"use client";

import { useState, useCallback } from "react";
import {
  useSetupListViewModel,
  type SortBy,
} from "@/viewmodels/setup/useSetupListViewModel";
import { SetupSearchForm } from "@/components/features/setup/SetupSearchForm";
import { SetupCard } from "@/components/features/setup/SetupCard";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Search, AlertCircle } from "lucide-react";
import type { SetupFilters } from "@/types";

/**
 * Setups list page
 * Requires user to search before showing results
 */
export default function SetupsPage() {
  const [hasSearched, setHasSearched] = useState(false);
  const [activeFilters, setActiveFilters] = useState<SetupFilters | null>(null);

  const viewModel = useSetupListViewModel();

  // Handle search from the search form
  const handleSearch = useCallback(
    (filters: SetupFilters) => {
      setActiveFilters(filters);
      setHasSearched(true);
      viewModel.updateFilters({
        simulator: filters.simulator || "",
        car: filters.car || "",
        track: filters.track || "",
        search: filters.search || "",
        minRating: filters.minRating || 0,
        conditions: filters.conditions || [],
      });
    },
    [viewModel],
  );

  // Handle sort change
  const handleSortChange = useCallback(
    (value: string) => {
      viewModel.changeSort(value as SortBy);
    },
    [viewModel],
  );

  // Render search-first state (before any search)
  if (!hasSearched) {
    return (
      <div className="container mx-auto py-8">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold">Encontrar Setups</h1>
            <p className="text-muted-foreground">
              Preencha os campos obrigatórios para buscar setups da comunidade
            </p>
          </div>

          {/* Search Form */}
          <SetupSearchForm
            onSearch={handleSearch}
            isSearching={viewModel.isLoading}
          />

          {/* Info message */}
          <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
            <Search className="h-5 w-5 text-muted-foreground shrink-0" />
            <p className="text-sm text-muted-foreground">
              Para ver os setups disponíveis, você precisa informar o simulador,
              carro e pista. Isso ajuda a mostrar apenas setups relevantes para
              você.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Render results state (after search)
  return (
    <div className="container mx-auto py-8">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar with filters */}
        <aside className="lg:w-80 shrink-0">
          <SetupSearchForm
            onSearch={handleSearch}
            isSearching={viewModel.isLoading}
            initialFilters={activeFilters || undefined}
          />
        </aside>

        {/* Main content */}
        <main className="flex-1">
          {/* Results header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">Resultados</h2>
              <p className="text-sm text-muted-foreground">
                {viewModel.total} setup{viewModel.total !== 1 ? "s" : ""}{" "}
                encontrado{viewModel.total !== 1 ? "s" : ""}
              </p>
            </div>

            {/* Sort selector */}
            <Select value={viewModel.sortBy} onValueChange={handleSortChange}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="created_at">Mais recentes</SelectItem>
                <SelectItem value="downloads">Mais baixados</SelectItem>
                <SelectItem value="rating_average">Melhor avaliados</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Missing required filters state */}
          {!viewModel.hasRequiredFilters && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Search className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">
                Preencha os campos obrigatórios
              </h3>
              <p className="text-muted-foreground">
                Para buscar setups, é necessário informar o simulador, carro e
                pista.
              </p>
            </div>
          )}

          {/* Loading state */}
          {viewModel.hasRequiredFilters && viewModel.isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {/* Error state */}
          {viewModel.hasRequiredFilters &&
            viewModel.error &&
            !viewModel.isLoading && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                <h3 className="text-lg font-semibold">
                  Erro ao carregar setups
                </h3>
                <p className="text-muted-foreground mb-4">{viewModel.error}</p>
                <Button onClick={() => viewModel.refresh()}>
                  Tentar novamente
                </Button>
              </div>
            )}

          {/* Empty state */}
          {viewModel.hasRequiredFilters &&
            !viewModel.isLoading &&
            !viewModel.error &&
            viewModel.setups.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Search className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold">
                  Nenhum setup encontrado
                </h3>
                <p className="text-muted-foreground">
                  Tente ajustar os filtros ou buscar por outro termo.
                </p>
              </div>
            )}

          {/* Results grid */}
          {viewModel.hasRequiredFilters &&
            !viewModel.isLoading &&
            !viewModel.error &&
            viewModel.setups.length > 0 && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {viewModel.setups.map((setup) => (
                    <SetupCard key={setup.id} setup={setup} />
                  ))}
                </div>

                {/* Pagination */}
                {viewModel.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    <Button
                      variant="outline"
                      onClick={viewModel.prevPage}
                      disabled={!viewModel.hasPrevPage}
                    >
                      Anterior
                    </Button>
                    <span className="text-sm text-muted-foreground px-4">
                      Página {viewModel.page} de {viewModel.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      onClick={viewModel.nextPage}
                      disabled={!viewModel.hasNextPage}
                    >
                      Próxima
                    </Button>
                  </div>
                )}
              </>
            )}
        </main>
      </div>
    </div>
  );
}

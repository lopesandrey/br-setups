"use client";

import { useState, useCallback, useMemo } from "react";
import { useSetups } from "@/hooks/useSetupService";
import type { SetupListFilters as ModelFilters } from "@/models/setup.model";

/**
 * Filter state for setup list
 */
export interface SetupListFilters {
  simulator: string;
  car: string;
  track: string;
  search: string;
  minRating: number;
  conditions: string[];
}

/**
 * Sort options
 */
export type SortBy = "created_at" | "downloads" | "rating_average";
export type SortOrder = "asc" | "desc";

const DEFAULT_FILTERS: SetupListFilters = {
  simulator: "",
  car: "",
  track: "",
  search: "",
  minRating: 0,
  conditions: [],
};

/**
 * Convert view filters to API filters
 */
const toApiFilters = (
  filters: SetupListFilters,
  page: number,
  pageSize: number,
  sortBy: SortBy,
  sortOrder: SortOrder,
): ModelFilters => ({
  simulator: filters.simulator || undefined,
  car: filters.car || undefined,
  track: filters.track || undefined,
  search: filters.search || undefined,
  minRating: filters.minRating || undefined,
  conditions: filters.conditions.length > 0 ? filters.conditions : undefined,
  page,
  pageSize,
  sortBy,
  sortOrder,
});

/**
 * Setup List ViewModel
 * Handles setup listing with filters, sorting, and pagination
 * Uses React Query for data fetching
 */
export const useSetupListViewModel = (
  initialFilters?: Partial<SetupListFilters>,
) => {
  const [filters, setFilters] = useState<SetupListFilters>({
    ...DEFAULT_FILTERS,
    ...initialFilters,
  });

  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [sortBy, setSortBy] = useState<SortBy>("created_at");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  // Convert to API filters
  const apiFilters = useMemo(
    () => toApiFilters(filters, page, pageSize, sortBy, sortOrder),
    [filters, page, pageSize, sortBy, sortOrder],
  );

  // Check if required filters are set (simulator, car AND track must be selected)
  const hasRequiredFilters = useMemo(
    () => Boolean(filters.simulator && filters.car && filters.track),
    [filters.simulator, filters.car, filters.track],
  );

  // Use React Query hook - only enabled when required filters are set
  const { data, isLoading, isFetching, error, refetch } = useSetups(
    apiFilters,
    { enabled: hasRequiredFilters },
  );

  /**
   * Update a single filter
   */
  const updateFilter = useCallback(
    <K extends keyof SetupListFilters>(key: K, value: SetupListFilters[K]) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
      setPage(1); // Reset to first page
    },
    [],
  );

  /**
   * Update multiple filters at once
   */
  const updateFilters = useCallback((newFilters: Partial<SetupListFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPage(1); // Reset to first page
  }, []);

  /**
   * Reset all filters
   */
  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setPage(1);
  }, []);

  /**
   * Change page
   */
  const goToPage = useCallback(
    (newPage: number) => {
      const totalPages = data?.totalPages || 1;
      const targetPage = Math.max(1, Math.min(newPage, totalPages));
      setPage(targetPage);
    },
    [data?.totalPages],
  );

  /**
   * Go to next page
   */
  const nextPage = useCallback(() => {
    if (data && page < data.totalPages) {
      setPage((p) => p + 1);
    }
  }, [data, page]);

  /**
   * Go to previous page
   */
  const prevPage = useCallback(() => {
    if (page > 1) {
      setPage((p) => p - 1);
    }
  }, [page]);

  /**
   * Change sort
   */
  const changeSort = useCallback(
    (newSortBy: SortBy, newSortOrder?: SortOrder) => {
      const finalSortOrder =
        newSortOrder ??
        (sortBy === newSortBy && sortOrder === "desc" ? "asc" : "desc");
      setSortBy(newSortBy);
      setSortOrder(finalSortOrder);
      setPage(1);
    },
    [sortBy, sortOrder],
  );

  // Computed values
  const hasNextPage = useMemo(
    () => (data ? page < data.totalPages : false),
    [data, page],
  );
  const hasPrevPage = useMemo(() => page > 1, [page]);
  const isEmpty = useMemo(
    () => !isLoading && !isFetching && data?.setups.length === 0,
    [isLoading, isFetching, data?.setups.length],
  );
  const hasFilters = useMemo(
    () =>
      Object.entries(filters).some(([, v]) =>
        Array.isArray(v) ? v.length > 0 : Boolean(v),
      ),
    [filters],
  );

  return {
    // State from React Query
    setups: data?.setups || [],
    total: data?.total || 0,
    page: data?.page || page,
    pageSize: data?.pageSize || pageSize,
    totalPages: data?.totalPages || 0,
    isLoading: isLoading || isFetching,
    error: error ? (error as Error).message : null,

    // Local state
    filters,
    sortBy,
    sortOrder,

    // Computed
    hasNextPage,
    hasPrevPage,
    isEmpty,
    hasFilters,
    hasRequiredFilters,

    // Actions
    updateFilter,
    updateFilters,
    resetFilters,
    goToPage,
    nextPage,
    prevPage,
    changeSort,
    refresh: refetch,
  };
};

export default useSetupListViewModel;

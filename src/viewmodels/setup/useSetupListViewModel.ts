"use client";

import { useState, useCallback, useMemo } from "react";
import { useSetups } from "@/hooks/useSetupService";
import { useFavoriteSetups } from "@/hooks/useUser";
import { useAuth } from "@/hooks/useAuth";
import type { SetupListFilters as ModelFilters } from "@/models/setup.model";
import type { SetupWithAuthor } from "@/types";

/**
 * Filter state for setup list
 */
export interface SetupListFilters {
  simulator: string;
  car: string;
  track: string;
  search: string;
  minRating: number;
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
  page,
  pageSize,
  sortBy,
  sortOrder,
});

/**
 * Setup List ViewModel
 * Handles setup listing with filters, sorting, and pagination
 * Shows favorites by default for authenticated users, then search results after filtering
 * Uses React Query for data fetching
 */
export const useSetupListViewModel = (
  initialFilters?: Partial<SetupListFilters>,
) => {
  // Auth state
  const { user, isLoading: isAuthLoading } = useAuth();
  const isAuthenticated = Boolean(user);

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

  // Determine if we should show favorites (authenticated + no filters applied)
  const shouldShowFavorites = useMemo(
    () => isAuthenticated && !hasRequiredFilters,
    [isAuthenticated, hasRequiredFilters],
  );

  // Use React Query hook for search results - only enabled when required filters are set
  const {
    data: searchData,
    isLoading: isSearchLoading,
    isFetching: isSearchFetching,
    error: searchError,
    refetch: refetchSearch,
  } = useSetups(apiFilters, { enabled: hasRequiredFilters });

  // Use React Query hook for favorites - only enabled for authenticated users without filters
  const {
    data: favoritesData,
    isLoading: isFavoritesLoading,
    isFetching: isFavoritesFetching,
    error: favoritesError,
    refetch: refetchFavorites,
  } = useFavoriteSetups({
    page,
    limit: pageSize,
    enabled: shouldShowFavorites,
  });

  // Unified data based on current mode (favorites vs search)
  const currentData = useMemo(() => {
    if (shouldShowFavorites) {
      return {
        setups: (favoritesData?.setups || []) as SetupWithAuthor[],
        total: favoritesData?.pagination?.total || 0,
        page: favoritesData?.pagination?.page || page,
        pageSize: favoritesData?.pagination?.limit || pageSize,
        totalPages: favoritesData?.pagination?.totalPages || 0,
      };
    }
    return {
      setups: (searchData?.setups || []) as SetupWithAuthor[],
      total: searchData?.total || 0,
      page: searchData?.page || page,
      pageSize: searchData?.pageSize || pageSize,
      totalPages: searchData?.totalPages || 0,
    };
  }, [shouldShowFavorites, favoritesData, searchData, page, pageSize]);

  const isLoading = shouldShowFavorites ? isFavoritesLoading : isSearchLoading;
  const isFetching = shouldShowFavorites
    ? isFavoritesFetching
    : isSearchFetching;
  const error = shouldShowFavorites ? favoritesError : searchError;
  const refetch = shouldShowFavorites ? refetchFavorites : refetchSearch;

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
      const totalPages = currentData.totalPages || 1;
      const targetPage = Math.max(1, Math.min(newPage, totalPages));
      setPage(targetPage);
    },
    [currentData.totalPages],
  );

  /**
   * Go to next page
   */
  const nextPage = useCallback(() => {
    if (page < currentData.totalPages) {
      setPage((p) => p + 1);
    }
  }, [currentData.totalPages, page]);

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
    () => page < currentData.totalPages,
    [currentData.totalPages, page],
  );
  const hasPrevPage = useMemo(() => page > 1, [page]);
  const isEmpty = useMemo(
    () => !isLoading && !isFetching && currentData.setups.length === 0,
    [isLoading, isFetching, currentData.setups.length],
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
    setups: currentData.setups,
    total: currentData.total,
    page: currentData.page,
    pageSize: currentData.pageSize,
    totalPages: currentData.totalPages,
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
    showingFavorites: shouldShowFavorites,
    isAuthenticated,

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

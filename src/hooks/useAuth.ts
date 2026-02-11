"use client";

import {
  useAuthSession,
  useLogout as useLogoutMutation,
} from "@/hooks/useAuthService";

/**
 * Auth hook for managing authentication state
 * Uses React Query for state management
 */
export const useAuth = () => {
  const { data, isLoading, refetch } = useAuthSession();
  const logoutMutation = useLogoutMutation();

  // Get user profile from metadata
  const getUserProfile = () => {
    if (!data?.user) return null;

    return {
      id: data.user.id,
      email: data.user.email,
      name: data.user.user_metadata?.name as string | undefined,
      country: data.user.user_metadata?.country as string | undefined,
    };
  };

  return {
    user: data?.user ?? null,
    session: data?.session ?? null,
    isLoading,
    isAuthenticated: !!data?.session,
    refreshSession: refetch,
    getUserProfile,
    logout: logoutMutation.mutateAsync,
    isLoggingOut: logoutMutation.isPending,
  };
};

export default useAuth;

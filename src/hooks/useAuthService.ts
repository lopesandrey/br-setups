"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/db/supabase";
import * as authModel from "@/models/auth.model";
import type {
  LoginInput,
  RegisterApiInput,
} from "@/lib/validators/auth.validator";
import type { User, Session } from "@supabase/supabase-js";

/**
 * Query keys for auth-related queries
 */
export const authKeys = {
  all: ["auth"] as const,
  session: () => [...authKeys.all, "session"] as const,
  user: () => [...authKeys.all, "user"] as const,
  profile: () => [...authKeys.all, "profile"] as const,
};

/**
 * Auth data interface
 */
export interface AuthData {
  user: User | null;
  session: Session | null;
}

/**
 * Hook to get current auth session
 * Uses React Query for caching and automatic refresh
 */
export const useAuthSession = () => {
  const supabase = createClient();

  return useQuery({
    queryKey: authKeys.session(),
    queryFn: async (): Promise<AuthData> => {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        console.error("Get session error:", error);
        return { user: null, session: null };
      }

      return {
        user: session?.user ?? null,
        session: session ?? null,
      };
    },
    staleTime: 5 * 60 * 1000, // Consider fresh for 5 minutes
    gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });
};

/**
 * Hook to login user
 */
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: LoginInput) => {
      const result = await authModel.login(data);
      if (!result.success) {
        throw new Error(result.error || "Erro ao fazer login");
      }
      return result.data;
    },
    onSuccess: () => {
      // Invalidate auth queries to refetch session
      queryClient.invalidateQueries({ queryKey: authKeys.all });
    },
  });
};

/**
 * Hook to register user
 */
export const useRegister = () => {
  return useMutation({
    mutationFn: async (data: RegisterApiInput) => {
      const result = await authModel.register(data);
      if (!result.success) {
        throw new Error(result.error || "Erro ao criar conta");
      }
      return result;
    },
  });
};

/**
 * Hook to logout user
 */
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const result = await authModel.logout();
      if (!result.success) {
        throw new Error(result.error || "Erro ao sair");
      }
      return result.data;
    },
    onSuccess: () => {
      // Clear all auth queries
      queryClient.removeQueries({ queryKey: authKeys.all });
      // Also clear setup queries that might be user-specific
      queryClient.removeQueries({ queryKey: ["setups"] });
    },
  });
};

/**
 * Hook to get user profile from auth data
 */
export const useUserProfile = () => {
  const { data } = useAuthSession();

  if (!data?.user) return null;

  return {
    id: data.user.id,
    email: data.user.email,
    name: data.user.user_metadata?.name as string | undefined,
    country: data.user.user_metadata?.country as string | undefined,
  };
};

/**
 * Hook to check authentication status
 */
export const useIsAuthenticated = () => {
  const { data, isLoading } = useAuthSession();
  return {
    isAuthenticated: !!data?.session,
    isLoading,
  };
};

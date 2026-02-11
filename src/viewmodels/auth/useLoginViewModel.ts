"use client";

import { useRouter } from "next/navigation";
import { useLogin } from "@/hooks/useAuthService";
import type { LoginInput } from "@/lib/validators/auth.validator";

/**
 * Login ViewModel
 * Handles login form state and submission using React Query
 */
export const useLoginViewModel = () => {
  const router = useRouter();
  const loginMutation = useLogin();

  /**
   * Handle login form submission
   */
  const handleLogin = async (data: LoginInput) => {
    try {
      const result = await loginMutation.mutateAsync(data);

      // Redirect to dashboard or intended page
      const redirectTo = result?.redirectTo || "/dashboard";
      router.push(redirectTo);
      router.refresh(); // Refresh server components to get new session
    } catch {
      // Error is already captured by mutation
    }
  };

  /**
   * Clear error state
   */
  const clearError = () => {
    loginMutation.reset();
  };

  return {
    isLoading: loginMutation.isPending,
    error: loginMutation.error?.message || null,
    success: loginMutation.isSuccess,
    handleLogin,
    clearError,
  };
};

export default useLoginViewModel;

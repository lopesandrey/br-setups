"use client";

import { useRouter } from "next/navigation";
import { useRegister } from "@/hooks/useAuthService";
import type { RegisterInput } from "@/lib/validators/auth.validator";

/**
 * Register ViewModel
 * Handles registration form state and submission using React Query
 */
export const useRegisterViewModel = () => {
  const router = useRouter();
  const registerMutation = useRegister();

  /**
   * Handle registration form submission
   */
  const handleRegister = async (data: RegisterInput) => {
    try {
      await registerMutation.mutateAsync({
        email: data.email,
        password: data.password,
        name: data.name,
        country: data.country,
      });
      // Success is handled by mutation state
    } catch {
      // Error is already captured by mutation
    }
  };

  /**
   * Navigate to login page
   */
  const goToLogin = () => {
    router.push("/login");
  };

  /**
   * Clear error state
   */
  const clearError = () => {
    registerMutation.reset();
  };

  /**
   * Clear success state
   */
  const clearSuccess = () => {
    registerMutation.reset();
  };

  return {
    isLoading: registerMutation.isPending,
    error: registerMutation.error?.message || null,
    success: registerMutation.isSuccess,
    message: registerMutation.isSuccess
      ? "Verifique seu email para confirmar o cadastro"
      : null,
    handleRegister,
    goToLogin,
    clearError,
    clearSuccess,
  };
};

export default useRegisterViewModel;

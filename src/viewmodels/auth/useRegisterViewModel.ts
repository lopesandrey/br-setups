"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import * as authModel from "@/models/auth.model";
import type { RegisterInput } from "@/lib/validators/auth.validator";
import type { AsyncState } from "@/types";

interface RegisterState extends AsyncState<null> {
  success: boolean;
  message: string | null;
}

/**
 * Register ViewModel
 * Handles registration form state and submission
 */
export const useRegisterViewModel = () => {
  const router = useRouter();
  const [state, setState] = useState<RegisterState>({
    data: null,
    isLoading: false,
    error: null,
    success: false,
    message: null,
  });

  /**
   * Handle registration form submission
   */
  const handleRegister = async (data: RegisterInput) => {
    setState({
      data: null,
      isLoading: true,
      error: null,
      success: false,
      message: null,
    });

    try {
      const result = await authModel.register({
        email: data.email,
        password: data.password,
        name: data.name,
        country: data.country,
      });

      if (result.success) {
        setState({
          data: null,
          isLoading: false,
          error: null,
          success: true,
          message: result.message || "Cadastro realizado com sucesso!",
        });
      } else {
        setState({
          data: null,
          isLoading: false,
          error: result.error || "Erro ao criar conta",
          success: false,
          message: null,
        });
      }
    } catch (error) {
      console.error("Register error:", error);
      setState({
        data: null,
        isLoading: false,
        error: "Erro inesperado. Tente novamente.",
        success: false,
        message: null,
      });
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
    setState((prev) => ({ ...prev, error: null }));
  };

  /**
   * Clear success state
   */
  const clearSuccess = () => {
    setState((prev) => ({ ...prev, success: false, message: null }));
  };

  return {
    isLoading: state.isLoading,
    error: state.error,
    success: state.success,
    message: state.message,
    handleRegister,
    goToLogin,
    clearError,
    clearSuccess,
  };
};

export default useRegisterViewModel;

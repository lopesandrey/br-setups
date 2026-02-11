import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from "axios";
import type { ApiResponse } from "@/types";

/**
 * Create axios instance with default config
 */
const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: process.env.NEXT_PUBLIC_APP_URL || "",
    timeout: 30000,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Request interceptor
  client.interceptors.request.use(
    (config) => {
      // You can add auth tokens or other headers here
      return config;
    },
    (error) => {
      return Promise.reject(error);
    },
  );

  // Response interceptor
  client.interceptors.response.use(
    (response) => {
      return response;
    },
    (error: AxiosError<ApiResponse>) => {
      // Handle common errors
      if (error.response?.status === 401) {
        // Handle unauthorized - could redirect to login
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
      return Promise.reject(error);
    },
  );

  return client;
};

/**
 * Singleton API client instance
 */
export const api = createApiClient();

/**
 * Type-safe API request helper
 */
export const apiRequest = async <T>(
  config: AxiosRequestConfig,
): Promise<ApiResponse<T>> => {
  try {
    const response = await api.request<ApiResponse<T>>(config);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ApiResponse<T>>;

      // Return error response from server if available
      if (axiosError.response?.data) {
        return axiosError.response.data;
      }

      // Network or timeout error
      return {
        success: false,
        error: error.message || "Erro de conexão",
      };
    }

    // Unknown error
    return {
      success: false,
      error: "Erro inesperado",
    };
  }
};

/**
 * HTTP method helpers
 */
export const http = {
  get: <T>(url: string, config?: AxiosRequestConfig) =>
    apiRequest<T>({ ...config, method: "GET", url }),

  post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiRequest<T>({ ...config, method: "POST", url, data }),

  put: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiRequest<T>({ ...config, method: "PUT", url, data }),

  patch: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) =>
    apiRequest<T>({ ...config, method: "PATCH", url, data }),

  delete: <T>(url: string, config?: AxiosRequestConfig) =>
    apiRequest<T>({ ...config, method: "DELETE", url }),
};

export default api;

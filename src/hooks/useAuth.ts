"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/db/supabase";
import type { User, Session } from "@supabase/supabase-js";
import type { AuthState } from "@/types/auth.types";

/**
 * Auth hook for managing authentication state
 * Use this in client components to access auth state
 */
export const useAuth = () => {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    isLoading: true,
    isAuthenticated: false,
  });

  const supabase = createClient();

  // Initialize auth state
  useEffect(() => {
    // Get initial session
    const initAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        setState({
          user: session?.user ?? null,
          session,
          isLoading: false,
          isAuthenticated: !!session?.user,
        });
      } catch (error) {
        console.error("Auth init error:", error);
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    initAuth();

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({
        user: session?.user ?? null,
        session,
        isLoading: false,
        isAuthenticated: !!session?.user,
      });
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase.auth]);

  // Refresh session
  const refreshSession = useCallback(async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.refreshSession();
      return session;
    } catch (error) {
      console.error("Session refresh error:", error);
      return null;
    }
  }, [supabase.auth]);

  // Get user profile from metadata
  const getUserProfile = useCallback(() => {
    if (!state.user) return null;

    return {
      id: state.user.id,
      email: state.user.email,
      name: state.user.user_metadata?.name as string | undefined,
      country: state.user.user_metadata?.country as string | undefined,
    };
  }, [state.user]);

  return {
    ...state,
    refreshSession,
    getUserProfile,
  };
};

export default useAuth;

"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  useCallback,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/db/supabase";
import type { Session } from "@supabase/supabase-js";
import type { AuthState } from "@/types/auth.types";
import { authKeys } from "@/hooks/useAuthService";

interface AuthContextValue extends AuthState {
  signOut: () => Promise<void>;
  refreshSession: () => Promise<Session | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * Auth Provider using Context API + React Query integration
 * Provides auth state to the entire app and syncs with React Query cache
 */
export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    isLoading: true,
    isAuthenticated: false,
  });

  const supabase = useMemo(() => createClient(), []);
  const queryClient = useQueryClient();

  // Sync auth state with React Query cache
  const syncAuthWithQueryCache = useCallback(
    (session: Session | null) => {
      queryClient.setQueryData(authKeys.session(), session);
      queryClient.setQueryData(authKeys.user(), session?.user ?? null);
    },
    [queryClient],
  );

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

        // Sync with React Query cache
        syncAuthWithQueryCache(session);
      } catch (error) {
        console.error("Auth init error:", error);
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    };

    initAuth();

    // Listen for auth state changes - this is a necessary subscription
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({
        user: session?.user ?? null,
        session,
        isLoading: false,
        isAuthenticated: !!session?.user,
      });

      // Sync with React Query cache on any auth change
      syncAuthWithQueryCache(session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase.auth, syncAuthWithQueryCache]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    // Invalidate all auth-related queries
    queryClient.invalidateQueries({ queryKey: authKeys.all });
  }, [supabase.auth, queryClient]);

  const refreshSession = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.refreshSession();

    // Sync refreshed session with cache
    syncAuthWithQueryCache(session);
    return session;
  }, [supabase.auth, syncAuthWithQueryCache]);

  const value = useMemo(
    () => ({ ...state, signOut, refreshSession }),
    [state, signOut, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook to access auth context
 * Must be used within AuthProvider
 */
export const useAuthContext = () => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }

  return context;
};

export default AuthProvider;

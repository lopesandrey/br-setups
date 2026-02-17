import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Singleton instance for browser client
let browserClient: SupabaseClient | null = null;

/**
 * Creates or returns existing Supabase client for browser-side operations
 * Uses singleton pattern to ensure onAuthStateChange events are properly shared
 * Use this in Client Components
 */
export const createClient = (): SupabaseClient => {
  if (!browserClient) {
    browserClient = createBrowserClient(supabaseUrl, supabaseAnonKey);
  }
  return browserClient;
};

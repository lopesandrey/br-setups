import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Creates a Supabase client for browser-side operations
 * Use this in Client Components
 */
export const createClient = () => {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
};

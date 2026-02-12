import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Enable standalone output for Docker production builds.
   * This creates a minimal build that includes only necessary files.
   * @see https://nextjs.org/docs/app/api-reference/config/next-config-js/output
   */
  output: "standalone",

  /**
   * Disable x-powered-by header for security
   */
  poweredByHeader: false,

  /**
   * Configure allowed image domains
   */
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "**.r2.cloudflarestorage.com",
      },
    ],
  },

  /**
   * Experimental features
   */
  experimental: {
    /**
     * Enable server actions (already stable in Next.js 14+)
     */
  },
};

export default nextConfig;

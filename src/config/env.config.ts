/**
 * Environment type
 */
export type Environment = "development" | "production" | "local";

/**
 * Detect current environment
 */
export const getEnvironment = (): Environment => {
  const envFlag = process.env.NEXT_PUBLIC_ENVIRONMENT;

  if (envFlag === "development") return "development";
  if (envFlag === "production") return "production";

  // Default based on NODE_ENV
  return process.env.NODE_ENV === "production" ? "production" : "development";
};

/**
 * Check if running inside Docker container
 */
export const isDockerEnvironment = (): boolean => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  return url.includes("host.docker.internal");
};

/**
 * Check if running with local Supabase
 */
export const isLocalSupabase = (): boolean => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  return (
    url.includes("127.0.0.1") ||
    url.includes("localhost") ||
    url.includes("host.docker.internal")
  );
};

/**
 * Required environment variables for client-side
 */
const requiredEnvVars = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
] as const;

/**
 * Required environment variables for server-side only
 * R2 vars are optional in local development
 */
const serverOnlyEnvVars = ["SUPABASE_SERVICE_ROLE_KEY"] as const;

/**
 * R2 environment variables (optional in local dev)
 */
const r2EnvVars = [
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
] as const;

/**
 * Validates that all required environment variables are set
 * Call this at application startup
 */
export const validateEnv = (): void => {
  const missing: string[] = [];
  const warnings: string[] = [];

  requiredEnvVars.forEach((key) => {
    if (!process.env[key]) {
      missing.push(key);
    }
  });

  // Only check server-side vars when running on server
  if (typeof window === "undefined") {
    serverOnlyEnvVars.forEach((key) => {
      if (!process.env[key]) {
        missing.push(key);
      }
    });

    // R2 vars are optional in local development
    const isLocal = isLocalSupabase();
    r2EnvVars.forEach((key) => {
      if (!process.env[key]) {
        if (isLocal) {
          warnings.push(key);
        } else {
          missing.push(key);
        }
      }
    });
  }

  // Log warnings for local development
  if (warnings.length > 0 && typeof window === "undefined") {
    console.warn(
      `⚠️ Optional environment variables not set (OK for local dev): ${warnings.join(", ")}`,
    );
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`,
    );
  }
};

/**
 * Type-safe environment configuration
 */
export const env = {
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL!,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  },
  r2: {
    accountId: process.env.R2_ACCOUNT_ID,
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    bucketName: process.env.R2_BUCKET_NAME,
    publicUrl: process.env.R2_PUBLIC_URL,
  },
  app: {
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    name: process.env.NEXT_PUBLIC_APP_NAME || "BR Setups",
    environment: getEnvironment(),
    isDev: process.env.NODE_ENV === "development",
    isProd: process.env.NODE_ENV === "production",
    isLocal: isLocalSupabase(),
    isDocker: isDockerEnvironment(),
  },
} as const;

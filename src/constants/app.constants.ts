/**
 * Application route paths
 * Use these constants for navigation
 */
export const APP_ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  DASHBOARD: "/dashboard",
  SETUPS: "/setups",
  SETUP_DETAIL: (id: string) => `/setups/${id}`,
  UPLOAD: "/upload",
  PROFILE: "/profile",
} as const;

/**
 * Routes that require authentication
 */
export const PROTECTED_ROUTES = ["/dashboard", "/upload", "/profile"] as const;

/**
 * Authentication routes (redirect if already logged in)
 */
export const AUTH_ROUTES = ["/login", "/register"] as const;

/**
 * Application metadata
 */
export const APP_META = {
  NAME: process.env.NEXT_PUBLIC_APP_NAME || "Racing Setups",
  DESCRIPTION:
    "Platform for racing simulator users to share and download car setups",
  URL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
} as const;

/**
 * Supported simulators
 */
export const SIMULATORS = [
  "Assetto Corsa",
  "Assetto Corsa Competizione",
  "iRacing",
  "rFactor 2",
  "Automobilista 2",
  "Project CARS 2",
  "Gran Turismo 7",
  "F1 24",
] as const;

export type Simulator = (typeof SIMULATORS)[number];

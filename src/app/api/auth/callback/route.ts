import { NextResponse } from "next/server";
import { exchangeCodeForSession } from "@/lib/services/auth.service";

/**
 * GET /api/auth/callback
 * Handle auth callback (email confirmation, OAuth, etc.)
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");
  const next = searchParams.get("next") ?? "/dashboard";

  // Handle error from auth provider
  if (error) {
    console.error("Auth callback error:", error, errorDescription);
    const errorUrl = new URL("/login", origin);
    errorUrl.searchParams.set("error", errorDescription || error);
    return NextResponse.redirect(errorUrl);
  }

  // No code provided
  if (!code) {
    const errorUrl = new URL("/login", origin);
    errorUrl.searchParams.set("error", "Link inválido");
    return NextResponse.redirect(errorUrl);
  }

  // Exchange code for session
  const result = await exchangeCodeForSession(code);

  if (!result.success) {
    const errorUrl = new URL("/login", origin);
    errorUrl.searchParams.set(
      "error",
      result.error || "Erro ao processar autenticação",
    );
    return NextResponse.redirect(errorUrl);
  }

  // Redirect to intended destination
  const redirectUrl = new URL(next, origin);
  return NextResponse.redirect(redirectUrl);
}

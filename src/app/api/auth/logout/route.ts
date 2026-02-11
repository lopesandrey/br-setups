import { NextResponse } from "next/server";
import { logoutUser } from "@/lib/services/auth.service";

/**
 * POST /api/auth/logout
 * Logout current user
 */
export async function POST() {
  try {
    const result = await logoutUser();

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        redirectTo: result.redirectTo,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Logout API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
      },
      { status: 500 },
    );
  }
}

import { NextResponse } from "next/server";
import { loginUser } from "@/lib/services/auth.service";
import { loginSchema } from "@/lib/validators/auth.validator";

/**
 * POST /api/auth/login
 * Login user with email and password
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate input
    const validated = loginSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Dados inválidos",
          details: validated.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    // Login user
    const result = await loginUser({
      email: validated.data.email,
      password: validated.data.password,
    });

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
        },
        { status: 401 },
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
    console.error("Login API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
      },
      { status: 500 },
    );
  }
}

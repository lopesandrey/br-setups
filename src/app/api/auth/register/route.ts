import { NextResponse } from "next/server";
import { registerUser } from "@/lib/services/auth.service";
import { registerApiSchema } from "@/lib/validators/auth.validator";

/**
 * POST /api/auth/register
 * Register a new user
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Validate input (using API schema - no confirmPassword required)
    const validated = registerApiSchema.safeParse(body);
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

    // Register user
    const result = await registerUser({
      email: validated.data.email,
      password: validated.data.password,
      name: validated.data.name,
      country: validated.data.country,
    });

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
        message: result.message,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Register API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
      },
      { status: 500 },
    );
  }
}

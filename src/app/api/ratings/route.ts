import { NextResponse } from "next/server";
import { ratingService } from "@/lib/services/rating.service";
import { ratingSchema } from "@/lib/validators/rating.validator";
import { createServerSupabaseClient } from "@/lib/db/supabase-server";

/**
 * POST /api/ratings
 * Create or update a rating for a setup
 */
export async function POST(request: Request) {
  try {
    // Check authentication
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Você precisa estar logado para avaliar",
        },
        { status: 401 },
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validated = ratingSchema.safeParse(body);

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

    const { setupId, stars, comment } = validated.data;

    // Submit rating
    const { rating, error } = await ratingService.submitRating(
      setupId,
      stars,
      comment,
    );

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error,
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: rating,
        message: "Avaliação salva com sucesso",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error in POST /api/ratings:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
      },
      { status: 500 },
    );
  }
}

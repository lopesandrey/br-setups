import { NextResponse } from "next/server";
import { ratingService } from "@/lib/services/rating.service";
import { createServerSupabaseClient } from "@/lib/db/supabase-server";

interface RouteParams {
  params: Promise<{
    setupId: string;
  }>;
}

/**
 * GET /api/ratings/[setupId]
 * Get rating statistics for a setup
 */
export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { setupId } = await params;

    // Validate setupId is a valid UUID
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(setupId)) {
      return NextResponse.json(
        {
          success: false,
          error: "ID de setup inválido",
        },
        { status: 400 },
      );
    }

    const stats = await ratingService.getSetupRatingStats(setupId);

    return NextResponse.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Error in GET /api/ratings/[setupId]:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
      },
      { status: 500 },
    );
  }
}

/**
 * DELETE /api/ratings/[setupId]
 * Delete user's rating for a setup
 */
export async function DELETE(_request: Request, { params }: RouteParams) {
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
          error: "Você precisa estar logado para remover avaliação",
        },
        { status: 401 },
      );
    }

    const { setupId } = await params;

    // Validate setupId is a valid UUID
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(setupId)) {
      return NextResponse.json(
        {
          success: false,
          error: "ID de setup inválido",
        },
        { status: 400 },
      );
    }

    const { success, error } = await ratingService.deleteRating(setupId);

    if (!success) {
      return NextResponse.json(
        {
          success: false,
          error,
        },
        { status: 400 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Avaliação removida com sucesso",
    });
  } catch (error) {
    console.error("Error in DELETE /api/ratings/[setupId]:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
      },
      { status: 500 },
    );
  }
}

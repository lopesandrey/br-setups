/**
 * Favorites API Route
 * GET /api/favorites - Get user's favorite setups
 * POST /api/favorites - Add a setup to favorites
 * DELETE /api/favorites - Remove a setup from favorites
 */

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/db/supabase-server";
import {
  getUserFavoriteSetups,
  addFavorite,
  removeFavorite,
  isFavorited,
  getUserFavorites,
} from "@/lib/repositories/user.repository";
import { favoriteSchema } from "@/lib/validators/user.validator";

/**
 * GET - Get user's favorite setups
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Não autenticado" },
        { status: 401 },
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const idsOnly = searchParams.get("idsOnly") === "true";

    // If only IDs are requested, return just the setup IDs
    if (idsOnly) {
      const favoriteIds = await getUserFavorites(user.id);
      return NextResponse.json({
        success: true,
        data: favoriteIds,
      });
    }

    // Otherwise return full setup data
    const { setups, total } = await getUserFavoriteSetups(user.id, page, limit);
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: {
        setups,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
      },
    });
  } catch (error) {
    console.error("GET /api/favorites error:", error);
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 },
    );
  }
}

/**
 * POST - Add a setup to favorites
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Não autenticado" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const validation = favoriteSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Dados inválidos",
          details: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { setupId } = validation.data;

    // Check if already favorited
    const alreadyFavorited = await isFavorited(user.id, setupId);
    if (alreadyFavorited) {
      return NextResponse.json({
        success: true,
        data: { isFavorited: true },
        message: "Setup já está nos favoritos",
      });
    }

    const success = await addFavorite(user.id, setupId);

    if (!success) {
      return NextResponse.json(
        { success: false, error: "Erro ao adicionar favorito" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: { isFavorited: true },
        message: "Setup adicionado aos favoritos",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST /api/favorites error:", error);
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 },
    );
  }
}

/**
 * DELETE - Remove a setup from favorites
 */
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Não autenticado" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const validation = favoriteSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Dados inválidos",
          details: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { setupId } = validation.data;

    const success = await removeFavorite(user.id, setupId);

    if (!success) {
      return NextResponse.json(
        { success: false, error: "Erro ao remover favorito" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      data: { isFavorited: false },
      message: "Setup removido dos favoritos",
    });
  } catch (error) {
    console.error("DELETE /api/favorites error:", error);
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 },
    );
  }
}

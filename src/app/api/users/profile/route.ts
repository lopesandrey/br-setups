/**
 * User Profile API Route
 * GET /api/users/profile - Get current user profile with stats
 * PATCH /api/users/profile - Update current user profile
 */

import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/db/supabase-server";
import {
  getUserWithStats,
  updateUser,
} from "@/lib/repositories/user.repository";
import { profileUpdateSchema } from "@/lib/validators/user.validator";

/**
 * GET - Get current user profile with stats
 */
export async function GET() {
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

    const profile = await getUserWithStats(user.id);

    if (!profile) {
      return NextResponse.json(
        { success: false, error: "Perfil não encontrado" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    console.error("GET /api/users/profile error:", error);
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 },
    );
  }
}

/**
 * PATCH - Update current user profile
 */
export async function PATCH(request: NextRequest) {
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
    const validation = profileUpdateSchema.safeParse(body);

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

    const updatedProfile = await updateUser(user.id, validation.data);

    if (!updatedProfile) {
      return NextResponse.json(
        { success: false, error: "Erro ao atualizar perfil" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      data: updatedProfile,
      message: "Perfil atualizado com sucesso",
    });
  } catch (error) {
    console.error("PATCH /api/users/profile error:", error);
    return NextResponse.json(
      { success: false, error: "Erro interno do servidor" },
      { status: 500 },
    );
  }
}

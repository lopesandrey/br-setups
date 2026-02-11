import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/db/supabase-server";
import {
  getSetupById,
  updateSetup,
  deleteSetup,
} from "@/lib/services/setup.service";

/**
 * GET /api/setups/[id]
 * Get a single setup by ID
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const result = await getSetupById(id);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
        },
        { status: result.error === "Setup não encontrado" ? 404 : 500 },
      );
    }

    return NextResponse.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("Get setup error:", error);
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
 * PATCH /api/setups/[id]
 * Update a setup (only metadata, not file)
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    // Get authenticated user
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Não autorizado. Faça login para continuar.",
        },
        { status: 401 },
      );
    }

    // Parse request body
    const body = await request.json();

    // Validate allowed fields
    const allowedFields = [
      "title",
      "description",
      "simulator",
      "car",
      "track",
      "conditions",
    ];
    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (field in body) {
        updateData[field] = body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Nenhum campo para atualizar",
        },
        { status: 400 },
      );
    }

    const result = await updateSetup(id, user.id, updateData);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
        },
        {
          status:
            result.error?.includes("não encontrado") ||
            result.error?.includes("permissão")
              ? 404
              : 500,
        },
      );
    }

    return NextResponse.json({
      success: true,
      data: result.data,
      message: "Setup atualizado com sucesso!",
    });
  } catch (error) {
    console.error("Update setup error:", error);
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
 * DELETE /api/setups/[id]
 * Delete a setup
 */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    // Get authenticated user
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Não autorizado. Faça login para continuar.",
        },
        { status: 401 },
      );
    }

    const result = await deleteSetup(id, user.id);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
        },
        {
          status:
            result.error?.includes("não encontrado") ||
            result.error?.includes("permissão")
              ? 404
              : 500,
        },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Setup excluído com sucesso!",
    });
  } catch (error) {
    console.error("Delete setup error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
      },
      { status: 500 },
    );
  }
}

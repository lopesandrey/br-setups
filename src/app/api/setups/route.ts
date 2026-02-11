import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/db/supabase-server";
import { createSetup, listSetups } from "@/lib/services/setup.service";
import { setupCreateApiSchema } from "@/lib/validators/file.validator";
import { PAGINATION } from "@/constants/api.constants";
import type { SetupInsert } from "@/types";

/**
 * GET /api/setups
 * List setups with optional filters and pagination
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse filters
    const filters = {
      simulator: searchParams.get("simulator") || undefined,
      car: searchParams.get("car") || undefined,
      track: searchParams.get("track") || undefined,
      userId: searchParams.get("userId") || undefined,
      search: searchParams.get("search") || undefined,
      minRating: searchParams.get("minRating")
        ? parseFloat(searchParams.get("minRating")!)
        : undefined,
      conditions: searchParams.get("conditions")
        ? searchParams.get("conditions")!.split(",")
        : undefined,
    };

    // Parse pagination and sorting
    const options = {
      page: parseInt(
        searchParams.get("page") || String(PAGINATION.DEFAULT_PAGE),
      ),
      pageSize: Math.min(
        parseInt(
          searchParams.get("pageSize") || String(PAGINATION.DEFAULT_PAGE_SIZE),
        ),
        PAGINATION.MAX_PAGE_SIZE,
      ),
      sortBy:
        (searchParams.get("sortBy") as
          | "created_at"
          | "downloads"
          | "rating_average"
          | "rating_count") || "created_at",
      sortOrder: (searchParams.get("sortOrder") as "asc" | "desc") || "desc",
    };

    const result = await listSetups(filters, options);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("List setups error:", error);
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
 * POST /api/setups
 * Create a new setup (after file is uploaded to R2)
 */
export async function POST(request: Request) {
  try {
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

    // Parse and validate request body
    const body = await request.json();
    const validated = setupCreateApiSchema.safeParse(body);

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

    // Create setup in database
    const setupData: SetupInsert = {
      userId: user.id,
      title: validated.data.title,
      description: validated.data.description,
      simulator: validated.data.simulator,
      car: validated.data.car,
      track: validated.data.track,
      conditions: validated.data
        .conditions as import("@/types").SetupCondition[],
      fileUrl: validated.data.fileUrl,
      fileName: validated.data.fileName,
      fileSize: validated.data.fileSize,
      fileType: validated.data.fileType,
    };

    const result = await createSetup(setupData);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: result.data,
        message: "Setup criado com sucesso!",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create setup error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Erro interno do servidor",
      },
      { status: 500 },
    );
  }
}

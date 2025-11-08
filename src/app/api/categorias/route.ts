import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { addCorsHeaders, handleOptions } from "@/lib/cors";

// Handler para requisições OPTIONS (preflight CORS)
export async function OPTIONS() {
  return handleOptions();
}

// GET - Listar todas as categorias
export async function GET() {
  try {
    const categorias = await prisma.categoria.findMany({
      orderBy: {
        nome: "asc",
      },
      include: {
        _count: {
          select: {
            produtos: true,
          },
        },
      },
    });

    const response = NextResponse.json({
      success: true,
      categorias,
    });

    return addCorsHeaders(response);
  } catch (error) {
    console.error("Erro ao buscar categorias:", error);
    const errorResponse = NextResponse.json(
      {
        success: false,
        message: "Erro ao buscar categorias",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );

    return addCorsHeaders(errorResponse);
  }
}

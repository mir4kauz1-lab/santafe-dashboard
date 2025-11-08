import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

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

    return NextResponse.json({
      success: true,
      categorias,
    });
  } catch (error) {
    console.error("Erro ao buscar categorias:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao buscar categorias",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

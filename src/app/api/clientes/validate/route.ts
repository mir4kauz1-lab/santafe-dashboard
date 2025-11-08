import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// POST - Validar se email já existe
export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: "Email é obrigatório",
        },
        { status: 400 }
      );
    }

    const cliente = await prisma.cliente.findUnique({
      where: { email },
    });

    return NextResponse.json({
      success: true,
      exists: !!cliente,
      message: cliente ? "Email já cadastrado" : "Email disponível",
    });
  } catch (error) {
    console.error("Erro ao validar email:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao validar email",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

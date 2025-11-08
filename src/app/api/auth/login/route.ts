import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { email, senha } = await request.json();

    // Valida campos obrigatórios
    if (!email || !senha) {
      return NextResponse.json(
        {
          success: false,
          message: "Email e senha são obrigatórios",
        },
        { status: 400 }
      );
    }

    // Busca usuário no banco
    const usuario = await prisma.usuario.findUnique({
      where: {
        email,
      },
    });

    // Verifica se usuário existe
    if (!usuario) {
      return NextResponse.json(
        {
          success: false,
          message: "Usuário não encontrado",
        },
        { status: 404 }
      );
    }

    // Verifica senha (Em produção, use bcrypt.compare!)
    if (usuario.senha !== senha) {
      return NextResponse.json(
        {
          success: false,
          message: "Senha incorreta",
        },
        { status: 401 }
      );
    }

    // Login bem-sucedido
    return NextResponse.json({
      success: true,
      message: "Login realizado com sucesso!",
      user: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        role: usuario.role,
      },
    });
  } catch (error) {
    console.error("Erro ao fazer login:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao fazer login",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

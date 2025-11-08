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

    // Busca cliente no banco
    const cliente = await prisma.cliente.findUnique({
      where: { email },
      select: {
        id: true,
        nome: true,
        email: true,
        senha: true,
        telefone: true,
        endereco: true,
        createdAt: true,
      },
    });

    // Verifica se cliente existe
    if (!cliente) {
      return NextResponse.json(
        {
          success: false,
          message: "Email ou senha incorretos",
        },
        { status: 401 }
      );
    }

    // Verifica se cliente tem senha cadastrada
    if (!cliente.senha) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Cliente sem senha cadastrada. Por favor, faça o cadastro primeiro.",
        },
        { status: 401 }
      );
    }

    // Verifica senha (Em produção, use bcrypt.compare!)
    if (cliente.senha !== senha) {
      return NextResponse.json(
        {
          success: false,
          message: "Email ou senha incorretos",
        },
        { status: 401 }
      );
    }

    // Login bem-sucedido
    return NextResponse.json({
      success: true,
      message: "Login realizado com sucesso!",
      cliente: {
        id: cliente.id,
        nome: cliente.nome,
        email: cliente.email,
        telefone: cliente.telefone,
        endereco: cliente.endereco,
        createdAt: cliente.createdAt,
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

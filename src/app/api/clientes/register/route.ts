import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { addCorsHeaders, handleOptions } from "@/lib/cors";
import bcrypt from "bcryptjs";
import {
  checkRateLimit,
  getRequestIdentifier,
  RATE_LIMITS,
} from "@/lib/rate-limit";

// Handler para requisições OPTIONS (preflight CORS)
export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: Request) {
  try {
    // Verifica rate limit
    const identifier = getRequestIdentifier(request);
    const rateLimit = checkRateLimit(
      `register:${identifier}`,
      RATE_LIMITS.AUTH.maxRequests,
      RATE_LIMITS.AUTH.windowMs
    );

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: RATE_LIMITS.AUTH.message,
        },
        { status: 429 }
      );
    }

    const { nome, email, senha, telefone, endereco } = await request.json();

    // Valida campos obrigatórios
    if (!nome || !email || !senha) {
      return NextResponse.json(
        {
          success: false,
          message: "Nome, email e senha são obrigatórios",
        },
        { status: 400 }
      );
    }

    // Valida formato do email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: "Email inválido",
        },
        { status: 400 }
      );
    }

    // Valida tamanho da senha
    if (senha.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "A senha deve ter no mínimo 6 caracteres",
        },
        { status: 400 }
      );
    }

    // Verifica se o email já existe
    const clienteExistente = await prisma.cliente.findUnique({
      where: { email },
    });

    if (clienteExistente) {
      return NextResponse.json(
        {
          success: false,
          message: "Email já cadastrado",
        },
        { status: 409 }
      );
    }

    // Hash da senha com bcrypt
    const saltRounds = 10;
    const senhaHash = await bcrypt.hash(senha, saltRounds);

    // Cria o cliente
    const novoCliente = await prisma.cliente.create({
      data: {
        nome,
        email,
        senha: senhaHash,
        telefone: telefone || null,
        endereco: endereco || null,
      },
    });

    // Retorna dados do cliente (sem a senha)
    const response = NextResponse.json(
      {
        success: true,
        message: "Cadastro realizado com sucesso!",
        cliente: {
          id: novoCliente.id,
          nome: novoCliente.nome,
          email: novoCliente.email,
          telefone: novoCliente.telefone,
          endereco: novoCliente.endereco,
          createdAt: novoCliente.createdAt,
        },
      },
      { status: 201 }
    );

    return addCorsHeaders(response);
  } catch (error) {
    console.error("Erro ao cadastrar cliente:", error);
    const errorResponse = NextResponse.json(
      {
        success: false,
        message: "Erro ao cadastrar cliente",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );

    return addCorsHeaders(errorResponse);
  }
}

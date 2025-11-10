import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { addCorsHeaders, handleOptions } from "@/lib/cors";
import bcrypt from "bcryptjs";
import { generateAccessToken, generateRefreshToken } from "@/lib/jwt";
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
      `login:${identifier}`,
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

    // Verifica senha com bcrypt
    const senhaValida = await bcrypt.compare(senha, cliente.senha);

    if (!senhaValida) {
      return NextResponse.json(
        {
          success: false,
          message: "Email ou senha incorretos",
        },
        { status: 401 }
      );
    }

    // Login bem-sucedido - gera tokens JWT
    const accessToken = generateAccessToken(
      cliente.id,
      cliente.email,
      cliente.nome
    );
    const refreshToken = generateRefreshToken(
      cliente.id,
      cliente.email,
      cliente.nome
    );

    const response = NextResponse.json({
      success: true,
      message: "Login realizado com sucesso!",
      accessToken,
      refreshToken,
      cliente: {
        id: cliente.id,
        nome: cliente.nome,
        email: cliente.email,
        telefone: cliente.telefone,
        endereco: cliente.endereco,
        createdAt: cliente.createdAt,
      },
    });

    return addCorsHeaders(response);
  } catch (error) {
    console.error("Erro ao fazer login:", error);
    const errorResponse = NextResponse.json(
      {
        success: false,
        message: "Erro ao fazer login",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );

    return addCorsHeaders(errorResponse);
  }
}

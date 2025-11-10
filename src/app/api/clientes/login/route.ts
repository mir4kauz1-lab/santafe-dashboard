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
import { loginClienteSchema, validateData } from "@/lib/validations";
import securityLogger, { SecurityEventType } from "@/lib/security-logger";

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
      // Log de rate limit excedido
      securityLogger.warning(
        SecurityEventType.RATE_LIMIT_EXCEEDED,
        "Rate limit excedido em tentativa de login",
        {
          request,
          details: {
            identifier,
            attemptsRemaining: rateLimit.remaining,
          },
        }
      );

      return NextResponse.json(
        {
          success: false,
          message: RATE_LIMITS.AUTH.message,
        },
        { status: 429 }
      );
    }

    // Valida dados com Zod
    const body = await request.json();
    const { email, senha } = validateData(loginClienteSchema, body);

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
      // Log de tentativa de login falha
      securityLogger.warning(
        SecurityEventType.LOGIN_FAILED,
        "Tentativa de login com email não cadastrado",
        {
          request,
          userEmail: email,
          details: { reason: "email_not_found" },
        }
      );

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
      // Log de senha incorreta
      securityLogger.warning(
        SecurityEventType.LOGIN_FAILED,
        "Tentativa de login com senha incorreta",
        {
          request,
          userId: cliente.id,
          userEmail: cliente.email,
          details: { reason: "invalid_password" },
        }
      );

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

    // Log de login bem-sucedido
    securityLogger.info(
      SecurityEventType.LOGIN_SUCCESS,
      "Login realizado com sucesso",
      {
        request,
        userId: cliente.id,
        userEmail: cliente.email,
        details: { userName: cliente.nome },
      }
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

    // Log de erro do servidor
    securityLogger.error(
      SecurityEventType.SERVER_ERROR,
      "Erro no processo de login",
      {
        request,
        error: error instanceof Error ? error : undefined,
        details: {
          errorMessage:
            error instanceof Error ? error.message : "Erro desconhecido",
        },
      }
    );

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

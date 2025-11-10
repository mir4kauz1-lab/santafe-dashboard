import { NextResponse } from "next/server";
import { addCorsHeaders, handleOptions } from "@/lib/cors";
import { verifyToken, generateAccessToken } from "@/lib/jwt";

// Handler para requisições OPTIONS (preflight CORS)
export async function OPTIONS() {
  return handleOptions();
}

export async function POST(request: Request) {
  try {
    const { refreshToken } = await request.json();

    if (!refreshToken) {
      return NextResponse.json(
        {
          success: false,
          message: "Refresh token é obrigatório",
        },
        { status: 400 }
      );
    }

    // Verifica o refresh token
    const payload = verifyToken(refreshToken);

    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          message: "Refresh token inválido ou expirado",
        },
        { status: 401 }
      );
    }

    // Verifica se é um refresh token
    if (payload.type !== "refresh") {
      return NextResponse.json(
        {
          success: false,
          message: "Token fornecido não é um refresh token",
        },
        { status: 401 }
      );
    }

    // Gera um novo access token
    const newAccessToken = generateAccessToken(
      payload.userId,
      payload.email,
      payload.nome
    );

    const response = NextResponse.json({
      success: true,
      accessToken: newAccessToken,
      message: "Token renovado com sucesso",
    });

    return addCorsHeaders(response);
  } catch (error) {
    console.error("Erro ao renovar token:", error);
    const errorResponse = NextResponse.json(
      {
        success: false,
        message: "Erro ao renovar token",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );

    return addCorsHeaders(errorResponse);
  }
}

import { NextResponse } from "next/server";

/**
 * Configuração de CORS para permitir requisições do app mobile
 */
export function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*", // Permite todas as origens (para desenvolvimento)
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400", // 24 horas
  };
}

/**
 * Adiciona headers CORS a uma resposta
 */
export function addCorsHeaders(response: NextResponse) {
  const headers = corsHeaders();
  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  return response;
}

/**
 * Handler para requisições OPTIONS (preflight)
 */
export function handleOptions() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(),
  });
}

import { NextResponse } from "next/server";

/**
 * Domínios permitidos para CORS
 * Em produção, apenas domínios específicos devem ser permitidos
 */
const ALLOWED_ORIGINS =
  process.env.NODE_ENV === "production"
    ? [
        "https://santafe-dashboard.vercel.app", // Dashboard
        "https://santafe-mobile.app", // App mobile (quando tiver domínio)
        // Adicione outros domínios conforme necessário
      ]
    : [
        "*", // Desenvolvimento: permite tudo
      ];

/**
 * Verifica se a origem é permitida
 */
function isOriginAllowed(origin: string | null): boolean {
  if (!origin) return true; // Requisições sem origin (mesma origem)

  // Se permite tudo (desenvolvimento)
  if (ALLOWED_ORIGINS.includes("*")) return true;

  // Verifica se a origem está na lista permitida
  return ALLOWED_ORIGINS.some((allowed) => {
    // Permite wildcard subdomínios: *.exemplo.com
    if (allowed.startsWith("*.")) {
      const domain = allowed.slice(2);
      return origin.endsWith(domain);
    }
    return origin === allowed;
  });
}

/**
 * Configuração de CORS para permitir requisições do app mobile
 */
export function corsHeaders(origin?: string | null) {
  const allowedOrigin = isOriginAllowed(origin || null)
    ? origin || "*"
    : ALLOWED_ORIGINS[0] || "*";

  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Max-Age": "86400", // 24 horas
  };
}

/**
 * Adiciona headers CORS a uma resposta
 */
export function addCorsHeaders(response: NextResponse, origin?: string | null) {
  const headers = corsHeaders(origin);
  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  return response;
}

/**
 * Handler para requisições OPTIONS (preflight)
 */
export function handleOptions(origin?: string | null) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(origin),
  });
}

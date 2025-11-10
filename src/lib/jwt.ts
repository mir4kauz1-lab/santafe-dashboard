import jwt from "jsonwebtoken";

// Chave secreta para JWT - DEVE estar no .env em produção!
const JWT_SECRET =
  process.env.JWT_SECRET || "santafe-secret-key-change-in-production";
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || "7d") as string; // 7 dias
const JWT_REFRESH_EXPIRES_IN = (process.env.JWT_REFRESH_EXPIRES_IN ||
  "30d") as string; // 30 dias

export interface JWTPayload {
  userId: string;
  email: string;
  nome: string;
  type: "access" | "refresh";
}

/**
 * Gera um token JWT de acesso
 */
export function generateAccessToken(
  userId: string,
  email: string,
  nome: string
): string {
  const payload: JWTPayload = {
    userId,
    email,
    nome,
    type: "access",
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  } as jwt.SignOptions);
}

/**
 * Gera um token JWT de refresh
 */
export function generateRefreshToken(
  userId: string,
  email: string,
  nome: string
): string {
  const payload: JWTPayload = {
    userId,
    email,
    nome,
    type: "refresh",
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRES_IN,
  } as jwt.SignOptions);
}

/**
 * Verifica e decodifica um token JWT
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
    return decoded;
  } catch (error) {
    console.error("Erro ao verificar token:", error);
    return null;
  }
}

/**
 * Extrai o token do header Authorization
 */
export function extractTokenFromHeader(
  authHeader: string | null
): string | null {
  if (!authHeader) return null;

  // Formato esperado: "Bearer <token>"
  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return null;
  }

  return parts[1];
}

/**
 * Middleware para verificar autenticação JWT
 */
export function requireAuth(authHeader: string | null):
  | {
      authenticated: false;
      user: null;
      error: string;
    }
  | {
      authenticated: true;
      user: JWTPayload;
      error: null;
    } {
  const token = extractTokenFromHeader(authHeader);

  if (!token) {
    return {
      authenticated: false,
      user: null,
      error: "Token não fornecido",
    };
  }

  const payload = verifyToken(token);

  if (!payload) {
    return {
      authenticated: false,
      user: null,
      error: "Token inválido ou expirado",
    };
  }

  if (payload.type !== "access") {
    return {
      authenticated: false,
      user: null,
      error: "Tipo de token inválido",
    };
  }

  return {
    authenticated: true,
    user: payload,
    error: null,
  };
}

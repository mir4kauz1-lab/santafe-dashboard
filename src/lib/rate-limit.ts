/**
 * Sistema de rate limiting para Next.js API Routes
 * Proteção contra abuso de APIs e ataques DDoS
 */

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

/**
 * Verifica rate limit e retorna se a requisição deve ser permitida
 */
export function checkRateLimit(
  identifier: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  const record = store[identifier];

  // Se não existe ou expirou, cria novo
  if (!record || now > record.resetTime) {
    store[identifier] = {
      count: 1,
      resetTime: now + windowMs,
    };
    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetTime: now + windowMs,
    };
  }

  // Incrementa contador
  record.count++;

  // Verifica se excedeu o limite
  if (record.count > maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: record.resetTime,
    };
  }

  return {
    allowed: true,
    remaining: maxRequests - record.count,
    resetTime: record.resetTime,
  };
}

/**
 * Extrai identificador da requisição (IP)
 */
export function getRequestIdentifier(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  return forwarded || realIp || "unknown";
}

/**
 * Configurações de rate limit pré-definidas
 */
export const RATE_LIMITS = {
  // Login/Register: 5 tentativas por 15 minutos
  AUTH: {
    maxRequests: 5,
    windowMs: 15 * 60 * 1000,
    message: "Muitas tentativas. Tente novamente em 15 minutos.",
  },

  // Criação de recursos: 10 por minuto
  CREATE: {
    maxRequests: 10,
    windowMs: 60 * 1000,
    message: "Muitas requisições. Aguarde um momento.",
  },

  // APIs gerais: 60 por minuto
  GENERAL: {
    maxRequests: 60,
    windowMs: 60 * 1000,
    message: "Muitas requisições. Tente novamente mais tarde.",
  },

  // Upload: 5 por minuto
  UPLOAD: {
    maxRequests: 5,
    windowMs: 60 * 1000,
    message: "Muitos uploads. Aguarde um momento.",
  },
};

/**
 * Limpa registros antigos periodicamente (garbage collection)
 */
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    Object.keys(store).forEach((key) => {
      if (now > store[key].resetTime) {
        delete store[key];
      }
    });
  }, 60 * 1000); // Limpa a cada 1 minuto
}

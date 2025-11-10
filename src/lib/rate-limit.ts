import rateLimit from "express-rate-limit";
import { NextRequest, NextResponse } from "next/server";

/**
 * Rate limiter para endpoints de autenticação
 * Mais restritivo para prevenir ataques de força bruta
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // Máximo 5 tentativas por 15 minutos
  message: {
    success: false,
    message: "Muitas tentativas de login. Tente novamente em 15 minutos.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Identifica pelo IP
  keyGenerator: (req) => {
    return (
      (req.headers["x-forwarded-for"] as string) ||
      (req.headers["x-real-ip"] as string) ||
      "unknown"
    );
  },
});

/**
 * Rate limiter para criação de recursos (POST)
 * Previne spam e abuso
 */
export const createLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10, // Máximo 10 criações por minuto
  message: {
    success: false,
    message:
      "Muitas requisições. Aguarde um momento antes de tentar novamente.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return (
      (req.headers["x-forwarded-for"] as string) ||
      (req.headers["x-real-ip"] as string) ||
      "unknown"
    );
  },
});

/**
 * Rate limiter geral para APIs
 * Proteção básica contra DDoS
 */
export const generalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 60, // Máximo 60 requisições por minuto
  message: {
    success: false,
    message: "Muitas requisições. Por favor, tente novamente mais tarde.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return (
      (req.headers["x-forwarded-for"] as string) ||
      (req.headers["x-real-ip"] as string) ||
      "unknown"
    );
  },
});

/**
 * Rate limiter para upload de arquivos
 * Mais restritivo devido ao tamanho dos arquivos
 */
export const uploadLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 5, // Máximo 5 uploads por minuto
  message: {
    success: false,
    message:
      "Muitos uploads. Aguarde um momento antes de enviar mais arquivos.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return (
      (req.headers["x-forwarded-for"] as string) ||
      (req.headers["x-real-ip"] as string) ||
      "unknown"
    );
  },
});

/**
 * Middleware helper para Next.js API Routes
 * Converte o rate limiter do Express para Next.js
 */
export function applyRateLimit(limiter: ReturnType<typeof rateLimit>) {
  return (req: NextRequest | Request, res: NextResponse | Response) =>
    new Promise((resolve, reject) => {
      limiter(req as never, res as never, (result: Error | undefined) => {
        if (result instanceof Error) {
          return reject(result);
        }
        return resolve(result);
      });
    });
}

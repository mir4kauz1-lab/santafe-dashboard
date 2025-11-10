/**
 * Sistema de Logs de Segurança
 * Registra eventos importantes de segurança do sistema
 */

import { NextRequest } from "next/server";

export enum SecurityEventType {
  // Autenticação
  LOGIN_SUCCESS = "LOGIN_SUCCESS",
  LOGIN_FAILED = "LOGIN_FAILED",
  LOGOUT = "LOGOUT",
  REGISTER_SUCCESS = "REGISTER_SUCCESS",
  REGISTER_FAILED = "REGISTER_FAILED",

  // Tokens
  TOKEN_REFRESH = "TOKEN_REFRESH",
  TOKEN_INVALID = "TOKEN_INVALID",
  TOKEN_EXPIRED = "TOKEN_EXPIRED",

  // Autorização
  UNAUTHORIZED_ACCESS = "UNAUTHORIZED_ACCESS",
  FORBIDDEN_ACCESS = "FORBIDDEN_ACCESS",

  // Rate Limiting
  RATE_LIMIT_EXCEEDED = "RATE_LIMIT_EXCEEDED",

  // Dados
  VALIDATION_ERROR = "VALIDATION_ERROR",
  SUSPICIOUS_INPUT = "SUSPICIOUS_INPUT",
  SQL_INJECTION_ATTEMPT = "SQL_INJECTION_ATTEMPT",

  // Sistema
  SERVER_ERROR = "SERVER_ERROR",
  DATABASE_ERROR = "DATABASE_ERROR",
}

export enum SecurityLevel {
  INFO = "INFO",
  WARNING = "WARNING",
  ERROR = "ERROR",
  CRITICAL = "CRITICAL",
}

interface SecurityLogEntry {
  timestamp: string;
  level: SecurityLevel;
  eventType: SecurityEventType;
  userId?: string;
  userEmail?: string;
  ip: string;
  userAgent?: string;
  method: string;
  endpoint: string;
  message: string;
  details?: Record<string, unknown>;
  stackTrace?: string;
}

/**
 * Extrai IP da requisição
 */
function getClientIp(request: NextRequest | Request): string {
  // NextRequest tem propriedade ip
  if ("ip" in request && typeof request.ip === "string") {
    return request.ip;
  }

  // Tenta headers comuns de proxy
  const headers = request.headers;
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  const realIp = headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }

  return "unknown";
}

/**
 * Extrai User Agent da requisição
 */
function getUserAgent(request: NextRequest | Request): string {
  return request.headers.get("user-agent") || "unknown";
}

/**
 * Formata log para console
 */
function formatLogForConsole(log: SecurityLogEntry): string {
  const emoji = {
    [SecurityLevel.INFO]: "ℹ️",
    [SecurityLevel.WARNING]: "⚠️",
    [SecurityLevel.ERROR]: "❌",
    [SecurityLevel.CRITICAL]: "🚨",
  };

  const parts = [
    emoji[log.level],
    `[${log.level}]`,
    `[${log.eventType}]`,
    log.userId ? `User: ${log.userId}` : null,
    log.userEmail ? `Email: ${log.userEmail}` : null,
    `IP: ${log.ip}`,
    `${log.method} ${log.endpoint}`,
    log.message,
  ].filter(Boolean);

  return parts.join(" | ");
}

/**
 * Classe principal do Logger de Segurança
 */
class SecurityLogger {
  private logs: SecurityLogEntry[] = [];
  private maxLogsInMemory = 1000;
  private isProduction = process.env.NODE_ENV === "production";

  /**
   * Cria uma entrada de log
   */
  private createLogEntry(
    level: SecurityLevel,
    eventType: SecurityEventType,
    message: string,
    context: {
      request: NextRequest | Request;
      userId?: string;
      userEmail?: string;
      details?: Record<string, unknown>;
      error?: Error;
    }
  ): SecurityLogEntry {
    const { request, userId, userEmail, details, error } = context;

    const url = new URL(request.url);
    const log: SecurityLogEntry = {
      timestamp: new Date().toISOString(),
      level,
      eventType,
      userId,
      userEmail,
      ip: getClientIp(request),
      userAgent: getUserAgent(request),
      method: request.method,
      endpoint: url.pathname,
      message,
      details,
      stackTrace: error?.stack,
    };

    return log;
  }

  /**
   * Armazena log em memória
   */
  private storeLog(log: SecurityLogEntry): void {
    this.logs.push(log);

    // Remove logs antigos se exceder o limite
    if (this.logs.length > this.maxLogsInMemory) {
      this.logs.shift();
    }
  }

  /**
   * Imprime log no console
   */
  private printLog(log: SecurityLogEntry): void {
    const formatted = formatLogForConsole(log);

    switch (log.level) {
      case SecurityLevel.INFO:
        console.log(formatted);
        break;
      case SecurityLevel.WARNING:
        console.warn(formatted);
        break;
      case SecurityLevel.ERROR:
      case SecurityLevel.CRITICAL:
        console.error(formatted);
        if (log.details) {
          console.error("Details:", JSON.stringify(log.details, null, 2));
        }
        if (log.stackTrace && !this.isProduction) {
          console.error("Stack:", log.stackTrace);
        }
        break;
    }
  }

  /**
   * Registra um evento de segurança
   */
  log(
    level: SecurityLevel,
    eventType: SecurityEventType,
    message: string,
    context: {
      request: NextRequest | Request;
      userId?: string;
      userEmail?: string;
      details?: Record<string, unknown>;
      error?: Error;
    }
  ): void {
    const log = this.createLogEntry(level, eventType, message, context);

    // Armazena em memória
    this.storeLog(log);

    // Imprime no console
    this.printLog(log);

    // Em produção, poderia enviar para serviço externo
    // Ex: Sentry, Datadog, CloudWatch, etc.
    if (this.isProduction && log.level === SecurityLevel.CRITICAL) {
      // TODO: Integrar com serviço de monitoramento
      // await sendToMonitoringService(log);
    }
  }

  /**
   * Atalhos para níveis de log
   */
  info(
    eventType: SecurityEventType,
    message: string,
    context: {
      request: NextRequest | Request;
      userId?: string;
      userEmail?: string;
      details?: Record<string, unknown>;
    }
  ): void {
    this.log(SecurityLevel.INFO, eventType, message, context);
  }

  warning(
    eventType: SecurityEventType,
    message: string,
    context: {
      request: NextRequest | Request;
      userId?: string;
      userEmail?: string;
      details?: Record<string, unknown>;
    }
  ): void {
    this.log(SecurityLevel.WARNING, eventType, message, context);
  }

  error(
    eventType: SecurityEventType,
    message: string,
    context: {
      request: NextRequest | Request;
      userId?: string;
      userEmail?: string;
      details?: Record<string, unknown>;
      error?: Error;
    }
  ): void {
    this.log(SecurityLevel.ERROR, eventType, message, context);
  }

  critical(
    eventType: SecurityEventType,
    message: string,
    context: {
      request: NextRequest | Request;
      userId?: string;
      userEmail?: string;
      details?: Record<string, unknown>;
      error?: Error;
    }
  ): void {
    this.log(SecurityLevel.CRITICAL, eventType, message, context);
  }

  /**
   * Retorna logs recentes
   */
  getRecentLogs(limit = 100): SecurityLogEntry[] {
    return this.logs.slice(-limit);
  }

  /**
   * Retorna logs por nível
   */
  getLogsByLevel(level: SecurityLevel, limit = 100): SecurityLogEntry[] {
    return this.logs.filter((log) => log.level === level).slice(-limit);
  }

  /**
   * Retorna logs por tipo de evento
   */
  getLogsByEventType(
    eventType: SecurityEventType,
    limit = 100
  ): SecurityLogEntry[] {
    return this.logs.filter((log) => log.eventType === eventType).slice(-limit);
  }

  /**
   * Retorna logs de um usuário
   */
  getLogsByUser(userId: string, limit = 100): SecurityLogEntry[] {
    return this.logs.filter((log) => log.userId === userId).slice(-limit);
  }

  /**
   * Retorna logs de um IP
   */
  getLogsByIp(ip: string, limit = 100): SecurityLogEntry[] {
    return this.logs.filter((log) => log.ip === ip).slice(-limit);
  }

  /**
   * Limpa logs (uso interno)
   */
  clearLogs(): void {
    this.logs = [];
  }

  /**
   * Exporta logs (para backup/análise)
   */
  exportLogs(): SecurityLogEntry[] {
    return [...this.logs];
  }
}

// Instância singleton
const securityLogger = new SecurityLogger();

export default securityLogger;

// Exports nomeados para facilitar uso
export { securityLogger };
export type { SecurityLogEntry };

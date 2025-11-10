/**
 * Sistema de Auditoria
 * Registra todas as operações CRUD importantes no banco de dados
 */

import prisma from "./prisma";
import { AuditAction } from "@prisma/client";
import { NextRequest } from "next/server";

interface AuditContext {
  request: NextRequest | Request;
  userId?: string;
  userEmail?: string;
  userType?: "admin" | "cliente" | "system";
}

interface AuditEntry {
  action: AuditAction;
  entityType: string;
  entityId?: string;
  changes?: Record<string, unknown>;
  success?: boolean;
  errorMessage?: string;
}

/**
 * Extrai IP da requisição
 */
function getClientIp(request: NextRequest | Request): string {
  if ("ip" in request && typeof request.ip === "string") {
    return request.ip;
  }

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
 * Extrai informações da URL
 */
function getUrlInfo(request: NextRequest | Request): {
  endpoint: string;
  method: string;
} {
  try {
    const url = new URL(request.url);
    return {
      endpoint: url.pathname,
      method: request.method,
    };
  } catch {
    return {
      endpoint: "unknown",
      method: request.method || "unknown",
    };
  }
}

/**
 * Classe do Sistema de Auditoria
 */
class AuditService {
  /**
   * Registra uma ação de auditoria
   */
  async log(context: AuditContext, entry: AuditEntry): Promise<void> {
    try {
      const { request, userId, userEmail, userType } = context;
      const {
        action,
        entityType,
        entityId,
        changes,
        success = true,
        errorMessage,
      } = entry;

      const urlInfo = getUrlInfo(request);

      // Sanitiza changes para garantir que é serializável
      let sanitizedChanges: object | undefined;
      if (changes) {
        try {
          // Tenta serializar e desserializar para garantir que é JSON válido
          sanitizedChanges = JSON.parse(JSON.stringify(changes));
        } catch {
          // Se falhar, usa versão simplificada
          sanitizedChanges = { error: "Unable to serialize changes" };
        }
      }

      await prisma.auditLog.create({
        data: {
          userId,
          userEmail,
          userType,
          action,
          entityType,
          entityId,
          changes: sanitizedChanges,
          ip: getClientIp(request),
          userAgent: getUserAgent(request),
          endpoint: urlInfo.endpoint,
          method: urlInfo.method,
          success,
          errorMessage,
        },
      });
    } catch (error) {
      // Não queremos que erros de auditoria quebrem a aplicação
      console.error("❌ Erro ao registrar auditoria:", error);
      console.error("Context:", {
        userId: context.userId,
        userEmail: context.userEmail,
        action: entry.action,
        entityType: entry.entityType,
      });
    }
  }

  /**
   * Registra criação de entidade
   */
  async logCreate(
    context: AuditContext,
    entityType: string,
    entityId: string,
    data: Record<string, unknown>
  ): Promise<void> {
    await this.log(context, {
      action: AuditAction.CREATE,
      entityType,
      entityId,
      changes: { after: data },
    });
  }

  /**
   * Registra atualização de entidade
   */
  async logUpdate(
    context: AuditContext,
    entityType: string,
    entityId: string,
    before: Record<string, unknown>,
    after: Record<string, unknown>
  ): Promise<void> {
    // Detecta quais campos mudaram
    const changes: Record<string, { before: unknown; after: unknown }> = {};

    for (const key of Object.keys(after)) {
      if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
        changes[key] = {
          before: before[key],
          after: after[key],
        };
      }
    }

    await this.log(context, {
      action: AuditAction.UPDATE,
      entityType,
      entityId,
      changes,
    });
  }

  /**
   * Registra exclusão de entidade
   */
  async logDelete(
    context: AuditContext,
    entityType: string,
    entityId: string,
    data?: Record<string, unknown>
  ): Promise<void> {
    await this.log(context, {
      action: AuditAction.DELETE,
      entityType,
      entityId,
      changes: data ? { before: data } : undefined,
    });
  }

  /**
   * Registra leitura de entidade (para dados sensíveis)
   */
  async logRead(
    context: AuditContext,
    entityType: string,
    entityId?: string
  ): Promise<void> {
    await this.log(context, {
      action: AuditAction.READ,
      entityType,
      entityId,
    });
  }

  /**
   * Registra login
   */
  async logLogin(
    context: AuditContext,
    success: boolean,
    errorMessage?: string
  ): Promise<void> {
    await this.log(context, {
      action: AuditAction.LOGIN,
      entityType: "auth",
      success,
      errorMessage,
    });
  }

  /**
   * Registra logout
   */
  async logLogout(context: AuditContext): Promise<void> {
    await this.log(context, {
      action: AuditAction.LOGOUT,
      entityType: "auth",
    });
  }

  /**
   * Registra cadastro
   */
  async logRegister(
    context: AuditContext,
    entityId: string,
    success: boolean,
    errorMessage?: string
  ): Promise<void> {
    await this.log(context, {
      action: AuditAction.REGISTER,
      entityType: context.userType || "cliente",
      entityId,
      success,
      errorMessage,
    });
  }

  /**
   * Registra mudança de senha
   */
  async logPasswordChange(
    context: AuditContext,
    entityId: string,
    success: boolean
  ): Promise<void> {
    await this.log(context, {
      action: AuditAction.PASSWORD_CHANGE,
      entityType: context.userType || "cliente",
      entityId,
      success,
    });
  }

  /**
   * Registra mudança de status (pedido, produto, etc)
   */
  async logStatusChange(
    context: AuditContext,
    entityType: string,
    entityId: string,
    oldStatus: string,
    newStatus: string
  ): Promise<void> {
    await this.log(context, {
      action: AuditAction.STATUS_CHANGE,
      entityType,
      entityId,
      changes: {
        status: {
          before: oldStatus,
          after: newStatus,
        },
      },
    });
  }

  /**
   * Busca logs de auditoria por usuário
   */
  async getLogsByUser(userId: string, limit = 100) {
    return await prisma.auditLog.findMany({
      where: { userId },
      orderBy: { timestamp: "desc" },
      take: limit,
    });
  }

  /**
   * Busca logs de auditoria por entidade
   */
  async getLogsByEntity(entityType: string, entityId: string, limit = 100) {
    return await prisma.auditLog.findMany({
      where: {
        entityType,
        entityId,
      },
      orderBy: { timestamp: "desc" },
      take: limit,
    });
  }

  /**
   * Busca logs de auditoria por ação
   */
  async getLogsByAction(action: AuditAction, limit = 100) {
    return await prisma.auditLog.findMany({
      where: { action },
      orderBy: { timestamp: "desc" },
      take: limit,
    });
  }

  /**
   * Busca logs de auditoria por período
   */
  async getLogsByPeriod(startDate: Date, endDate: Date, limit = 1000) {
    return await prisma.auditLog.findMany({
      where: {
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { timestamp: "desc" },
      take: limit,
    });
  }

  /**
   * Busca logs recentes
   */
  async getRecentLogs(limit = 100) {
    return await prisma.auditLog.findMany({
      orderBy: { timestamp: "desc" },
      take: limit,
    });
  }
}

// Instância singleton
const auditService = new AuditService();

export default auditService;
export { auditService, AuditAction };
export type { AuditContext, AuditEntry };

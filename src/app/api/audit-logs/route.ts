import { NextResponse } from "next/server";
import auditService from "@/lib/audit-service";
import { AuditAction } from "@prisma/client";
import { requireAuth } from "@/lib/jwt";

/**
 * GET /api/audit-logs
 * Retorna logs de auditoria (requer autenticação de admin)
 */
export async function GET(request: Request) {
  try {
    // Verifica autenticação (descomente quando tiver autenticação de admin)
    // const authResult = await requireAuth(request);
    // if (!authResult.success || !authResult.userId) {
    //   return NextResponse.json(
    //     { success: false, message: "Não autorizado" },
    //     { status: 401 }
    //   );
    // }

    const { searchParams } = new URL(request.url);

    // Parâmetros de filtro
    const userId = searchParams.get("userId");
    const entityType = searchParams.get("entityType");
    const entityId = searchParams.get("entityId");
    const action = searchParams.get("action") as AuditAction | null;
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const limit = parseInt(searchParams.get("limit") || "100", 10);

    let logs;

    // Busca por diferentes critérios
    if (userId) {
      logs = await auditService.getLogsByUser(userId, limit);
    } else if (entityType && entityId) {
      logs = await auditService.getLogsByEntity(entityType, entityId, limit);
    } else if (action) {
      logs = await auditService.getLogsByAction(action, limit);
    } else if (startDate && endDate) {
      logs = await auditService.getLogsByPeriod(
        new Date(startDate),
        new Date(endDate),
        limit
      );
    } else {
      logs = await auditService.getRecentLogs(limit);
    }

    return NextResponse.json({
      success: true,
      logs,
      count: logs.length,
    });
  } catch (error) {
    console.error("Erro ao buscar logs de auditoria:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao buscar logs de auditoria",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

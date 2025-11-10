/**
 * Biblioteca de sanitização e validação de dados
 * Proteção adicional contra SQL injection e ataques de injeção
 */

import { z } from "zod";

/**
 * Valida se uma string é um UUID válido
 */
export function isValidUUID(value: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(value);
}

/**
 * Valida e sanitiza um UUID
 * Retorna null se inválido
 */
export function sanitizeUUID(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return isValidUUID(trimmed) ? trimmed : null;
}

/**
 * Valida múltiplos UUIDs
 */
export function sanitizeUUIDs(values: unknown[]): string[] {
  if (!Array.isArray(values)) return [];
  return values
    .map((v) => sanitizeUUID(v))
    .filter((v): v is string => v !== null);
}

/**
 * Remove caracteres perigosos de strings
 * Permite apenas letras, números, espaços e alguns caracteres seguros
 */
export function sanitizeString(
  value: string,
  options: {
    allowSpaces?: boolean;
    allowSpecialChars?: boolean;
    maxLength?: number;
  } = {}
): string {
  const { allowSpaces = true, allowSpecialChars = false, maxLength } = options;

  let sanitized = value.trim();

  // Remove caracteres perigosos para SQL
  const dangerousChars = /[;'"\\<>]/g;
  sanitized = sanitized.replace(dangerousChars, "");

  // Se não permite caracteres especiais, remove tudo exceto alfanuméricos
  if (!allowSpecialChars) {
    sanitized = sanitized.replace(/[^a-zA-Z0-9\s\u00C0-\u00FF-]/g, "");
  }

  // Remove espaços se não permitido
  if (!allowSpaces) {
    sanitized = sanitized.replace(/\s/g, "");
  }

  // Limita comprimento
  if (maxLength && sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength);
  }

  return sanitized;
}

/**
 * Sanitiza input de email
 */
export function sanitizeEmail(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replace(/[;'"\\<>]/g, "");
}

/**
 * Sanitiza número de telefone
 */
export function sanitizePhone(phone: string): string {
  // Remove tudo exceto números, +, - e ()
  return phone.replace(/[^0-9+\-()]/g, "");
}

/**
 * Valida e sanitiza parâmetros de paginação
 */
export function sanitizePagination(params: {
  page?: unknown;
  limit?: unknown;
  maxLimit?: number;
}): { page: number; limit: number } {
  const { page = 1, limit = 10, maxLimit = 100 } = params;

  let safePage = 1;
  let safeLimit = 10;

  // Valida page
  if (typeof page === "number" && page > 0) {
    safePage = Math.floor(page);
  } else if (typeof page === "string") {
    const parsed = parseInt(page, 10);
    if (!isNaN(parsed) && parsed > 0) {
      safePage = parsed;
    }
  }

  // Valida limit
  if (typeof limit === "number" && limit > 0) {
    safeLimit = Math.min(Math.floor(limit), maxLimit);
  } else if (typeof limit === "string") {
    const parsed = parseInt(limit, 10);
    if (!isNaN(parsed) && parsed > 0) {
      safeLimit = Math.min(parsed, maxLimit);
    }
  }

  return { page: safePage, limit: safeLimit };
}

/**
 * Sanitiza parâmetros de ordenação
 * Previne SQL injection em ORDER BY clauses
 */
export function sanitizeOrderBy(
  orderBy: unknown,
  allowedFields: string[]
): string | null {
  if (typeof orderBy !== "string") return null;

  const sanitized = orderBy.trim().toLowerCase();

  // Remove caracteres perigosos
  if (/[;'"\\<>]/.test(sanitized)) return null;

  // Verifica se é um campo permitido
  if (!allowedFields.includes(sanitized)) return null;

  return sanitized;
}

/**
 * Sanitiza direção de ordenação (ASC/DESC)
 */
export function sanitizeOrderDirection(
  direction: unknown
): "asc" | "desc" | null {
  if (typeof direction !== "string") return null;

  const sanitized = direction.trim().toLowerCase();

  if (sanitized === "asc" || sanitized === "desc") {
    return sanitized;
  }

  return null;
}

/**
 * Sanitiza parâmetros de busca/filtro
 * Remove caracteres SQL perigosos
 */
export function sanitizeSearchTerm(term: string, maxLength = 100): string {
  let sanitized = term.trim();

  // Remove caracteres SQL perigosos
  sanitized = sanitized.replace(/[;'"\\]/g, "");

  // Remove operadores SQL
  sanitized = sanitized.replace(
    /\b(OR|AND|SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b/gi,
    ""
  );

  // Limita comprimento
  if (sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength);
  }

  return sanitized;
}

/**
 * Valida array de IDs
 * Garante que todos os IDs são UUIDs válidos
 */
export function validateIdArray(ids: unknown): string[] | null {
  if (!Array.isArray(ids)) return null;

  const validIds = sanitizeUUIDs(ids);

  // Se algum ID for inválido, rejeita toda a array
  if (validIds.length !== ids.length) return null;

  return validIds;
}

/**
 * Sanitiza objeto de filtros genérico
 * Remove propriedades perigosas e valida valores
 */
export function sanitizeFilters<T extends Record<string, unknown>>(
  filters: T,
  allowedKeys: (keyof T)[]
): Partial<T> {
  const sanitized: Partial<T> = {};

  for (const key of allowedKeys) {
    if (key in filters) {
      const value = filters[key];

      // Ignora valores undefined/null
      if (value === undefined || value === null) continue;

      // Sanitiza strings
      if (typeof value === "string") {
        sanitized[key] = sanitizeString(value, {
          allowSpecialChars: true,
          maxLength: 255,
        }) as T[keyof T];
      }
      // Mantém números e booleanos
      else if (typeof value === "number" || typeof value === "boolean") {
        sanitized[key] = value;
      }
      // Valida UUIDs
      else if (typeof value === "string" && key.toString().endsWith("Id")) {
        const uuid = sanitizeUUID(value);
        if (uuid) {
          sanitized[key] = uuid as T[keyof T];
        }
      }
    }
  }

  return sanitized;
}

/**
 * Schema Zod para validação de UUID
 */
export const uuidSchema = z.string().uuid("ID inválido");

/**
 * Schema Zod para validação de email
 */
export const emailSchema = z
  .string()
  .email("Email inválido")
  .max(255, "Email muito longo")
  .transform(sanitizeEmail);

/**
 * Schema Zod para validação de telefone
 */
export const phoneSchema = z
  .string()
  .min(8, "Telefone inválido")
  .max(20, "Telefone inválido")
  .transform(sanitizePhone);

/**
 * Schema para paginação
 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

/**
 * Schema para ordenação
 */
export const orderSchema = z.object({
  orderBy: z.string().optional(),
  direction: z.enum(["asc", "desc"]).optional(),
});

/**
 * Helper para validar parâmetros de query string
 */
export function validateQueryParams<T>(
  params: unknown,
  schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; error: string } {
  try {
    const validated = schema.parse(params);
    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.issues.map((e: z.ZodIssue) => e.message).join(", "),
      };
    }
    return { success: false, error: "Parâmetros inválidos" };
  }
}

/**
 * Previne NoSQL injection para queries de objetos
 */
export function sanitizeObjectQuery(obj: unknown): Record<string, unknown> {
  if (typeof obj !== "object" || obj === null) {
    return {};
  }

  const sanitized: Record<string, unknown> = {};
  const safeObj = obj as Record<string, unknown>;

  for (const [key, value] of Object.entries(safeObj)) {
    // Remove operadores MongoDB/NoSQL perigosos
    if (key.startsWith("$")) continue;

    // Sanitiza recursivamente
    if (typeof value === "object" && value !== null) {
      sanitized[key] = sanitizeObjectQuery(value);
    } else if (typeof value === "string") {
      sanitized[key] = sanitizeString(value, { allowSpecialChars: true });
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

const sanitizationHelpers = {
  isValidUUID,
  sanitizeUUID,
  sanitizeUUIDs,
  sanitizeString,
  sanitizeEmail,
  sanitizePhone,
  sanitizePagination,
  sanitizeOrderBy,
  sanitizeOrderDirection,
  sanitizeSearchTerm,
  validateIdArray,
  sanitizeFilters,
  sanitizeObjectQuery,
  validateQueryParams,
  // Schemas
  uuidSchema,
  emailSchema,
  phoneSchema,
  paginationSchema,
  orderSchema,
};

export default sanitizationHelpers;

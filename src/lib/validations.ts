import { z } from "zod";

/**
 * Schema de validação para cadastro de cliente
 */
export const registerClienteSchema = z.object({
  nome: z
    .string({ message: "Nome é obrigatório" })
    .min(3, "Nome deve ter no mínimo 3 caracteres")
    .max(100, "Nome deve ter no máximo 100 caracteres")
    .trim(),

  email: z
    .string({ message: "Email é obrigatório" })
    .email("Email inválido")
    .toLowerCase()
    .trim(),

  senha: z
    .string({ message: "Senha é obrigatória" })
    .min(6, "Senha deve ter no mínimo 6 caracteres")
    .max(100, "Senha deve ter no máximo 100 caracteres"),

  telefone: z
    .string()
    .regex(/^[\d\s()+-]+$/, "Telefone inválido")
    .min(10, "Telefone deve ter no mínimo 10 dígitos")
    .max(20, "Telefone deve ter no máximo 20 caracteres")
    .optional()
    .nullable(),

  endereco: z
    .string()
    .min(10, "Endereço deve ter no mínimo 10 caracteres")
    .max(500, "Endereço deve ter no máximo 500 caracteres")
    .optional()
    .nullable(),
});

/**
 * Schema de validação para login
 */
export const loginClienteSchema = z.object({
  email: z
    .string({ message: "Email é obrigatório" })
    .email("Email inválido")
    .toLowerCase()
    .trim(),

  senha: z
    .string({ message: "Senha é obrigatória" })
    .min(1, "Senha não pode ser vazia"),
});

/**
 * Schema de validação para atualização de perfil
 */
export const updateProfileSchema = z.object({
  nome: z
    .string()
    .min(3, "Nome deve ter no mínimo 3 caracteres")
    .max(100, "Nome deve ter no máximo 100 caracteres")
    .trim()
    .optional(),

  telefone: z
    .string()
    .regex(/^[\d\s()+-]+$/, "Telefone inválido")
    .min(10, "Telefone deve ter no mínimo 10 dígitos")
    .max(20, "Telefone deve ter no máximo 20 caracteres")
    .optional()
    .nullable(),

  endereco: z
    .string()
    .min(10, "Endereço deve ter no mínimo 10 caracteres")
    .max(500, "Endereço deve ter no máximo 500 caracteres")
    .optional()
    .nullable(),

  senhaAtual: z.string().optional(),

  novaSenha: z
    .string()
    .min(6, "Nova senha deve ter no mínimo 6 caracteres")
    .max(100, "Nova senha deve ter no máximo 100 caracteres")
    .optional(),
});

/**
 * Schema de validação para criação de produto
 */
export const createProdutoSchema = z.object({
  nome: z
    .string({ message: "Nome é obrigatório" })
    .min(3, "Nome deve ter no mínimo 3 caracteres")
    .max(200, "Nome deve ter no máximo 200 caracteres")
    .trim(),

  descricao: z
    .string()
    .max(1000, "Descrição deve ter no máximo 1000 caracteres")
    .optional()
    .nullable(),

  preco: z
    .number({ message: "Preço é obrigatório" })
    .positive("Preço deve ser maior que zero")
    .multipleOf(0.01, "Preço deve ter no máximo 2 casas decimais"),

  estoque: z
    .number({ message: "Estoque é obrigatório" })
    .int("Estoque deve ser um número inteiro")
    .nonnegative("Estoque não pode ser negativo"),

  categoriaId: z
    .string({ message: "Categoria é obrigatória" })
    .cuid("Categoria inválida"),

  imagem: z.string().optional().nullable(),

  ativo: z.boolean().optional().default(true),
});

/**
 * Schema de validação para item de pedido
 */
export const itemPedidoSchema = z.object({
  produtoId: z
    .string({ message: "Produto é obrigatório" })
    .cuid("Produto inválido"),

  quantidade: z
    .number({ message: "Quantidade é obrigatória" })
    .int("Quantidade deve ser um número inteiro")
    .positive("Quantidade deve ser maior que zero"),
});

/**
 * Schema de validação para criação de pedido
 */
export const createPedidoSchema = z.object({
  clienteId: z
    .string({ message: "Cliente é obrigatório" })
    .cuid("Cliente inválido"),

  itens: z
    .array(itemPedidoSchema, { message: "Itens são obrigatórios" })
    .min(1, "Pedido deve ter pelo menos 1 item"),

  observacao: z
    .string()
    .max(500, "Observação deve ter no máximo 500 caracteres")
    .optional()
    .nullable(),
});

/**
 * Schema de validação para criação de categoria
 */
export const createCategoriaSchema = z.object({
  nome: z
    .string({ message: "Nome é obrigatório" })
    .min(3, "Nome deve ter no mínimo 3 caracteres")
    .max(100, "Nome deve ter no máximo 100 caracteres")
    .trim(),

  descricao: z
    .string()
    .max(500, "Descrição deve ter no máximo 500 caracteres")
    .optional()
    .nullable(),
});

/**
 * Schema de validação para refresh token
 */
export const refreshTokenSchema = z.object({
  refreshToken: z
    .string({ message: "Refresh token é obrigatório" })
    .min(1, "Refresh token não pode ser vazio"),
});

/**
 * Helper para validar dados com schema Zod
 * Retorna dados validados ou lança erro com mensagens formatadas
 */
export function validateData<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const messages = error.issues.map((err) => err.message).join(", ");
      throw new Error(messages);
    }
    throw error;
  }
}

/**
 * Helper para validar dados e retornar resultado seguro
 * Não lança erro, retorna objeto com sucesso/erro
 */
export function safeValidate<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; errors: string[] } {
  const result = schema.safeParse(data);

  if (result.success) {
    return { success: true, data: result.data };
  }

  return {
    success: false,
    errors: result.error.issues.map((err) => err.message),
  };
}

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { corsHeaders, handleOptions } from "@/lib/cors";
import {
  checkRateLimit,
  getRequestIdentifier,
  RATE_LIMITS,
} from "@/lib/rate-limit";
import { createPedidoSchema, validateData } from "@/lib/validations";
import auditService from "@/lib/audit-service";

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return handleOptions();
}

export async function GET(request: Request) {
  try {
    // Pegar parâmetros da query string
    const { searchParams } = new URL(request.url);
    const clienteId = searchParams.get("clienteId");

    // Montar filtros
    interface WhereFilter {
      clienteId?: string;
    }

    const where: WhereFilter = {};
    if (clienteId) {
      where.clienteId = clienteId;
    }

    const pedidos = await prisma.pedido.findMany({
      where,
      include: {
        cliente: true,
        itens: {
          include: {
            produto: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Formata dados para o frontend
    const pedidosFormatados = pedidos.map((pedido) => {
      const produtoNome = pedido.itens[0]?.produto.nome || "Produto";
      const produtoImagem = pedido.itens[0]?.produto.imagem || "📦";

      let statusTexto = "";
      let statusColor = "";

      switch (pedido.status) {
        case "ENTREGUE":
          statusTexto = "Entregue";
          statusColor = "bg-green-100 text-green-700";
          break;
        case "EM_ANDAMENTO":
          statusTexto = "Em andamento";
          statusColor = "bg-purple-100 text-purple-700";
          break;
        case "CANCELADO":
          statusTexto = "Cancelado";
          statusColor = "bg-red-100 text-red-700";
          break;
        default:
          statusTexto = "Pendente";
          statusColor = "bg-yellow-100 text-yellow-700";
      }

      return {
        id: pedido.id.substring(0, 8),
        idCompleto: pedido.id,
        produto: produtoNome,
        imagem: produtoImagem,
        status: statusTexto,
        statusColor,
        cliente: pedido.cliente.nome,
        total: pedido.total.toNumber(),
        createdAt: pedido.createdAt,
      };
    });

    // Calcula estatísticas
    const totalVendas = pedidos.reduce((acc, p) => acc + p.total.toNumber(), 0);
    const pedidosEntregues = pedidos.filter(
      (p) => p.status === "ENTREGUE"
    ).length;

    return NextResponse.json(
      {
        success: true,
        pedidos: pedidosFormatados,
        stats: {
          total: totalVendas,
          entregues: pedidosEntregues,
          totalPedidos: pedidos.length,
        },
      },
      { headers: corsHeaders() }
    );
  } catch (error) {
    console.error("Erro ao buscar pedidos:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao buscar pedidos",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500, headers: corsHeaders() }
    );
  }
}

export async function POST(request: Request) {
  try {
    console.log("🔵 [PEDIDOS] Iniciando criação de pedido");

    // Verifica rate limit para criação de pedidos
    const identifier = getRequestIdentifier(request);
    const rateLimit = checkRateLimit(
      `create-order:${identifier}`,
      RATE_LIMITS.CREATE.maxRequests,
      RATE_LIMITS.CREATE.windowMs
    );

    if (!rateLimit.allowed) {
      console.log("⚠️ [PEDIDOS] Rate limit excedido");
      return NextResponse.json(
        {
          success: false,
          message: RATE_LIMITS.CREATE.message,
        },
        { status: 429, headers: corsHeaders() }
      );
    }

    // Valida dados com Zod
    const body = await request.json();
    console.log("📦 [PEDIDOS] Body recebido:", JSON.stringify(body, null, 2));

    const { clienteId, itens, observacao } = validateData(
      createPedidoSchema,
      body
    );

    console.log("✅ [PEDIDOS] Validação Zod OK");
    console.log("👤 [PEDIDOS] Cliente ID:", clienteId);
    console.log("📋 [PEDIDOS] Itens:", JSON.stringify(itens, null, 2));

    // Define tipo para os itens
    interface ItemPedido {
      produtoId: string;
      quantidade: number;
    }

    // Verifica se o cliente existe
    const cliente = await prisma.cliente.findUnique({
      where: { id: clienteId },
    });

    if (!cliente) {
      console.log("❌ [PEDIDOS] Cliente não encontrado:", clienteId);
      return NextResponse.json(
        {
          success: false,
          message: "Cliente não encontrado",
        },
        { status: 404, headers: corsHeaders() }
      );
    }

    console.log("✅ [PEDIDOS] Cliente encontrado:", cliente.nome);

    // Valida produtos e estoque
    const produtosIds = (itens as ItemPedido[]).map((item) => item.produtoId);
    console.log("🔍 [PEDIDOS] Buscando produtos:", produtosIds);

    const produtos = await prisma.produto.findMany({
      where: {
        id: { in: produtosIds },
        ativo: true,
      },
    });

    console.log(
      `✅ [PEDIDOS] Produtos encontrados: ${produtos.length}/${produtosIds.length}`
    );

    if (produtos.length !== produtosIds.length) {
      console.log("❌ [PEDIDOS] Produtos não encontrados ou inativos");
      console.log("IDs solicitados:", produtosIds);
      console.log(
        "IDs encontrados:",
        produtos.map((p) => p.id)
      );
      return NextResponse.json(
        {
          success: false,
          message:
            "Um ou mais produtos não foram encontrados ou estão inativos",
        },
        { status: 404, headers: corsHeaders() }
      );
    }

    // Verifica estoque
    const produtosMap = new Map(produtos.map((p) => [p.id, p]));
    for (const item of itens as ItemPedido[]) {
      const produto = produtosMap.get(item.produtoId);
      if (!produto) continue;

      if (produto.estoque < item.quantidade) {
        return NextResponse.json(
          {
            success: false,
            message: `Estoque insuficiente para ${produto.nome}. Disponível: ${produto.estoque}`,
          },
          { status: 400, headers: corsHeaders() }
        );
      }
    }

    // Calcula total
    let total = 0;
    const itensFormatados = (itens as ItemPedido[]).map((item) => {
      const produto = produtosMap.get(item.produtoId)!;
      const precoUnit = produto.preco.toNumber();
      const subtotal = precoUnit * item.quantidade;
      total += subtotal;

      return {
        produtoId: item.produtoId,
        quantidade: item.quantidade,
        precoUnit,
        subtotal,
      };
    });

    // Cria o pedido com transação
    console.log("💾 [PEDIDOS] Iniciando transação no banco...");
    const pedido = await prisma.$transaction(async (tx) => {
      // Cria o pedido
      const novoPedido = await tx.pedido.create({
        data: {
          clienteId,
          total,
          observacao: observacao || null,
          status: "PENDENTE",
          itens: {
            create: itensFormatados,
          },
        },
        include: {
          itens: {
            include: {
              produto: true,
            },
          },
          cliente: true,
        },
      });

      // Atualiza estoque dos produtos
      for (const item of itens as ItemPedido[]) {
        await tx.produto.update({
          where: { id: item.produtoId },
          data: {
            estoque: {
              decrement: item.quantidade,
            },
          },
        });
      }

      return novoPedido;
    });

    console.log("✅ [PEDIDOS] Pedido criado com sucesso:", pedido.id);

    // Registra auditoria de criação de pedido (não-bloqueante)
    console.log("📝 [PEDIDOS] Registrando auditoria...");
    try {
      await auditService.logCreate(
        {
          request,
          userId: clienteId,
          userEmail: cliente.email,
          userType: "cliente",
        },
        "pedido",
        pedido.id,
        {
          total: pedido.total.toNumber(),
          status: pedido.status,
          itensCount: pedido.itens.length,
          produtos: pedido.itens.map((item) => ({
            produtoId: item.produtoId,
            quantidade: item.quantidade,
          })),
        }
      );
      console.log("✅ [PEDIDOS] Auditoria registrada com sucesso");
    } catch (auditError) {
      // Log do erro mas não falha a requisição
      console.error(
        "⚠️ Erro ao registrar auditoria (não crítico):",
        auditError
      );
    }

    console.log("🎉 [PEDIDOS] Retornando resposta de sucesso");
    return NextResponse.json(
      {
        success: true,
        message: "Pedido criado com sucesso",
        pedido: {
          id: pedido.id,
          total: pedido.total.toNumber(),
          status: pedido.status,
          createdAt: pedido.createdAt,
          itens: pedido.itens.map((item) => ({
            produto: item.produto.nome,
            quantidade: item.quantidade,
            precoUnit: item.precoUnit.toNumber(),
            subtotal: item.subtotal.toNumber(),
          })),
        },
      },
      { status: 201, headers: corsHeaders() }
    );
  } catch (error) {
    console.error("❌ [PEDIDOS] ERRO CRÍTICO:", error);
    console.error("Stack trace:", error instanceof Error ? error.stack : "N/A");
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao criar pedido",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500, headers: corsHeaders() }
    );
  }
}

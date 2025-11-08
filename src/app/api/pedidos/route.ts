import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const pedidos = await prisma.pedido.findMany({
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

    return NextResponse.json({
      success: true,
      pedidos: pedidosFormatados,
      stats: {
        total: totalVendas,
        entregues: pedidosEntregues,
        totalPedidos: pedidos.length,
      },
    });
  } catch (error) {
    console.error("Erro ao buscar pedidos:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao buscar pedidos",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

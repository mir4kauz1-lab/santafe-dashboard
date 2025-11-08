import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    // Testa a conexão com o banco
    await prisma.$connect();

    // Conta registros de cada tabela
    const [clientesCount, produtosCount, pedidosCount, categoriasCount] =
      await Promise.all([
        prisma.cliente.count(),
        prisma.produto.count(),
        prisma.pedido.count(),
        prisma.categoria.count(),
      ]);

    return NextResponse.json({
      success: true,
      message: "Conexão com banco de dados estabelecida!",
      stats: {
        clientes: clientesCount,
        produtos: produtosCount,
        pedidos: pedidosCount,
        categorias: categoriasCount,
      },
    });
  } catch (error) {
    console.error("Erro ao conectar com banco:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao conectar com banco de dados",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

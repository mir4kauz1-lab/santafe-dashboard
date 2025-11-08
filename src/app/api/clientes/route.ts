import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const clientes = await prisma.cliente.findMany({
      include: {
        pedidos: {
          include: {
            itens: true,
          },
        },
      },
      orderBy: {
        nome: "asc",
      },
    });

    // Calcula total gasto por cliente
    const clientesComTotal = clientes.map((cliente) => {
      const totalGasto = cliente.pedidos.reduce(
        (acc, pedido) => acc + pedido.total.toNumber(),
        0
      );
      const totalPedidos = cliente.pedidos.length;

      return {
        id: cliente.id,
        nome: cliente.nome,
        email: cliente.email,
        telefone: cliente.telefone,
        pedidos: totalPedidos,
        total: totalGasto.toFixed(2),
      };
    });

    return NextResponse.json({
      success: true,
      clientes: clientesComTotal,
    });
  } catch (error) {
    console.error("Erro ao buscar clientes:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao buscar clientes",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

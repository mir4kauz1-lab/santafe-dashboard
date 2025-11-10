import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { corsHeaders, handleOptions } from "@/lib/cors";

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return handleOptions();
}

// GET - Buscar detalhes de um pedido específico
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const pedido = await prisma.pedido.findUnique({
      where: { id },
      include: {
        cliente: {
          select: {
            id: true,
            nome: true,
            email: true,
            telefone: true,
            endereco: true,
            cidade: true,
            estado: true,
            cep: true,
          },
        },
        itens: {
          include: {
            produto: {
              select: {
                id: true,
                nome: true,
                descricao: true,
                preco: true,
                imagem: true,
                categoria: {
                  select: {
                    nome: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!pedido) {
      return NextResponse.json(
        {
          success: false,
          message: "Pedido não encontrado",
        },
        { status: 404, headers: corsHeaders() }
      );
    }

    // Formata o pedido
    const pedidoFormatado = {
      id: pedido.id,
      status: pedido.status,
      total: pedido.total.toNumber(),
      observacao: pedido.observacao,
      createdAt: pedido.createdAt,
      updatedAt: pedido.updatedAt,
      cliente: pedido.cliente,
      itens: pedido.itens.map((item) => ({
        id: item.id,
        quantidade: item.quantidade,
        precoUnit: item.precoUnit.toNumber(),
        subtotal: item.subtotal.toNumber(),
        produto: {
          id: item.produto.id,
          nome: item.produto.nome,
          descricao: item.produto.descricao,
          preco: item.produto.preco.toNumber(),
          imagem: item.produto.imagem,
          categoria: item.produto.categoria.nome,
        },
      })),
    };

    return NextResponse.json(
      {
        success: true,
        pedido: pedidoFormatado,
      },
      { headers: corsHeaders() }
    );
  } catch (error) {
    console.error("Erro ao buscar pedido:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao buscar pedido",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500, headers: corsHeaders() }
    );
  }
}

// PUT - Atualizar status do pedido
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, observacao } = body;

    // Valida status
    const statusValidos = ["PENDENTE", "EM_ANDAMENTO", "ENTREGUE", "CANCELADO"];
    if (!status || !statusValidos.includes(status)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Status inválido. Use: PENDENTE, EM_ANDAMENTO, ENTREGUE ou CANCELADO",
        },
        { status: 400, headers: corsHeaders() }
      );
    }

    // Verifica se o pedido existe
    const pedidoExistente = await prisma.pedido.findUnique({
      where: { id },
      include: {
        itens: {
          include: {
            produto: true,
          },
        },
      },
    });

    if (!pedidoExistente) {
      return NextResponse.json(
        {
          success: false,
          message: "Pedido não encontrado",
        },
        { status: 404, headers: corsHeaders() }
      );
    }

    // Se cancelar pedido, devolve estoque
    if (status === "CANCELADO" && pedidoExistente.status !== "CANCELADO") {
      await prisma.$transaction(async (tx) => {
        // Atualiza o pedido
        await tx.pedido.update({
          where: { id },
          data: {
            status,
            observacao: observacao || pedidoExistente.observacao,
          },
        });

        // Devolve estoque
        for (const item of pedidoExistente.itens) {
          await tx.produto.update({
            where: { id: item.produtoId },
            data: {
              estoque: {
                increment: item.quantidade,
              },
            },
          });
        }
      });
    } else {
      // Apenas atualiza o status
      await prisma.pedido.update({
        where: { id },
        data: {
          status,
          observacao: observacao || pedidoExistente.observacao,
        },
      });
    }

    const pedidoAtualizado = await prisma.pedido.findUnique({
      where: { id },
      include: {
        cliente: true,
        itens: {
          include: {
            produto: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Pedido atualizado com sucesso",
        pedido: pedidoAtualizado,
      },
      { headers: corsHeaders() }
    );
  } catch (error) {
    console.error("Erro ao atualizar pedido:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao atualizar pedido",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500, headers: corsHeaders() }
    );
  }
}

// DELETE - Cancelar/deletar pedido
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Verifica se o pedido existe
    const pedido = await prisma.pedido.findUnique({
      where: { id },
      include: {
        itens: true,
      },
    });

    if (!pedido) {
      return NextResponse.json(
        {
          success: false,
          message: "Pedido não encontrado",
        },
        { status: 404, headers: corsHeaders() }
      );
    }

    // Devolve estoque antes de deletar
    if (pedido.status !== "CANCELADO") {
      await prisma.$transaction(async (tx) => {
        // Devolve estoque
        for (const item of pedido.itens) {
          await tx.produto.update({
            where: { id: item.produtoId },
            data: {
              estoque: {
                increment: item.quantidade,
              },
            },
          });
        }

        // Deleta o pedido
        await tx.pedido.delete({
          where: { id },
        });
      });
    } else {
      // Já foi cancelado, só deleta
      await prisma.pedido.delete({
        where: { id },
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: "Pedido deletado com sucesso",
      },
      { headers: corsHeaders() }
    );
  } catch (error) {
    console.error("Erro ao deletar pedido:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao deletar pedido",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500, headers: corsHeaders() }
    );
  }
}

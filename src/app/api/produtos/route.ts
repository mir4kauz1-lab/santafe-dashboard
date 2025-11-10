import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { addCorsHeaders, handleOptions } from "@/lib/cors";
import {
  sanitizeUUID,
  sanitizeString,
  sanitizeSearchTerm,
  sanitizePagination,
  validateQueryParams,
  paginationSchema,
} from "@/lib/sanitization";

// Handler para requisições OPTIONS (preflight CORS)
export async function OPTIONS() {
  return handleOptions();
}

// GET - Listar todos os produtos
export async function GET() {
  try {
    const produtos = await prisma.produto.findMany({
      where: {
        ativo: true, // Apenas produtos ativos
      },
      include: {
        categoria: true,
      },
      orderBy: {
        nome: "asc",
      },
    });

    const response = NextResponse.json({
      success: true,
      produtos,
    });

    return addCorsHeaders(response);
  } catch (error) {
    console.error("Erro ao buscar produtos:", error);
    const errorResponse = NextResponse.json(
      {
        success: false,
        message: "Erro ao buscar produtos",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );

    return addCorsHeaders(errorResponse);
  }
}

// POST - Criar novo produto
export async function POST(request: Request) {
  try {
    const { nome, descricao, preco, estoque, imagem, categoriaId } =
      await request.json();

    // Validação
    if (!nome || !preco || !categoriaId) {
      return NextResponse.json(
        {
          success: false,
          message: "Nome, preço e categoria são obrigatórios",
        },
        { status: 400 }
      );
    }

    // Verifica se categoria existe
    const categoria = await prisma.categoria.findUnique({
      where: { id: categoriaId },
    });

    if (!categoria) {
      return NextResponse.json(
        {
          success: false,
          message: "Categoria não encontrada",
        },
        { status: 404 }
      );
    }

    // Cria o produto
    const produto = await prisma.produto.create({
      data: {
        nome,
        descricao: descricao || null,
        preco: parseFloat(preco),
        estoque: parseInt(estoque) || 0,
        imagem: imagem || null,
        categoriaId,
        ativo: true,
      },
      include: {
        categoria: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Produto criado com sucesso!",
        produto,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro ao criar produto:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao criar produto",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

// PUT - Atualizar produto
export async function PUT(request: Request) {
  try {
    const { id, nome, descricao, preco, estoque, imagem, categoriaId, ativo } =
      await request.json();

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "ID do produto é obrigatório",
        },
        { status: 400 }
      );
    }

    // Verifica se produto existe
    const produtoExistente = await prisma.produto.findUnique({
      where: { id },
    });

    if (!produtoExistente) {
      return NextResponse.json(
        {
          success: false,
          message: "Produto não encontrado",
        },
        { status: 404 }
      );
    }

    // Se mudou a categoria, verifica se existe
    if (categoriaId && categoriaId !== produtoExistente.categoriaId) {
      const categoria = await prisma.categoria.findUnique({
        where: { id: categoriaId },
      });

      if (!categoria) {
        return NextResponse.json(
          {
            success: false,
            message: "Categoria não encontrada",
          },
          { status: 404 }
        );
      }
    }

    // Atualiza o produto
    const produto = await prisma.produto.update({
      where: { id },
      data: {
        nome: nome || produtoExistente.nome,
        descricao:
          descricao !== undefined ? descricao : produtoExistente.descricao,
        preco: preco ? parseFloat(preco) : produtoExistente.preco,
        estoque:
          estoque !== undefined ? parseInt(estoque) : produtoExistente.estoque,
        imagem: imagem !== undefined ? imagem : produtoExistente.imagem,
        categoriaId: categoriaId || produtoExistente.categoriaId,
        ativo: ativo !== undefined ? ativo : produtoExistente.ativo,
      },
      include: {
        categoria: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Produto atualizado com sucesso!",
      produto,
    });
  } catch (error) {
    console.error("Erro ao atualizar produto:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao atualizar produto",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

// DELETE - Deletar produto (soft delete)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "ID do produto é obrigatório",
        },
        { status: 400 }
      );
    }

    // Valida UUID
    const sanitizedId = sanitizeUUID(id);
    if (!sanitizedId) {
      return NextResponse.json(
        {
          success: false,
          message: "ID do produto inválido",
        },
        { status: 400 }
      );
    }

    // Verifica se produto existe
    const produto = await prisma.produto.findUnique({
      where: { id: sanitizedId },
    });

    if (!produto) {
      return NextResponse.json(
        {
          success: false,
          message: "Produto não encontrado",
        },
        { status: 404 }
      );
    }

    // Soft delete - apenas marca como inativo
    await prisma.produto.update({
      where: { id: sanitizedId },
      data: { ativo: false },
    });

    return NextResponse.json({
      success: true,
      message: "Produto removido com sucesso!",
    });
  } catch (error) {
    console.error("Erro ao deletar produto:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao deletar produto",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

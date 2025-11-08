import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { addCorsHeaders, handleOptions } from "@/lib/cors";

export async function OPTIONS() {
  return handleOptions();
}

export async function POST() {
  try {
    // Deleta todos os itens de pedido primeiro (dependência)
    await prisma.itemPedido.deleteMany({});

    // Deleta todos os produtos
    await prisma.produto.deleteMany({});

    // Busca categorias existentes
    const categorias = await prisma.categoria.findMany();
    const bebidasId = categorias.find((c) => c.nome === "Bebidas")?.id;
    const frutasId = categorias.find((c) => c.nome === "Frutas")?.id;
    const padariaId = categorias.find((c) => c.nome === "Padaria")?.id;
    const carnesId = categorias.find((c) => c.nome === "Carnes")?.id;
    const laticiniosId = categorias.find((c) => c.nome === "Laticínios")?.id;

    // Recria produtos com dados corretos
    const produtos = await prisma.produto.createMany({
      data: [
        {
          nome: "Coca-Cola 2L",
          descricao: "Refrigerante Coca-Cola 2 litros gelado",
          preco: 8.99,
          estoque: 150,
          imagem: "🥤",
          categoriaId: bebidasId!,
        },
        {
          nome: "Parigueti",
          descricao: "Cerveja artesanal premium 350ml",
          preco: 5.5,
          estoque: 80,
          imagem: "🍺",
          categoriaId: bebidasId!,
        },
        {
          nome: "Banana",
          descricao: "Banana prata fresca por kg",
          preco: 4.99,
          estoque: 200,
          imagem: "🍌",
          categoriaId: frutasId!,
        },
        {
          nome: "Pão Francês",
          descricao: "Pão francês quentinho - unidade",
          preco: 0.5,
          estoque: 500,
          imagem: "🥐",
          categoriaId: padariaId!,
        },
        {
          nome: "Picanha",
          descricao: "Picanha bovina premium por kg",
          preco: 45.9,
          estoque: 30,
          imagem: "🥩",
          categoriaId: carnesId!,
        },
        {
          nome: "Leite",
          descricao: "Leite integral 1L",
          preco: 4.5,
          estoque: 120,
          imagem: "🥛",
          categoriaId: laticiniosId!,
        },
      ],
    });

    const response = NextResponse.json({
      success: true,
      message: "Produtos resetados com sucesso!",
      produtosCriados: produtos.count,
    });

    return addCorsHeaders(response);
  } catch (error) {
    console.error("Erro ao resetar produtos:", error);
    const response = NextResponse.json(
      {
        success: false,
        message: "Erro ao resetar produtos",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
    return addCorsHeaders(response);
  }
}

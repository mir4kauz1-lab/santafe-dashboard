import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST() {
  try {
    // Verifica se já existem dados
    const existingData = await prisma.categoria.count();

    if (existingData > 0) {
      return NextResponse.json({
        success: false,
        message: "Dados já existem no banco de dados",
      });
    }

    // Cria usuário admin
    const senhaHashAdmin = await bcrypt.hash("admin123", 10);
    const admin = await prisma.usuario.create({
      data: {
        nome: "Administrador",
        email: "admin@santafe.com",
        senha: senhaHashAdmin,
        role: "admin",
      },
    });

    // Cria categorias
    const categorias = await prisma.categoria.createMany({
      data: [
        { nome: "Bebidas", descricao: "Bebidas em geral" },
        { nome: "Frutas", descricao: "Frutas frescas" },
        { nome: "Padaria", descricao: "Pães e produtos de padaria" },
        { nome: "Carnes", descricao: "Carnes e embutidos" },
        { nome: "Laticínios", descricao: "Leite, queijos e derivados" },
      ],
    });

    // Busca categorias criadas para pegar IDs
    const categoriasDb = await prisma.categoria.findMany();
    const bebidasId = categoriasDb.find((c) => c.nome === "Bebidas")?.id;
    const frutasId = categoriasDb.find((c) => c.nome === "Frutas")?.id;
    const padariaId = categoriasDb.find((c) => c.nome === "Padaria")?.id;
    const carnesId = categoriasDb.find((c) => c.nome === "Carnes")?.id;
    const laticiniosId = categoriasDb.find((c) => c.nome === "Laticínios")?.id;

    // Cria produtos
    const produtos = await prisma.produto.createMany({
      data: [
        {
          nome: "Coca-Cola 2L",
          descricao: "Refrigerante Coca-Cola 2 litros",
          preco: 8.99,
          estoque: 150,
          imagem: "🥤",
          categoriaId: bebidasId!,
        },
        {
          nome: "Parigueti",
          descricao: "Cerveja artesanal",
          preco: 5.5,
          estoque: 80,
          imagem: "🍺",
          categoriaId: bebidasId!,
        },
        {
          nome: "Banana",
          descricao: "Banana prata kg",
          preco: 4.99,
          estoque: 200,
          imagem: "🍌",
          categoriaId: frutasId!,
        },
        {
          nome: "Pão Francês",
          descricao: "Pão francês unidade",
          preco: 0.5,
          estoque: 500,
          imagem: "🥐",
          categoriaId: padariaId!,
        },
        {
          nome: "Picanha",
          descricao: "Picanha bovina kg",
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

    // Cria clientes
    const clientes = await prisma.cliente.createMany({
      data: [
        {
          nome: "João Silva",
          email: "joao@email.com",
          telefone: "(11) 98765-4321",
          cpf: "123.456.789-00",
        },
        {
          nome: "Maria Santos",
          email: "maria@email.com",
          telefone: "(11) 98765-4322",
          cpf: "123.456.789-01",
        },
        {
          nome: "Pedro Oliveira",
          email: "pedro@email.com",
          telefone: "(11) 98765-4323",
          cpf: "123.456.789-02",
        },
        {
          nome: "Ana Costa",
          email: "ana@email.com",
          telefone: "(11) 98765-4324",
          cpf: "123.456.789-03",
        },
        {
          nome: "Carlos Souza",
          email: "carlos@email.com",
          telefone: "(11) 98765-4325",
          cpf: "123.456.789-04",
        },
      ],
    });

    // Busca dados para criar pedidos
    const clientesDb = await prisma.cliente.findMany();
    const produtosDb = await prisma.produto.findMany();

    // Cria alguns pedidos de exemplo
    const cliente1 = clientesDb[0];
    const cliente2 = clientesDb[1];
    const produto1 = produtosDb.find((p) => p.nome === "Coca-Cola 2L");
    const produto2 = produtosDb.find((p) => p.nome === "Parigueti");
    const produto3 = produtosDb.find((p) => p.nome === "Banana");

    if (cliente1 && cliente2 && produto1 && produto2 && produto3) {
      // Pedido 1
      await prisma.pedido.create({
        data: {
          clienteId: cliente1.id,
          status: "ENTREGUE",
          total: 17.98,
          observacao: "Entrega rápida",
          itens: {
            create: [
              {
                produtoId: produto1.id,
                quantidade: 2,
                precoUnit: produto1.preco,
                subtotal: produto1.preco.toNumber() * 2,
              },
            ],
          },
        },
      });

      // Pedido 2
      await prisma.pedido.create({
        data: {
          clienteId: cliente2.id,
          status: "EM_ANDAMENTO",
          total: 16.5,
          observacao: "Deixar na portaria",
          itens: {
            create: [
              {
                produtoId: produto2.id,
                quantidade: 3,
                precoUnit: produto2.preco,
                subtotal: produto2.preco.toNumber() * 3,
              },
            ],
          },
        },
      });

      // Pedido 3
      await prisma.pedido.create({
        data: {
          clienteId: cliente1.id,
          status: "CANCELADO",
          total: 9.98,
          observacao: "Cliente cancelou",
          itens: {
            create: [
              {
                produtoId: produto3.id,
                quantidade: 2,
                precoUnit: produto3.preco,
                subtotal: produto3.preco.toNumber() * 2,
              },
            ],
          },
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Dados de exemplo criados com sucesso!",
      created: {
        usuario: admin.email,
        categorias: categorias.count,
        produtos: produtos.count,
        clientes: clientes.count,
      },
      credentials: {
        email: "admin@santafe.com",
        senha: "admin123",
      },
    });
  } catch (error) {
    console.error("Erro ao criar dados:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao criar dados de exemplo",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

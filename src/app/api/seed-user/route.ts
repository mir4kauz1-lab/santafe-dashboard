import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export async function POST() {
  try {
    // Cria cliente de teste
    const senhaHash = await bcrypt.hash("123456", 10);

    const cliente = await prisma.cliente.upsert({
      where: { email: "teste@email.com" },
      update: {},
      create: {
        nome: "Usuário Teste",
        email: "teste@email.com",
        senha: senhaHash,
        telefone: "(11) 98765-4321",
        cpf: "123.456.789-00",
        endereco: "Rua Teste, 123",
        cidade: "São Paulo",
        estado: "SP",
        cep: "01234-567",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Cliente de teste criado/atualizado",
      cliente: {
        id: cliente.id,
        nome: cliente.nome,
        email: cliente.email,
        telefone: cliente.telefone,
      },
      credentials: {
        email: "teste@email.com",
        senha: "123456",
      },
    });
  } catch (error) {
    console.error("Erro ao criar cliente de teste:", error);
    return NextResponse.json(
      { success: false, message: "Erro ao criar cliente de teste" },
      { status: 500 }
    );
  }
}

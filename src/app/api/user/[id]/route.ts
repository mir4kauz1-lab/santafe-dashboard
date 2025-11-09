import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { corsHeaders, handleOptions } from "@/lib/cors";

const prisma = new PrismaClient();

// OPTIONS - Handler para requisições preflight CORS
export async function OPTIONS() {
  return handleOptions();
}

// GET - Buscar dados do usuário
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const cliente = await prisma.cliente.findUnique({
      where: { id },
      select: {
        id: true,
        nome: true,
        email: true,
        telefone: true,
        cpf: true,
        endereco: true,
        cidade: true,
        estado: true,
        cep: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!cliente) {
      return NextResponse.json(
        { success: false, message: "Usuário não encontrado" },
        { status: 404, headers: corsHeaders() }
      );
    }

    return NextResponse.json(
      {
        success: true,
        cliente,
      },
      { headers: corsHeaders() }
    );
  } catch (error) {
    console.error("Erro ao buscar usuário:", error);
    return NextResponse.json(
      { success: false, message: "Erro ao buscar usuário" },
      { status: 500, headers: corsHeaders() }
    );
  }
}

// PUT - Atualizar dados do usuário
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const { nome, email, telefone, cpf, endereco, cidade, estado, cep } = body;

    // Validações básicas
    if (!nome || nome.trim() === "") {
      return NextResponse.json(
        { success: false, message: "Nome é obrigatório" },
        { status: 400, headers: corsHeaders() }
      );
    }

    if (!email || email.trim() === "") {
      return NextResponse.json(
        { success: false, message: "Email é obrigatório" },
        { status: 400, headers: corsHeaders() }
      );
    }

    // Verifica se o email já está em uso por outro usuário
    if (email) {
      const emailExists = await prisma.cliente.findFirst({
        where: {
          email,
          id: { not: id },
        },
      });

      if (emailExists) {
        return NextResponse.json(
          { success: false, message: "Email já está em uso" },
          { status: 400, headers: corsHeaders() }
        );
      }
    }

    // Verifica se o CPF já está em uso por outro usuário
    if (cpf) {
      const cpfExists = await prisma.cliente.findFirst({
        where: {
          cpf,
          id: { not: id },
        },
      });

      if (cpfExists) {
        return NextResponse.json(
          { success: false, message: "CPF já está em uso" },
          { status: 400, headers: corsHeaders() }
        );
      }
    }

    // Atualiza o cliente
    const cliente = await prisma.cliente.update({
      where: { id },
      data: {
        nome,
        email,
        telefone: telefone || null,
        cpf: cpf || null,
        endereco: endereco || null,
        cidade: cidade || null,
        estado: estado || null,
        cep: cep || null,
      },
      select: {
        id: true,
        nome: true,
        email: true,
        telefone: true,
        cpf: true,
        endereco: true,
        cidade: true,
        estado: true,
        cep: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Perfil atualizado com sucesso",
        cliente,
      },
      { headers: corsHeaders() }
    );
  } catch (error) {
    console.error("Erro ao atualizar usuário:", error);
    return NextResponse.json(
      { success: false, message: "Erro ao atualizar usuário" },
      { status: 500, headers: corsHeaders() }
    );
  }
}

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { requireAuth } from "@/lib/jwt";

// GET - Buscar perfil do cliente (requer autenticação JWT)
export async function GET(request: Request) {
  try {
    // Verifica autenticação
    const authHeader = request.headers.get("Authorization");
    const auth = requireAuth(authHeader);

    if (!auth.authenticated) {
      return NextResponse.json(
        {
          success: false,
          message: auth.error,
        },
        { status: 401 }
      );
    }

    // Usa o ID do token JWT ao invés do query param
    const clienteId = auth.user.userId;

    const cliente = await prisma.cliente.findUnique({
      where: { id: clienteId },
      select: {
        id: true,
        nome: true,
        email: true,
        telefone: true,
        endereco: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!cliente) {
      return NextResponse.json(
        {
          success: false,
          message: "Cliente não encontrado",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      cliente,
    });
  } catch (error) {
    console.error("Erro ao buscar perfil:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao buscar perfil",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

// PUT - Atualizar perfil do cliente (requer autenticação JWT)
export async function PUT(request: Request) {
  try {
    // Verifica autenticação
    const authHeader = request.headers.get("Authorization");
    const auth = requireAuth(authHeader);

    if (!auth.authenticated) {
      return NextResponse.json(
        {
          success: false,
          message: auth.error,
        },
        { status: 401 }
      );
    }

    // Usa o ID do token JWT
    const id = auth.user.userId;

    const { nome, telefone, endereco, senhaAtual, novaSenha } =
      await request.json();

    // Busca cliente atual
    const cliente = await prisma.cliente.findUnique({
      where: { id },
      select: {
        id: true,
        nome: true,
        email: true,
        senha: true,
        telefone: true,
        endereco: true,
        createdAt: true,
      },
    });

    if (!cliente) {
      return NextResponse.json(
        {
          success: false,
          message: "Cliente não encontrado",
        },
        { status: 404 }
      );
    }

    // Se está tentando mudar a senha, valida a senha atual
    if (novaSenha) {
      if (!senhaAtual) {
        return NextResponse.json(
          {
            success: false,
            message: "Senha atual é obrigatória para alterar a senha",
          },
          { status: 400 }
        );
      }

      // Verifica senha atual com bcrypt
      const senhaValida = await bcrypt.compare(senhaAtual, cliente.senha || "");

      if (!senhaValida) {
        return NextResponse.json(
          {
            success: false,
            message: "Senha atual incorreta",
          },
          { status: 401 }
        );
      }

      if (novaSenha.length < 6) {
        return NextResponse.json(
          {
            success: false,
            message: "A nova senha deve ter no mínimo 6 caracteres",
          },
          { status: 400 }
        );
      }
    }

    // Hash da nova senha se fornecida
    const senhaParaSalvar = novaSenha
      ? await bcrypt.hash(novaSenha, 10)
      : cliente.senha;

    // Atualiza o cliente
    const clienteAtualizado = await prisma.cliente.update({
      where: { id },
      data: {
        nome: nome || cliente.nome,
        telefone: telefone !== undefined ? telefone : cliente.telefone,
        endereco: endereco !== undefined ? endereco : cliente.endereco,
        senha: senhaParaSalvar,
      },
      select: {
        id: true,
        nome: true,
        email: true,
        telefone: true,
        endereco: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Perfil atualizado com sucesso!",
      cliente: clienteAtualizado,
    });
  } catch (error) {
    console.error("Erro ao atualizar perfil:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Erro ao atualizar perfil",
        error: error instanceof Error ? error.message : "Erro desconhecido",
      },
      { status: 500 }
    );
  }
}

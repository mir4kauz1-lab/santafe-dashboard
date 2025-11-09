"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

interface ItemPedido {
  id: string;
  quantidade: number;
  precoUnitario: number;
  produto: {
    id: string;
    nome: string;
    preco: number;
    imagem: string | null;
  };
}

interface Pedido {
  id: string;
  status: string;
  total: number;
  createdAt: string;
  updatedAt: string;
  cliente: {
    id: string;
    nome: string;
    email: string;
    telefone: string | null;
    endereco: string | null;
  };
  itens: ItemPedido[];
}

export default function PedidoDetalhePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [loading, setLoading] = useState(true);
  const [atualizando, setAtualizando] = useState(false);

  const loadPedido = async () => {
    try {
      const res = await fetch(`/api/pedidos/${id}`);
      const data = await res.json();
      if (data.success) {
        setPedido(data.pedido);
      }
    } catch (error) {
      console.error("Erro ao buscar pedido:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPedido();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const atualizarStatus = async (novoStatus: string) => {
    setAtualizando(true);
    try {
      const res = await fetch(`/api/pedidos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: novoStatus }),
      });

      const data = await res.json();
      if (data.success) {
        await loadPedido();
        alert("Status atualizado com sucesso!");
      } else {
        alert(data.message || "Erro ao atualizar status");
      }
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      alert("Erro ao atualizar status");
    } finally {
      setAtualizando(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDENTE":
        return "bg-yellow-100 text-yellow-700";
      case "EM_ANDAMENTO":
        return "bg-purple-100 text-purple-700";
      case "ENTREGUE":
        return "bg-green-100 text-green-700";
      case "CANCELADO":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusTexto = (status: string) => {
    switch (status) {
      case "PENDENTE":
        return "Pendente";
      case "EM_ANDAMENTO":
        return "Em Andamento";
      case "ENTREGUE":
        return "Entregue";
      case "CANCELADO":
        return "Cancelado";
      default:
        return status;
    }
  };

  const getProximoStatus = (statusAtual: string) => {
    switch (statusAtual) {
      case "PENDENTE":
        return "EM_ANDAMENTO";
      case "EM_ANDAMENTO":
        return "ENTREGUE";
      default:
        return null;
    }
  };

  const getTextoProximoStatus = (statusAtual: string) => {
    switch (statusAtual) {
      case "PENDENTE":
        return "Iniciar Separação";
      case "EM_ANDAMENTO":
        return "Marcar como Entregue";
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  if (!pedido) {
    return (
      <div className="p-8">
        <div className="bg-white rounded-2xl p-12 text-center">
          <p className="text-gray-500 text-lg">Pedido não encontrado</p>
          <button
            onClick={() => router.push("/dashboard/pedidos")}
            className="mt-4 px-6 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
          >
            Voltar aos Pedidos
          </button>
        </div>
      </div>
    );
  }

  const proximoStatus = getProximoStatus(pedido.status);
  const textoProximo = getTextoProximoStatus(pedido.status);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/dashboard/pedidos")}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg
              className="w-6 h-6 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Pedido #{id.substring(0, 8)}
            </h1>
            <p className="text-gray-600 mt-1">
              {new Date(pedido.createdAt).toLocaleString("pt-BR")}
            </p>
          </div>
        </div>
        <span
          className={`px-6 py-3 rounded-full text-sm font-medium ${getStatusColor(
            pedido.status
          )}`}
        >
          {getStatusTexto(pedido.status)}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna Esquerda - Detalhes */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informações do Cliente */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Informações do Cliente
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-gray-600 text-sm">Nome</p>
                <p className="text-gray-900 font-medium">
                  {pedido.cliente.nome}
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Email</p>
                <p className="text-gray-900 font-medium">
                  {pedido.cliente.email}
                </p>
              </div>
              {pedido.cliente.telefone && (
                <div>
                  <p className="text-gray-600 text-sm">Telefone</p>
                  <p className="text-gray-900 font-medium">
                    {pedido.cliente.telefone}
                  </p>
                </div>
              )}
              {pedido.cliente.endereco && (
                <div>
                  <p className="text-gray-600 text-sm">Endereço de Entrega</p>
                  <p className="text-gray-900 font-medium">
                    {pedido.cliente.endereco}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Itens do Pedido */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Itens do Pedido
            </h2>
            <div className="space-y-4">
              {pedido.itens.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl"
                >
                  <div className="text-4xl">{item.produto.imagem || "📦"}</div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {item.produto.nome}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      Quantidade: {item.quantidade}
                    </p>
                    <p className="text-gray-600 text-sm">
                      Preço unitário: R$ {item.precoUnitario.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-violet-600 font-bold text-lg">
                      R$ {(item.quantidade * item.precoUnitario).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Coluna Direita - Ações */}
        <div className="space-y-6">
          {/* Card Resumo */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Resumo</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">
                  R$ {pedido.total.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Taxa de entrega</span>
                <span className="font-medium">R$ 0,00</span>
              </div>
              <div className="border-t pt-3 flex justify-between">
                <span className="font-bold text-lg">Total</span>
                <span className="font-bold text-lg text-violet-600">
                  R$ {pedido.total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Card Ações */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Ações</h2>
            <div className="space-y-3">
              {proximoStatus && textoProximo && (
                <button
                  onClick={() => atualizarStatus(proximoStatus)}
                  disabled={atualizando}
                  className="w-full px-4 py-3 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                >
                  {atualizando ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Atualizando...
                    </div>
                  ) : (
                    textoProximo
                  )}
                </button>
              )}
              {pedido.status !== "CANCELADO" &&
                pedido.status !== "ENTREGUE" && (
                  <button
                    onClick={() => atualizarStatus("CANCELADO")}
                    disabled={atualizando}
                    className="w-full px-4 py-3 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    Cancelar Pedido
                  </button>
                )}
            </div>
          </div>

          {/* Card Timeline */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Timeline</h2>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      pedido.status !== "PENDENTE"
                        ? "bg-green-500"
                        : "bg-yellow-500"
                    }`}
                  />
                  <div className="w-0.5 h-8 bg-gray-300" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Pedido Criado</p>
                  <p className="text-gray-600 text-sm">
                    {new Date(pedido.createdAt).toLocaleString("pt-BR")}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      pedido.status === "EM_ANDAMENTO" ||
                      pedido.status === "ENTREGUE"
                        ? "bg-green-500"
                        : "bg-gray-300"
                    }`}
                  />
                  <div className="w-0.5 h-8 bg-gray-300" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Em Separação</p>
                  <p className="text-gray-600 text-sm">
                    {pedido.status === "EM_ANDAMENTO" ||
                    pedido.status === "ENTREGUE"
                      ? new Date(pedido.updatedAt).toLocaleString("pt-BR")
                      : "Aguardando"}
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      pedido.status === "ENTREGUE"
                        ? "bg-green-500"
                        : "bg-gray-300"
                    }`}
                  />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Entregue</p>
                  <p className="text-gray-600 text-sm">
                    {pedido.status === "ENTREGUE"
                      ? new Date(pedido.updatedAt).toLocaleString("pt-BR")
                      : "Aguardando"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

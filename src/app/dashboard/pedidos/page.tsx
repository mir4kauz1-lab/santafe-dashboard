"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Pedido {
  id: string;
  idCompleto: string;
  produto: string;
  imagem: string;
  status: string;
  statusColor: string;
  cliente: string;
  total: number;
  createdAt: string;
}

interface Stats {
  total: number;
  entregues: number;
  totalPedidos: number;
}

type StatusFilter =
  | "TODOS"
  | "PENDENTE"
  | "EM_ANDAMENTO"
  | "ENTREGUE"
  | "CANCELADO";

export default function PedidosPage() {
  const router = useRouter();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [pedidosFiltrados, setPedidosFiltrados] = useState<Pedido[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");
  const [statusFiltro, setStatusFiltro] = useState<StatusFilter>("TODOS");
  const [atualizando, setAtualizando] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [topProdutos, setTopProdutos] = useState<
    Array<{ nome: string; quantidade: number }>
  >([]);

  const loadPedidos = async () => {
    try {
      setErro(null);
      const res = await fetch("/api/pedidos");

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();

      if (data.success) {
        setPedidos(data.pedidos);
        setPedidosFiltrados(data.pedidos);
        setStats(data.stats);

        // Calcular top produtos a partir dos pedidos reais
        const produtosCount: Record<string, number> = {};

        data.pedidos.forEach((pedido: Pedido) => {
          // Assumindo que cada pedido tem informações sobre os produtos
          const produtoNome = pedido.produto || "Produto";
          produtosCount[produtoNome] = (produtosCount[produtoNome] || 0) + 1;
        });

        // Converter para array e ordenar
        const topProdutosArray = Object.entries(produtosCount)
          .map(([nome, quantidade]) => ({ nome, quantidade }))
          .sort((a, b) => b.quantidade - a.quantidade)
          .slice(0, 4);

        setTopProdutos(topProdutosArray);
      } else {
        setErro(data.message || "Erro ao carregar pedidos");
      }
    } catch (error) {
      console.error("Erro ao buscar pedidos:", error);
      setErro("Erro ao conectar com o servidor. Verifique sua conexão.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPedidos();
  }, []);

  useEffect(() => {
    let resultado = [...pedidos];

    // Filtro por busca
    if (busca) {
      resultado = resultado.filter(
        (p) =>
          p.cliente.toLowerCase().includes(busca.toLowerCase()) ||
          p.produto.toLowerCase().includes(busca.toLowerCase()) ||
          p.id.toLowerCase().includes(busca.toLowerCase())
      );
    }

    // Filtro por status
    if (statusFiltro !== "TODOS") {
      resultado = resultado.filter(
        (p) => p.status.toUpperCase().replace(" ", "_") === statusFiltro
      );
    }

    setPedidosFiltrados(resultado);
  }, [busca, statusFiltro, pedidos]);

  const atualizarStatus = async (idCompleto: string, novoStatus: string) => {
    setAtualizando(idCompleto);
    try {
      const res = await fetch(`/api/pedidos/${idCompleto}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: novoStatus }),
      });

      const data = await res.json();
      if (data.success) {
        await loadPedidos();
        alert("Status atualizado com sucesso!");
      } else {
        alert(data.message || "Erro ao atualizar status");
      }
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
      alert("Erro ao atualizar status");
    } finally {
      setAtualizando(null);
    }
  };

  const getProximoStatus = (statusAtual: string) => {
    switch (statusAtual.toUpperCase().replace(" ", "_")) {
      case "PENDENTE":
        return "EM_ANDAMENTO";
      case "EM_ANDAMENTO":
        return "ENTREGUE";
      default:
        return null;
    }
  };

  const getTextoProximoStatus = (statusAtual: string) => {
    switch (statusAtual.toUpperCase().replace(" ", "_")) {
      case "PENDENTE":
        return "Iniciar Separação";
      case "EM_ANDAMENTO":
        return "Marcar como Entregue";
      default:
        return null;
    }
  };

  const maxQuantidade =
    topProdutos.length > 0
      ? Math.max(...topProdutos.map((p) => p.quantidade))
      : 1;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  if (erro) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50 p-8">
        <div className="text-red-600 text-6xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Erro ao carregar pedidos
        </h2>
        <p className="text-gray-600 mb-6">{erro}</p>
        <button
          onClick={loadPedidos}
          className="px-6 py-3 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors"
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  return (
    <div className="p-8 min-h-screen bg-gray-50 overflow-x-hidden">
      {/* Header com Search */}
      <div className="flex items-center justify-between mb-8 gap-4">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar por cliente, produto ou pedido..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white rounded-lg border border-gray-200 focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all"
            />
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Title e Filtros */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Pedidos</h1>
        <div className="flex gap-2">
          <button
            onClick={() => setStatusFiltro("TODOS")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFiltro === "TODOS"
                ? "bg-violet-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setStatusFiltro("PENDENTE")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFiltro === "PENDENTE"
                ? "bg-yellow-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Pendentes
          </button>
          <button
            onClick={() => setStatusFiltro("EM_ANDAMENTO")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFiltro === "EM_ANDAMENTO"
                ? "bg-purple-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Em Andamento
          </button>
          <button
            onClick={() => setStatusFiltro("ENTREGUE")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              statusFiltro === "ENTREGUE"
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Entregues
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna Esquerda - Lista de Pedidos */}
        <div className="lg:col-span-2 space-y-4">
          {pedidosFiltrados.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center shadow-sm">
              <div className="text-6xl mb-4">📦</div>
              <p className="text-gray-500 text-lg">Nenhum pedido encontrado</p>
              {busca && (
                <p className="text-gray-400 text-sm mt-2">
                  Tente buscar com outros termos
                </p>
              )}
            </div>
          ) : (
            pedidosFiltrados.map((pedido) => {
              const proximoStatus = getProximoStatus(pedido.status);
              const textoProximo = getTextoProximoStatus(pedido.status);

              return (
                <div
                  key={pedido.idCompleto}
                  className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all border border-gray-100"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div
                      className="flex items-center gap-4 flex-1 cursor-pointer min-w-0"
                      onClick={() =>
                        router.push(`/dashboard/pedidos/${pedido.idCompleto}`)
                      }
                    >
                      <div className="text-5xl shrink-0">{pedido.imagem}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-gray-900 truncate">
                            Pedido #{pedido.id}
                          </h3>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${pedido.statusColor}`}
                          >
                            {pedido.status}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mt-1 truncate">
                          {pedido.cliente} • {pedido.produto}
                        </p>
                        <p className="text-violet-600 font-bold mt-1">
                          R$ {pedido.total.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {proximoStatus && textoProximo && (
                        <button
                          onClick={() =>
                            atualizarStatus(pedido.idCompleto, proximoStatus)
                          }
                          disabled={atualizando === pedido.idCompleto}
                          className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium whitespace-nowrap"
                        >
                          {atualizando === pedido.idCompleto ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mx-auto"></div>
                          ) : (
                            textoProximo
                          )}
                        </button>
                      )}
                      {pedido.status !== "Cancelado" &&
                        pedido.status !== "Entregue" && (
                          <button
                            onClick={() =>
                              atualizarStatus(pedido.idCompleto, "CANCELADO")
                            }
                            disabled={atualizando === pedido.idCompleto}
                            className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium whitespace-nowrap"
                          >
                            Cancelar
                          </button>
                        )}
                      <button
                        onClick={() =>
                          router.push(`/dashboard/pedidos/${pedido.idCompleto}`)
                        }
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors shrink-0"
                      >
                        <svg
                          className="w-5 h-5 text-gray-600"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 5l7 7-7 7"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Coluna Direita - Cards */}
        <div className="space-y-6">
          {/* Card Faturamento */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Faturamento
            </h2>
            <p className="text-4xl font-bold text-gray-900 mb-1">
              R$ {stats ? stats.total.toFixed(2) : "0,00"}
            </p>
            <p className="text-green-600 text-sm font-medium">
              {stats?.entregues} pedidos entregues
            </p>
            <p className="text-gray-600 text-sm mt-2">
              Total de {stats?.totalPedidos} pedidos
            </p>
          </div>

          {/* Card Vendas Mensais */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Vendas Mensais
            </h2>
            <div className="relative h-48">
              {/* Gráfico SVG simplificado */}
              <svg viewBox="0 0 300 150" className="w-full h-full">
                <defs>
                  <linearGradient
                    id="gradient"
                    x1="0%"
                    y1="0%"
                    x2="0%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.1" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0,120 L 30,100 L 60,90 L 90,60 L 120,50 L 150,30 L 180,40 L 210,50 L 240,70 L 270,90 L 300,100 L 300,150 L 0,150 Z"
                  fill="url(#gradient)"
                  stroke="#7C3AED"
                  strokeWidth="3"
                />
              </svg>
              {/* Labels dos meses */}
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>Jan</span>
                <span>Fev</span>
                <span>Mar</span>
                <span>Abr</span>
                <span>Mai</span>
                <span>Jun</span>
                <span>Dez</span>
              </div>
            </div>
          </div>

          {/* Card Top Produtos */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Top Produtos
            </h2>
            <div className="space-y-4">
              {topProdutos.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  Nenhum produto vendido ainda
                </p>
              ) : (
                topProdutos.map((produto, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-700 font-medium">
                        {produto.nome}
                      </span>
                      <span className="text-gray-500 text-sm">
                        {produto.quantidade}{" "}
                        {produto.quantidade === 1 ? "pedido" : "pedidos"}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div
                        className="bg-violet-600 h-2.5 rounded-full transition-all duration-500"
                        style={{
                          width: `${
                            (produto.quantidade / maxQuantidade) * 100
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

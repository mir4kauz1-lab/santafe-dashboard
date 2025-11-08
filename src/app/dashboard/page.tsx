"use client";

import { useEffect, useState } from "react";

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

export default function DashboardPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/pedidos")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setPedidos(data.pedidos);
          setStats(data.stats);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error("Erro ao buscar pedidos:", error);
        setLoading(false);
      });
  }, []);

  const topProdutos = [
    { nome: "Coca-Cola", valor: 100 },
    { nome: "Picanha", valor: 45 },
    { nome: "Pão Francês", valor: 40 },
    { nome: "Banana", valor: 25 },
  ];

  const maxValor = Math.max(...topProdutos.map((p) => p.valor));

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header com Search e Icons */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <input
              type="text"
              placeholder="Pesquisa"
              className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg border-0 focus:ring-2 focus:ring-violet-500 outline-none"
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
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-gray-100 rounded-lg">
            <svg
              className="w-6 h-6"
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
          </button>
          <button className="p-2 hover:bg-gray-100 rounded-lg">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Title */}
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Pedidos</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna Esquerda - Lista de Pedidos */}
        <div className="lg:col-span-2 space-y-4">
          {pedidos.map((pedido) => (
            <div
              key={pedido.id}
              className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="text-5xl">{pedido.imagem}</div>
                <div>
                  <h3 className="font-semibold text-gray-900">
                    Pedido #{pedido.id}
                  </h3>
                  <p className="text-gray-600">{pedido.produto}</p>
                </div>
              </div>
              <span
                className={`px-4 py-2 rounded-full text-sm font-medium ${pedido.statusColor}`}
              >
                {pedido.status}
              </span>
            </div>
          ))}
        </div>

        {/* Coluna Direita - Cards */}
        <div className="space-y-6">
          {/* Card Faturamento */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Faturamento
            </h2>
            <p className="text-4xl font-bold text-gray-900 mb-1">
              R${" "}
              {stats
                ? stats.total.toLocaleString("pt-BR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                : "0,00"}
            </p>
            <p className="text-green-600 text-sm font-medium">
              +12,5% neste mês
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
              {topProdutos.map((produto, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-700 font-medium">
                      {produto.nome}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className="bg-violet-600 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${(produto.valor / maxValor) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

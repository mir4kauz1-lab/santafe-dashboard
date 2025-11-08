"use client";

export default function ProdutosPage() {
  const produtos = [
    {
      id: 1,
      nome: "Coca-Cola 2L",
      categoria: "Bebidas",
      preco: 8.99,
      estoque: 150,
      imagem: "🥤",
    },
    {
      id: 2,
      nome: "Parigueti",
      categoria: "Bebidas",
      preco: 5.5,
      estoque: 80,
      imagem: "🍺",
    },
    {
      id: 3,
      nome: "Banana",
      categoria: "Frutas",
      preco: 4.99,
      estoque: 200,
      imagem: "🍌",
    },
    {
      id: 4,
      nome: "Pão Francês",
      categoria: "Padaria",
      preco: 0.5,
      estoque: 500,
      imagem: "🥐",
    },
    {
      id: 5,
      nome: "Picanha",
      categoria: "Carnes",
      preco: 45.9,
      estoque: 30,
      imagem: "🥩",
    },
    {
      id: 6,
      nome: "Leite",
      categoria: "Laticínios",
      preco: 4.5,
      estoque: 120,
      imagem: "🥛",
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Produtos</h1>
        <button className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl">
          + Adicionar Produto
        </button>
      </div>

      {/* Filtros */}
      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Buscar produtos..."
          className="flex-1 px-4 py-2 bg-white rounded-lg border border-gray-200 focus:ring-2 focus:ring-violet-500 outline-none"
        />
        <select className="px-4 py-2 bg-white rounded-lg border border-gray-200 focus:ring-2 focus:ring-violet-500 outline-none">
          <option>Todas Categorias</option>
          <option>Bebidas</option>
          <option>Frutas</option>
          <option>Padaria</option>
          <option>Carnes</option>
          <option>Laticínios</option>
        </select>
      </div>

      {/* Grid de Produtos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {produtos.map((produto) => (
          <div
            key={produto.id}
            className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all"
          >
            <div className="text-6xl mb-4 text-center">{produto.imagem}</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {produto.nome}
            </h3>
            <p className="text-sm text-gray-500 mb-4">{produto.categoria}</p>
            <div className="flex items-center justify-between mb-4">
              <span className="text-2xl font-bold text-violet-600">
                R$ {produto.preco.toFixed(2)}
              </span>
              <span className="text-sm text-gray-600">
                Estoque:{" "}
                <span className="font-semibold">{produto.estoque}</span>
              </span>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 bg-violet-100 hover:bg-violet-200 text-violet-600 py-2 rounded-lg font-medium transition-all">
                Editar
              </button>
              <button className="flex-1 bg-red-100 hover:bg-red-200 text-red-600 py-2 rounded-lg font-medium transition-all">
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

interface Produto {
  id: string;
  nome: string;
  descricao: string | null;
  preco: number | string;
  estoque: number;
  imagem: string | null;
  ativo: boolean;
  categoria: {
    id: string;
    nome: string;
  };
}

interface Categoria {
  id: string;
  nome: string;
}

export default function ProdutosPage() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProduto, setEditingProduto] = useState<Produto | null>(null);

  // Form states
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [estoque, setEstoque] = useState("");
  const [imagem, setImagem] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProdutos();
    loadCategorias();
  }, []);

  const loadProdutos = async () => {
    try {
      const response = await fetch("/api/produtos");
      const data = await response.json();
      if (data.success) {
        setProdutos(data.produtos);
      }
      setLoading(false);
    } catch (error) {
      console.error("Erro ao buscar produtos:", error);
      setError("Erro ao carregar produtos");
      setLoading(false);
    }
  };

  const loadCategorias = async () => {
    try {
      const response = await fetch("/api/categorias");
      const data = await response.json();
      if (data.success) {
        setCategorias(data.categorias);
      }
    } catch (error) {
      console.error("Erro ao buscar categorias:", error);
    }
  };

  const handleNovoProduto = () => {
    setEditingProduto(null);
    setNome("");
    setDescricao("");
    setPreco("");
    setEstoque("");
    setImagem("");
    setCategoriaId("");
    setShowModal(true);
  };

  const handleEditProduto = (produto: Produto) => {
    setEditingProduto(produto);
    setNome(produto.nome);
    setDescricao(produto.descricao || "");
    setPreco(String(produto.preco));
    setEstoque(String(produto.estoque));
    setImagem(produto.imagem || "");
    setCategoriaId(produto.categoria.id);
    setShowModal(true);
  };

  const handleSaveProduto = async () => {
    if (!nome || !preco || !categoriaId) {
      alert("Preencha os campos obrigatórios");
      return;
    }

    setSaving(true);

    try {
      const url = editingProduto ? "/api/produtos" : "/api/produtos";
      const method = editingProduto ? "PUT" : "POST";

      const body = editingProduto
        ? {
            id: editingProduto.id,
            nome,
            descricao,
            preco,
            estoque,
            imagem,
            categoriaId,
          }
        : { nome, descricao, preco, estoque, imagem, categoriaId };

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (data.success) {
        setShowModal(false);
        loadProdutos();
        alert(data.message);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Erro ao salvar produto:", error);
      alert("Erro ao salvar produto");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduto = async (id: string) => {
    if (!confirm("Tem certeza que deseja remover este produto?")) return;

    try {
      const response = await fetch(`/api/produtos?id=${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        loadProdutos();
        alert(data.message);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error("Erro ao deletar produto:", error);
      alert("Erro ao deletar produto");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="text-red-500 text-xl mb-4">⚠️ {error}</div>
          <button
            onClick={() => window.location.reload()}
            className="bg-violet-600 text-white px-6 py-2 rounded-lg"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Produtos</h1>
        <button
          onClick={handleNovoProduto}
          className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
        >
          + Adicionar Produto
        </button>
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
            <p className="text-sm text-gray-500 mb-4">
              {produto.categoria.nome}
            </p>
            <div className="flex items-center justify-between mb-4">
              <span className="text-2xl font-bold text-violet-600">
                R${" "}
                {typeof produto.preco === "number"
                  ? produto.preco.toFixed(2)
                  : parseFloat(produto.preco).toFixed(2)}
              </span>
              <span className="text-sm text-gray-600">
                Estoque:{" "}
                <span className="font-semibold">{produto.estoque}</span>
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleEditProduto(produto)}
                className="flex-1 bg-violet-100 hover:bg-violet-200 text-violet-600 py-2 rounded-lg font-medium transition-all"
              >
                Editar
              </button>
              <button
                onClick={() => handleDeleteProduto(produto.id)}
                className="flex-1 bg-red-100 hover:bg-red-200 text-red-600 py-2 rounded-lg font-medium transition-all"
              >
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingProduto ? "Editar Produto" : "Novo Produto"}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Nome *
                </label>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                  placeholder="Ex: Coca-Cola 2L"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Descrição
                </label>
                <textarea
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                  rows={3}
                  placeholder="Descrição do produto"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Preço (R$) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={preco}
                    onChange={(e) => setPreco(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Estoque
                  </label>
                  <input
                    type="number"
                    value={estoque}
                    onChange={(e) => setEstoque(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Categoria *
                </label>
                <select
                  value={categoriaId}
                  onChange={(e) => setCategoriaId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                >
                  <option value="">Selecione uma categoria</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Emoji/Imagem
                </label>
                <input
                  type="text"
                  value={imagem}
                  onChange={(e) => setImagem(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 outline-none"
                  placeholder="🍕 Cole um emoji ou URL"
                />
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold transition-all"
                disabled={saving}
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveProduto}
                className="flex-1 bg-violet-600 hover:bg-violet-700 text-white py-3 rounded-lg font-semibold transition-all disabled:bg-violet-400"
                disabled={saving}
              >
                {saving ? "Salvando..." : "Salvar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

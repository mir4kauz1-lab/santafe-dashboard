"use client";

export default function ClientesPage() {
  const clientes = [
    {
      id: 1,
      nome: "João Silva",
      email: "joao@email.com",
      telefone: "(11) 98765-4321",
      pedidos: 15,
      total: "R$ 1.250,00",
    },
    {
      id: 2,
      nome: "Maria Santos",
      email: "maria@email.com",
      telefone: "(11) 98765-4322",
      pedidos: 23,
      total: "R$ 2.100,00",
    },
    {
      id: 3,
      nome: "Pedro Oliveira",
      email: "pedro@email.com",
      telefone: "(11) 98765-4323",
      pedidos: 8,
      total: "R$ 680,00",
    },
    {
      id: 4,
      nome: "Ana Costa",
      email: "ana@email.com",
      telefone: "(11) 98765-4324",
      pedidos: 31,
      total: "R$ 3.450,00",
    },
    {
      id: 5,
      nome: "Carlos Souza",
      email: "carlos@email.com",
      telefone: "(11) 98765-4325",
      pedidos: 12,
      total: "R$ 950,00",
    },
  ];

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Clientes</h1>
        <button className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl">
          + Adicionar Cliente
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Buscar clientes..."
          className="w-full max-w-md px-4 py-2 bg-white rounded-lg border border-gray-200 focus:ring-2 focus:ring-violet-500 outline-none"
        />
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <p className="text-gray-600 mb-2">Total de Clientes</p>
          <p className="text-4xl font-bold text-gray-900">{clientes.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <p className="text-gray-600 mb-2">Pedidos Totais</p>
          <p className="text-4xl font-bold text-gray-900">
            {clientes.reduce((acc, c) => acc + c.pedidos, 0)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <p className="text-gray-600 mb-2">Cliente Destaque</p>
          <p className="text-2xl font-bold text-violet-600">Ana Costa</p>
          <p className="text-sm text-gray-500">31 pedidos</p>
        </div>
      </div>

      {/* Tabela de Clientes */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Nome
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Email
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Telefone
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Pedidos
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Total Gasto
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {clientes.map((cliente) => (
              <tr
                key={cliente.id}
                className="hover:bg-gray-50 transition-colors"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center">
                      <span className="text-violet-600 font-semibold">
                        {cliente.nome.charAt(0)}
                      </span>
                    </div>
                    <span className="font-medium text-gray-900">
                      {cliente.nome}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-600">{cliente.email}</td>
                <td className="px-6 py-4 text-gray-600">{cliente.telefone}</td>
                <td className="px-6 py-4">
                  <span className="bg-violet-100 text-violet-700 px-3 py-1 rounded-full text-sm font-medium">
                    {cliente.pedidos}
                  </span>
                </td>
                <td className="px-6 py-4 font-semibold text-gray-900">
                  {cliente.total}
                </td>
                <td className="px-6 py-4">
                  <button className="text-violet-600 hover:text-violet-700 font-medium">
                    Ver Detalhes
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

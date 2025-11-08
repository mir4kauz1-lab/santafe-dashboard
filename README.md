# 🛒 SantaFé Supermercado - Dashboard Administrativo

Sistema de gerenciamento administrativo para o SantaFé Supermercado, desenvolvido com Next.js 16, TailwindCSS 4, Prisma e PostgreSQL (Neon).

## 🎨 Funcionalidades

- **Login**: Página de autenticação com design moderno e responsivo
- **Dashboard de Pedidos**: Visualização de pedidos com status, faturamento, gráfico de vendas mensais e top produtos
- **Gestão de Produtos**: Listagem, cadastro e edição de produtos
- **Gestão de Clientes**: Lista completa de clientes com histórico de pedidos
- **Sidebar de Navegação**: Menu lateral com navegação entre as páginas
- **🆕 Banco de Dados**: Integração completa com PostgreSQL via Prisma ORM
- **🆕 APIs REST**: Endpoints para produtos, clientes e pedidos

## 🗄️ Banco de Dados

O projeto utiliza **PostgreSQL** hospedado no **Neon** (cloud) com **Prisma ORM** para gerenciamento de dados.

### Models Implementados:

- **Usuario** - Usuários admin/staff
- **Cliente** - Clientes do supermercado
- **Categoria** - Categorias de produtos
- **Produto** - Produtos do estoque
- **Pedido** - Pedidos realizados
- **ItemPedido** - Itens de cada pedido

📖 **Guia completo**: Veja [DATABASE_SETUP.md](./DATABASE_SETUP.md)

## 🚀 Como Executar

### Pré-requisitos

- Node.js 18+ instalado
- npm, yarn, pnpm ou bun

### Instalação

1. Navegue até a pasta do projeto:

```bash
cd mercadinho-desktop
```

2. Instale as dependências:

```bash
npm install
# ou
yarn install
```

3. Execute o servidor de desenvolvimento:

```bash
npm run dev
# ou
yarn dev
```

4. Abra o navegador e acesse:

```
http://localhost:3000
```

## 📁 Estrutura do Projeto

```
mercadinho-desktop/
├── prisma/
│   ├── schema.prisma           # Schema do banco de dados
│   └── migrations/             # Migrations do Prisma
├── src/
│   ├── app/
│   │   ├── api/                # APIs REST
│   │   │   ├── test-db/        # Testa conexão com banco
│   │   │   ├── seed/           # Popula banco com dados
│   │   │   ├── produtos/       # API de produtos
│   │   │   ├── clientes/       # API de clientes
│   │   │   └── pedidos/        # API de pedidos
│   │   ├── login/              # Página de login
│   │   ├── dashboard/          # Dashboard principal
│   │   │   ├── pedidos/        # Página de pedidos
│   │   │   ├── produtos/       # Página de produtos
│   │   │   └── clientes/       # Página de clientes
│   │   ├── layout.tsx          # Layout principal
│   │   └── page.tsx            # Página inicial
│   ├── components/
│   │   └── Sidebar.tsx         # Componente de menu lateral
│   ├── lib/
│   │   └── prisma.ts           # Cliente Prisma configurado
│   └── app/
│       └── globals.css         # Estilos globais
├── .env                        # Variáveis de ambiente (DATABASE_URL)
├── test-database.html          # Ferramenta de teste do banco
├── package.json
├── DATABASE_SETUP.md           # Guia completo do banco
└── README.md
```

## 🎨 Design

O design segue a identidade visual do SantaFé Supermercado com:

- **Cor Principal**: Roxo/Violeta (#7C3AED)
- **Tipografia**: Geist Sans (Sistema)
- **Componentes**: Cards arredondados, sombras suaves, transições suaves

## 🔑 Fluxo de Navegação

1. **Página Inicial** → Redireciona para `/login`
2. **Login** → Após autenticação → `/dashboard` → Redireciona para `/dashboard/pedidos`
3. **Dashboard** contém:
   - Início (dashboard principal)
   - Produtos
   - Pedidos
   - Clientes

## 📊 Páginas

### Login (`/login`)

- Formulário de autenticação
- Campos: email e senha
- Link para cadastro
- Opção "Esqueceu a senha"

### Dashboard - Pedidos (`/dashboard/pedidos`)

- Lista de pedidos com status (Entregue, Em andamento, Cancelado)
- Card de faturamento com crescimento percentual
- Gráfico de vendas mensais
- Top produtos mais vendidos

### Dashboard - Produtos (`/dashboard/produtos`)

- Grid de produtos com imagem, nome, categoria, preço e estoque
- Busca e filtros por categoria
- Botões de editar e excluir

### Dashboard - Clientes (`/dashboard/clientes`)

- Tabela completa de clientes
- Informações: nome, email, telefone, número de pedidos e total gasto
- Estatísticas gerais

## 🛠️ Tecnologias

- **Next.js 16.0.1** - Framework React
- **React 19.2.0** - Biblioteca UI
- **TypeScript** - Tipagem estática
- **TailwindCSS 4** - Estilização
- **Prisma 6.19.0** - ORM para banco de dados
- **PostgreSQL (Neon)** - Banco de dados na nuvem
- **ESLint** - Linting

## 🔌 APIs Disponíveis

- `GET /api/test-db` - Testa conexão com banco de dados
- `POST /api/seed` - Popula banco com dados de exemplo
- `GET /api/produtos` - Lista todos os produtos
- `GET /api/clientes` - Lista todos os clientes
- `GET /api/pedidos` - Lista todos os pedidos

## 📝 Scripts Disponíveis

```bash
npm run dev      # Inicia o servidor de desenvolvimento
npm run build    # Cria build de produção
npm run start    # Inicia servidor de produção
npm run lint     # Executa linting
```

### 🗄️ Scripts do Prisma

```bash
npx prisma studio            # Abre interface visual do banco
npx prisma migrate dev       # Cria nova migration
npx prisma migrate reset     # Reseta banco de dados
npx prisma generate          # Gera Prisma Client
```

## 🔮 Próximos Passos

- [ ] Integração com API backend
- [ ] Autenticação real (JWT, OAuth)
- [ ] Sistema de gerenciamento de estoque
- [ ] Relatórios e analytics avançados
- [ ] Notificações em tempo real
- [ ] Exportação de dados (PDF, Excel)
- [ ] Modo escuro
- [ ] PWA (Progressive Web App)

## 👨‍💻 Desenvolvimento

Desenvolvido para o SantaFé Supermercado

---

**Versão**: 1.0.0  
**Última atualização**: Novembro 2025

# 🗄️ Guia de Configuração do Banco de Dados - Prisma + PostgreSQL (Neon)

## ✅ Configuração Concluída

### 📋 O que foi feito:

1. **Instalação do Prisma**

   - ✅ `prisma` e `@prisma/client` instalados

2. **Configuração do Banco de Dados**

   - ✅ Arquivo `.env` criado com DATABASE_URL
   - ✅ Schema do Prisma configurado (`prisma/schema.prisma`)
   - ✅ Migrations executadas (tabelas criadas no banco)

3. **Models Criados**:

   - ✅ **Usuario** - Usuários admin/staff do sistema
   - ✅ **Cliente** - Clientes do supermercado
   - ✅ **Categoria** - Categorias de produtos
   - ✅ **Produto** - Produtos do estoque
   - ✅ **Pedido** - Pedidos realizados
   - ✅ **ItemPedido** - Itens de cada pedido
   - ✅ **StatusPedido** (Enum) - PENDENTE, EM_ANDAMENTO, ENTREGUE, CANCELADO

4. **APIs REST Criadas**:

   - ✅ `GET /api/test-db` - Testa conexão com banco
   - ✅ `POST /api/seed` - Popula banco com dados de exemplo
   - ✅ `GET /api/produtos` - Lista todos os produtos
   - ✅ `GET /api/clientes` - Lista todos os clientes
   - ✅ `GET /api/pedidos` - Lista todos os pedidos

5. **Páginas Atualizadas**:
   - ✅ Dashboard de Pedidos busca dados do banco
   - ✅ Página de Produtos busca dados do banco
   - ✅ Página de Clientes busca dados do banco

## 🚀 Como Testar

### 1️⃣ Testar Conexão com Banco

Abra no navegador:

```
http://localhost:3000/api/test-db
```

Você deverá ver:

```json
{
  "success": true,
  "message": "Conexão com banco de dados estabelecida!",
  "stats": {
    "clientes": 0,
    "produtos": 0,
    "pedidos": 0,
    "categorias": 0
  }
}
```

### 2️⃣ Popular Banco com Dados de Exemplo

Faça uma requisição POST para criar dados:

**Opção 1 - Pelo navegador (abra o console e execute):**

```javascript
fetch("http://localhost:3000/api/seed", { method: "POST" })
  .then((res) => res.json())
  .then((data) => console.log(data));
```

**Opção 2 - Pelo PowerShell:**

```powershell
Invoke-WebRequest -Uri "http://localhost:3000/api/seed" -Method POST
```

**Opção 3 - Criar arquivo HTML de teste:**
Crie um arquivo `test-seed.html`:

```html
<!DOCTYPE html>
<html>
  <head>
    <title>Seed Database</title>
  </head>
  <body>
    <button onclick="seed()">Popular Banco de Dados</button>
    <pre id="result"></pre>

    <script>
      async function seed() {
        const response = await fetch("http://localhost:3000/api/seed", {
          method: "POST",
        });
        const data = await response.json();
        document.getElementById("result").textContent = JSON.stringify(
          data,
          null,
          2
        );
      }
    </script>
  </body>
</html>
```

Você deverá ver:

```json
{
  "success": true,
  "message": "Dados de exemplo criados com sucesso!",
  "created": {
    "categorias": 5,
    "produtos": 6,
    "clientes": 5
  }
}
```

### 3️⃣ Verificar Dados nas Páginas

Após popular o banco, acesse:

- **Pedidos**: `http://localhost:3000/dashboard/pedidos`
- **Produtos**: `http://localhost:3000/dashboard/produtos`
- **Clientes**: `http://localhost:3000/dashboard/clientes`

## 📊 Estrutura do Banco de Dados

### Tabelas Criadas:

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  usuarios   │     │  categorias  │     │  clientes   │
├─────────────┤     ├──────────────┤     ├─────────────┤
│ id          │     │ id           │     │ id          │
│ nome        │     │ nome         │     │ nome        │
│ email       │     │ descricao    │     │ email       │
│ senha       │     └──────────────┘     │ telefone    │
│ role        │            │             │ cpf         │
└─────────────┘            │             └─────────────┘
                           │                    │
                     ┌─────▼──────┐            │
                     │  produtos  │            │
                     ├────────────┤            │
                     │ id         │            │
                     │ nome       │            │
                     │ preco      │            │
                     │ estoque    │            │
                     │ categoriaId│            │
                     └────────────┘            │
                           │                    │
                           │                    │
                     ┌─────▼──────┐      ┌─────▼─────┐
                     │itens_pedido│◄─────┤  pedidos  │
                     ├────────────┤      ├───────────┤
                     │ id         │      │ id        │
                     │ pedidoId   │      │ clienteId │
                     │ produtoId  │      │ status    │
                     │ quantidade │      │ total     │
                     │ precoUnit  │      └───────────┘
                     │ subtotal   │
                     └────────────┘
```

## 🛠️ Comandos Úteis do Prisma

### Ver Banco de Dados no Prisma Studio

```powershell
cd c:\Users\luima\Documents\santafe\mercadinho\mercadinho-desktop
npx prisma studio
```

Isso abrirá uma interface visual em `http://localhost:5555`

### Atualizar Schema do Banco

Se você modificar o `schema.prisma`:

```powershell
npx prisma migrate dev --name nome_da_migration
```

### Resetar Banco de Dados

⚠️ **CUIDADO**: Isso apaga todos os dados!

```powershell
npx prisma migrate reset
```

### Gerar Cliente Prisma

Se der erro de tipos:

```powershell
npx prisma generate
```

## 📝 Exemplo de Uso no Código

### Buscar todos os produtos:

```typescript
import prisma from "@/lib/prisma";

const produtos = await prisma.produto.findMany({
  include: {
    categoria: true,
  },
});
```

### Criar um novo pedido:

```typescript
const pedido = await prisma.pedido.create({
  data: {
    clienteId: "cliente-id",
    status: "PENDENTE",
    total: 100.5,
    itens: {
      create: [
        {
          produtoId: "produto-id",
          quantidade: 2,
          precoUnit: 50.25,
          subtotal: 100.5,
        },
      ],
    },
  },
});
```

### Buscar pedidos com relacionamentos:

```typescript
const pedidos = await prisma.pedido.findMany({
  include: {
    cliente: true,
    itens: {
      include: {
        produto: true,
      },
    },
  },
});
```

## 🔐 Segurança

⚠️ **IMPORTANTE**: O arquivo `.env` contém credenciais sensíveis!

- ✅ Arquivo `.env` está no `.gitignore`
- ✅ Nunca commite o arquivo `.env` no Git
- ✅ Use variáveis de ambiente em produção

## 📚 Documentação

- [Prisma Docs](https://www.prisma.io/docs)
- [Neon Database](https://neon.tech/docs)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)

---

## ✅ Status Atual

- ✅ Banco de dados conectado
- ✅ Tabelas criadas
- ⏳ Dados de exemplo (execute `/api/seed`)
- ✅ APIs funcionando
- ✅ Frontend integrado

**Próximo passo**: Execute o seed para popular o banco com dados de teste!

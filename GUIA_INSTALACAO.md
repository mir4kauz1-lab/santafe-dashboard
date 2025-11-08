# 🚀 Guia Rápido de Instalação - SantaFé Supermercado

## Passos para Rodar o Projeto

### 1️⃣ Abrir o Terminal no Diretório do Projeto

Navegue até a pasta do projeto desktop:

```powershell
cd c:\Users\luima\Documents\santafe\mercadinho\mercadinho-desktop
```

### 2️⃣ Instalar Dependências

Execute o comando para instalar todas as dependências necessárias:

```powershell
npm install
```

### 3️⃣ Iniciar o Servidor de Desenvolvimento

Execute o projeto em modo de desenvolvimento:

```powershell
npm run dev
```

### 4️⃣ Acessar no Navegador

Abra seu navegador e acesse:

```
http://localhost:3000
```

## 📱 Páginas Disponíveis

- **Login**: `http://localhost:3000/login`
- **Dashboard - Pedidos**: `http://localhost:3000/dashboard/pedidos`
- **Dashboard - Produtos**: `http://localhost:3000/dashboard/produtos`
- **Dashboard - Clientes**: `http://localhost:3000/dashboard/clientes`

## ✅ Estrutura Criada

✓ Página de Login com design roxo SantaFé
✓ Sidebar de navegação
✓ Dashboard de Pedidos (igual à imagem fornecida)

- Lista de pedidos com status
- Card de faturamento
- Gráfico de vendas mensais
- Top produtos
  ✓ Página de Produtos
  ✓ Página de Clientes

## 🎨 Cores do Tema

- **Roxo Principal**: `#7C3AED` (violet-600)
- **Roxo Escuro**: `#6D28D9` (violet-700)
- **Roxo Claro**: `#A78BFA` (violet-400)

## 📝 Notas

- O projeto usa Next.js 16 com App Router
- TailwindCSS 4 para estilização
- TypeScript para tipagem
- Todas as páginas são responsivas

## ❓ Problemas Comuns

**Erro de porta ocupada?**
Se a porta 3000 estiver ocupada, você pode especificar outra:

```powershell
npm run dev -- -p 3001
```

**Erro de dependências?**
Limpe o cache e reinstale:

```powershell
rm -rf node_modules
rm package-lock.json
npm install
```

---

**Pronto! Agora você pode acessar o dashboard do SantaFé Supermercado! 🎉**

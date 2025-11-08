# ⚡ Início Rápido - SantaFé Supermercado

## 🚀 3 Passos para Começar

### 1️⃣ Iniciar o Servidor

```powershell
cd c:\Users\luima\Documents\santafe\mercadinho\mercadinho-desktop
npm run dev
```

### 2️⃣ Popular o Banco de Dados

Abra no navegador: `test-database.html`
Clique em: **"🌱 Popular Banco"**

### 3️⃣ Acessar o Dashboard

Abra: http://localhost:3000

---

## 📍 Links Rápidos

- **Login**: http://localhost:3000/login
- **Dashboard**: http://localhost:3000/dashboard/pedidos
- **Produtos**: http://localhost:3000/dashboard/produtos
- **Clientes**: http://localhost:3000/dashboard/clientes

---

## 🛠️ Comandos Úteis

### Ver Banco no Prisma Studio:

```powershell
npx prisma studio
```

Abre em: http://localhost:5555

### Resetar Banco (cuidado!):

```powershell
npx prisma migrate reset
```

---

## 📚 Documentação

- **README.md** - Visão geral
- **DATABASE_SETUP.md** - Guia do banco de dados
- **RESUMO_COMPLETO.md** - Todas as funcionalidades

---

## ✅ Checklist de Verificação

- [ ] Servidor rodando em `localhost:3000`
- [ ] Banco de dados populado (via test-database.html)
- [ ] Dashboard abre e mostra dados
- [ ] Produtos listados na página de produtos
- [ ] Clientes listados na página de clientes
- [ ] Pedidos aparecem com status correto

---

## ❓ Problemas Comuns

**Porta 3000 ocupada?**

```powershell
npm run dev -- -p 3001
```

**Erro no Prisma?**

```powershell
npx prisma generate
```

**Banco vazio?**
Execute o seed novamente via `test-database.html`

---

**Tudo pronto! Comece a usar o sistema! 🎉**

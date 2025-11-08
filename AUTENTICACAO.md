# 🔐 Sistema de Autenticação - SantaFé Supermercado

## ✅ Configuração Concluída

### 🎯 O que foi implementado:

1. **Usuário Admin no Seed**

   - ✅ Criado automaticamente ao popular o banco
   - ✅ Email: `admin@santafe.com`
   - ✅ Senha: `admin123`

2. **API de Login**

   - ✅ `POST /api/auth/login` - Autentica usuário
   - ✅ Validação de credenciais
   - ✅ Retorna dados do usuário

3. **Página de Login Atualizada**
   - ✅ Integração com API
   - ✅ Loading state
   - ✅ Mensagens de erro
   - ✅ Credenciais de teste visíveis

---

## 🚀 Como Usar

### 1️⃣ Popular o Banco com Usuário Admin

**Opção 1 - Arquivo HTML:**
Abra `test-database.html` e clique em **"🌱 Popular Banco"**

**Opção 2 - Console do navegador:**

```javascript
fetch("http://localhost:3000/api/seed", { method: "POST" })
  .then((res) => res.json())
  .then((data) => console.log(data));
```

Você verá a resposta:

```json
{
  "success": true,
  "message": "Dados de exemplo criados com sucesso!",
  "created": {
    "usuario": "admin@santafe.com",
    "categorias": 5,
    "produtos": 6,
    "clientes": 5
  },
  "credentials": {
    "email": "admin@santafe.com",
    "senha": "admin123"
  }
}
```

### 2️⃣ Fazer Login

1. Acesse: `http://localhost:3000/login`
2. Use as credenciais:
   - **Email:** `admin@santafe.com`
   - **Senha:** `admin123`
3. Clique em **"Entrar"**
4. Você será redirecionado para o dashboard

---

## 🔌 API de Autenticação

### Endpoint: POST /api/auth/login

**Request:**

```json
{
  "email": "admin@santafe.com",
  "senha": "admin123"
}
```

**Response (Sucesso):**

```json
{
  "success": true,
  "message": "Login realizado com sucesso!",
  "user": {
    "id": "cuid-do-usuario",
    "nome": "Administrador",
    "email": "admin@santafe.com",
    "role": "admin"
  }
}
```

**Response (Erro - Usuário não encontrado):**

```json
{
  "success": false,
  "message": "Usuário não encontrado"
}
```

**Response (Erro - Senha incorreta):**

```json
{
  "success": false,
  "message": "Senha incorreta"
}
```

---

## 📊 Estrutura do Usuário no Banco

```typescript
model Usuario {
  id        String   @id @default(cuid())
  nome      String
  email     String   @unique
  senha     String
  role      String   @default("admin") // admin, staff
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("usuarios")
}
```

---

## 🔒 Dados do Usuário Admin

| Campo | Valor             |
| ----- | ----------------- |
| Nome  | Administrador     |
| Email | admin@santafe.com |
| Senha | admin123          |
| Role  | admin             |

---

## 💾 LocalStorage

Após login bem-sucedido, os dados do usuário são salvos no localStorage:

```javascript
localStorage.setItem(
  "user",
  JSON.stringify({
    id: "cuid-do-usuario",
    nome: "Administrador",
    email: "admin@santafe.com",
    role: "admin",
  })
);
```

Para acessar em qualquer página:

```javascript
const user = JSON.parse(localStorage.getItem("user") || "{}");
console.log(user.nome); // "Administrador"
```

---

## 🧪 Testar Login via API

### Usando Fetch (Console do navegador):

```javascript
fetch("http://localhost:3000/api/auth/login", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    email: "admin@santafe.com",
    senha: "admin123",
  }),
})
  .then((res) => res.json())
  .then((data) => console.log(data));
```

### Usando PowerShell:

```powershell
$body = @{
    email = "admin@santafe.com"
    senha = "admin123"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:3000/api/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body
```

---

## ⚠️ IMPORTANTE - Segurança

### 🔴 Para Desenvolvimento:

A senha está armazenada em **texto simples** no banco de dados. Isso é adequado apenas para desenvolvimento e testes.

### 🟢 Para Produção:

**NUNCA** armazene senhas em texto simples! Use criptografia:

1. **Instale bcrypt:**

```bash
npm install bcrypt
npm install --save-dev @types/bcrypt
```

2. **Ao criar usuário (seed):**

```typescript
import bcrypt from "bcrypt";

const hashedPassword = await bcrypt.hash("admin123", 10);

const admin = await prisma.usuario.create({
  data: {
    nome: "Administrador",
    email: "admin@santafe.com",
    senha: hashedPassword, // Senha criptografada
    role: "admin",
  },
});
```

3. **Ao fazer login:**

```typescript
import bcrypt from "bcrypt";

// Comparar senha
const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

if (!senhaCorreta) {
  return NextResponse.json(
    {
      success: false,
      message: "Senha incorreta",
    },
    { status: 401 }
  );
}
```

---

## 🎯 Fluxo de Autenticação

```
1. Usuário acessa /login
   ↓
2. Digita email e senha
   ↓
3. Click em "Entrar"
   ↓
4. POST /api/auth/login
   ↓
5. API valida no banco de dados
   ↓
6. Se válido: retorna dados do usuário
   ↓
7. Dados salvos no localStorage
   ↓
8. Redirect para /dashboard
```

---

## 📱 Estados da Página de Login

1. **Normal** - Formulário pronto para preenchimento
2. **Loading** - Mostra spinner enquanto faz login
3. **Erro** - Exibe mensagem de erro em vermelho
4. **Sucesso** - Redireciona para dashboard

---

## 🔧 Personalização

### Adicionar novos usuários:

Você pode criar uma API para registro ou adicionar diretamente no banco:

```typescript
// POST /api/auth/register
const novoUsuario = await prisma.usuario.create({
  data: {
    nome: "Novo Usuário",
    email: "usuario@email.com",
    senha: "senha123", // Use bcrypt em produção!
    role: "staff", // ou "admin"
  },
});
```

### Verificar se usuário está logado:

Crie um componente ou middleware para proteger rotas:

```typescript
// components/ProtectedRoute.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProtectedRoute({ children }) {
  const router = useRouter();

  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      router.push("/login");
    }
  }, [router]);

  return <>{children}</>;
}
```

---

## ✅ Checklist de Testes

- [ ] Banco populado com usuário admin
- [ ] Login com credenciais corretas funciona
- [ ] Login com email errado mostra erro
- [ ] Login com senha errada mostra erro
- [ ] Usuário é redirecionado para dashboard após login
- [ ] Dados do usuário salvos no localStorage
- [ ] Loading aparece durante login

---

## 📚 Próximos Passos

1. **Implementar Logout**

   - Limpar localStorage
   - Redirecionar para /login

2. **Proteger Rotas**

   - Middleware de autenticação
   - Redirect automático se não logado

3. **JWT Tokens**

   - Implementar tokens de sessão
   - Refresh tokens

4. **Recuperação de Senha**

   - Email com link de reset
   - Página de nova senha

5. **Permissões por Role**
   - Admin: acesso total
   - Staff: acesso limitado

---

**🎉 Sistema de Autenticação Funcional!**

**Credenciais de Teste:**

- Email: `admin@santafe.com`
- Senha: `admin123`

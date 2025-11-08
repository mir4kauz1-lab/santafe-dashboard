# 📱 API de Clientes - App Mobile SantaFé

Documentação completa das APIs para autenticação e gerenciamento de clientes do aplicativo mobile.

## 🔐 Autenticação

### 1. Cadastro de Cliente

**Endpoint:** `POST /api/clientes/register`

**Descrição:** Cria uma nova conta de cliente para o app mobile.

**Body:**

```json
{
  "nome": "João Silva",
  "email": "joao@email.com",
  "senha": "senha123",
  "telefone": "(11) 98765-4321", // Opcional
  "endereco": "Rua ABC, 123" // Opcional
}
```

**Resposta de Sucesso (201):**

```json
{
  "success": true,
  "message": "Cadastro realizado com sucesso!",
  "cliente": {
    "id": "cmhqs3zmp0001iqfwkdn2h1pl",
    "nome": "João Silva",
    "email": "joao@email.com",
    "telefone": "(11) 98765-4321",
    "endereco": "Rua ABC, 123",
    "createdAt": "2025-11-08T10:30:00.000Z"
  }
}
```

**Erros Possíveis:**

- `400` - Campos obrigatórios faltando
- `400` - Email inválido
- `400` - Senha muito curta (mínimo 6 caracteres)
- `409` - Email já cadastrado
- `500` - Erro no servidor

---

### 2. Login de Cliente

**Endpoint:** `POST /api/clientes/login`

**Descrição:** Autentica um cliente no app mobile.

**Body:**

```json
{
  "email": "joao@email.com",
  "senha": "senha123"
}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "message": "Login realizado com sucesso!",
  "cliente": {
    "id": "cmhqs3zmp0001iqfwkdn2h1pl",
    "nome": "João Silva",
    "email": "joao@email.com",
    "telefone": "(11) 98765-4321",
    "endereco": "Rua ABC, 123",
    "createdAt": "2025-11-08T10:30:00.000Z"
  }
}
```

**Erros Possíveis:**

- `400` - Email ou senha faltando
- `401` - Email ou senha incorretos
- `401` - Cliente sem senha cadastrada
- `500` - Erro no servidor

---

### 3. Validar Email

**Endpoint:** `POST /api/clientes/validate`

**Descrição:** Verifica se um email já está cadastrado (útil para validação no formulário).

**Body:**

```json
{
  "email": "joao@email.com"
}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "exists": true,
  "message": "Email já cadastrado"
}
```

ou

```json
{
  "success": true,
  "exists": false,
  "message": "Email disponível"
}
```

---

## 👤 Perfil do Cliente

### 4. Buscar Perfil

**Endpoint:** `GET /api/clientes/profile?id={clienteId}`

**Descrição:** Busca os dados do perfil do cliente.

**Query Params:**

- `id` (obrigatório): ID do cliente

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "cliente": {
    "id": "cmhqs3zmp0001iqfwkdn2h1pl",
    "nome": "João Silva",
    "email": "joao@email.com",
    "telefone": "(11) 98765-4321",
    "endereco": "Rua ABC, 123",
    "createdAt": "2025-11-08T10:30:00.000Z",
    "updatedAt": "2025-11-08T10:30:00.000Z"
  }
}
```

**Erros Possíveis:**

- `400` - ID não fornecido
- `404` - Cliente não encontrado
- `500` - Erro no servidor

---

### 5. Atualizar Perfil

**Endpoint:** `PUT /api/clientes/profile`

**Descrição:** Atualiza os dados do perfil do cliente.

**Body (todos os campos opcionais, exceto id):**

```json
{
  "id": "cmhqs3zmp0001iqfwkdn2h1pl",
  "nome": "João Silva Santos",
  "telefone": "(11) 91234-5678",
  "endereco": "Rua Nova, 456",
  "senhaAtual": "senha123", // Obrigatório se quiser mudar senha
  "novaSenha": "novaSenha456" // Nova senha (mínimo 6 caracteres)
}
```

**Resposta de Sucesso (200):**

```json
{
  "success": true,
  "message": "Perfil atualizado com sucesso!",
  "cliente": {
    "id": "cmhqs3zmp0001iqfwkdn2h1pl",
    "nome": "João Silva Santos",
    "email": "joao@email.com",
    "telefone": "(11) 91234-5678",
    "endereco": "Rua Nova, 456",
    "updatedAt": "2025-11-08T11:00:00.000Z"
  }
}
```

**Erros Possíveis:**

- `400` - ID não fornecido
- `400` - Senha atual obrigatória para mudar senha
- `400` - Nova senha muito curta
- `401` - Senha atual incorreta
- `404` - Cliente não encontrado
- `500` - Erro no servidor

---

## 🔒 Segurança

### ⚠️ IMPORTANTE - Produção

**As senhas atualmente são armazenadas em texto puro!**

Antes de colocar em produção, você DEVE:

1. **Instalar bcrypt:**

```bash
npm install bcrypt
npm install -D @types/bcrypt
```

2. **Atualizar API de Registro** (`/api/clientes/register`):

```typescript
import bcrypt from "bcrypt";

// Ao criar cliente
const hashedPassword = await bcrypt.hash(senha, 10);

const novoCliente = await prisma.cliente.create({
  data: {
    // ...outros campos
    senha: hashedPassword,
  },
});
```

3. **Atualizar API de Login** (`/api/clientes/login`):

```typescript
import bcrypt from "bcrypt";

// Ao validar senha
const senhaValida = await bcrypt.compare(senha, cliente.senha);

if (!senhaValida) {
  return NextResponse.json(
    {
      success: false,
      message: "Email ou senha incorretos",
    },
    { status: 401 }
  );
}
```

4. **Atualizar API de Perfil** ao trocar senha

---

## 📱 Exemplo de Uso no App Mobile

### React Native / Expo

```typescript
// services/api.ts
const API_URL = "http://localhost:3000/api";

export const clienteAPI = {
  // Cadastro
  register: async (dados: {
    nome: string;
    email: string;
    senha: string;
    telefone?: string;
    endereco?: string;
  }) => {
    const response = await fetch(`${API_URL}/clientes/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });
    return response.json();
  },

  // Login
  login: async (email: string, senha: string) => {
    const response = await fetch(`${API_URL}/clientes/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha }),
    });
    return response.json();
  },

  // Buscar perfil
  getProfile: async (clienteId: string) => {
    const response = await fetch(`${API_URL}/clientes/profile?id=${clienteId}`);
    return response.json();
  },

  // Atualizar perfil
  updateProfile: async (dados: {
    id: string;
    nome?: string;
    telefone?: string;
    endereco?: string;
    senhaAtual?: string;
    novaSenha?: string;
  }) => {
    const response = await fetch(`${API_URL}/clientes/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });
    return response.json();
  },

  // Validar email
  validateEmail: async (email: string) => {
    const response = await fetch(`${API_URL}/clientes/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    return response.json();
  },
};
```

### Exemplo de Tela de Cadastro

```typescript
// screens/SignupScreen.tsx
import { useState } from 'react';
import { clienteAPI } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SignupScreen({ navigation }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [telefone, setTelefone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async () => {
    setLoading(true);
    setError('');

    try {
      const result = await clienteAPI.register({
        nome,
        email,
        senha,
        telefone,
      });

      if (result.success) {
        // Salva dados do cliente
        await AsyncStorage.setItem(
          'cliente',
          JSON.stringify(result.cliente)
        );

        // Navega para home
        navigation.navigate('Home');
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  return (
    // ... seu formulário aqui
  );
}
```

### Exemplo de Tela de Login

```typescript
// screens/LoginScreen.tsx
import { useState } from 'react';
import { clienteAPI } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setLoading(true);
    setError('');

    try {
      const result = await clienteAPI.login(email, senha);

      if (result.success) {
        // Salva dados do cliente
        await AsyncStorage.setItem(
          'cliente',
          JSON.stringify(result.cliente)
        );

        // Navega para home
        navigation.navigate('Home');
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    // ... seu formulário aqui
  );
}
```

---

## 🧪 Testando as APIs

### Usando PowerShell

```powershell
# 1. Cadastro
curl -Method POST http://localhost:3000/api/clientes/register `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"nome":"João Silva","email":"joao@teste.com","senha":"senha123","telefone":"11987654321"}'

# 2. Login
curl -Method POST http://localhost:3000/api/clientes/login `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"email":"joao@teste.com","senha":"senha123"}'

# 3. Buscar perfil (substitua o ID)
curl http://localhost:3000/api/clientes/profile?id=cmhqs3zmp0001iqfwkdn2h1pl

# 4. Atualizar perfil
curl -Method PUT http://localhost:3000/api/clientes/profile `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"id":"cmhqs3zmp0001iqfwkdn2h1pl","nome":"João Silva Santos","telefone":"11912345678"}'

# 5. Validar email
curl -Method POST http://localhost:3000/api/clientes/validate `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"email":"joao@teste.com"}'
```

---

## 📊 Estrutura do Banco

```prisma
model Cliente {
  id        String   @id @default(cuid())
  nome      String
  email     String   @unique
  senha     String?  // Senha para login do app
  telefone  String?
  cpf       String?  @unique
  endereco  String?
  cidade    String?
  estado    String?
  cep       String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  pedidos Pedido[]
}
```

---

## ✅ Próximos Passos

1. ✅ **APIs criadas:**

   - Cadastro de cliente
   - Login de cliente
   - Buscar perfil
   - Atualizar perfil
   - Validar email

2. 🔜 **Implementar no App Mobile:**

   - Integrar telas de cadastro/login
   - Salvar token/dados no AsyncStorage
   - Criar fluxo de recuperação de senha

3. 🔜 **Melhorias de Segurança:**

   - Implementar bcrypt para senhas
   - Adicionar JWT tokens
   - Rate limiting nas APIs
   - Validação de CPF

4. 🔜 **Features Adicionais:**
   - Recuperação de senha por email
   - Verificação de email
   - Login social (Google, Facebook)
   - Upload de foto de perfil

# 📸 Sistema de Upload de Imagens - Resumo da Implementação

## ✅ O que foi implementado

### 1. **API de Upload** (`/api/upload`)

- ✅ Endpoint POST para receber arquivos via FormData
- ✅ Validação de tipo de arquivo (JPG, PNG, GIF, WebP)
- ✅ Validação de tamanho máximo (5MB)
- ✅ Geração de nomes únicos com timestamp
- ✅ Armazenamento em `/public/uploads/produtos/`
- ✅ Retorno de URL pública para uso
- ✅ CORS configurado

### 2. **Dashboard - Página de Produtos**

- ✅ Interface com **2 modos de imagem**:
  - 🔗 **URL/Emoji**: Campo de texto para colar URL ou emoji
  - 📤 **Upload**: Área de drag-and-drop para upload de arquivo
- ✅ Preview em tempo real da imagem
- ✅ Validação no frontend antes do upload
- ✅ Upload automático ao salvar produto
- ✅ Exibição de imagens nos cards (URL ou emoji)
- ✅ Suporte para edição mantendo imagem existente

### 3. **Mobile - App React Native**

- ✅ ProductCard atualizado para suportar:
  - Emojis (renderizados como texto)
  - URLs externas (http/https)
  - URLs relativas (/uploads/produtos/...)
- ✅ Conversão automática de caminhos relativos para URL completa
- ✅ Fallback para ícone quando não há imagem

### 4. **Configuração Next.js**

- ✅ `next.config.ts` configurado para aceitar imagens externas
- ✅ Diretório `/public/uploads/` criado e configurado
- ✅ `.gitignore` atualizado para não versionar uploads
- ✅ `.gitkeep` para manter estrutura de pastas

## 📋 Como Usar

### No Dashboard (Admin)

1. **Acessar produtos**: `http://localhost:3000/dashboard/produtos`

2. **Adicionar produto com imagem**:

   ```
   Clique em "+ Adicionar Produto"

   Preencha os dados obrigatórios:
   - Nome
   - Preço
   - Categoria

   Na seção "Imagem do Produto":

   Opção 1 - URL/Emoji:
   - Clique em "🔗 URL / Emoji"
   - Cole um emoji: 🍕
   - OU cole uma URL: https://exemplo.com/imagem.jpg

   Opção 2 - Upload:
   - Clique em "📤 Upload"
   - Clique na área e selecione uma imagem
   - Veja o preview antes de salvar

   Clique em "Salvar"
   ```

3. **Editar imagem existente**:
   ```
   Clique em "Editar" no card do produto
   Altere para o modo desejado
   Selecione nova imagem ou cole nova URL
   Salve as alterações
   ```

### No Mobile

As imagens aparecem automaticamente nos cards de produtos:

```typescript
// ProductCard renderiza automaticamente:
- Emoji → Texto grande (🍕)
- URL externa → <Image source={{ uri }} />
- URL relativa → Convertida para URL completa + <Image />
- Sem imagem → Ícone de placeholder
```

## 🎯 Exemplos de Uso

### Exemplo 1: Produto com Emoji

```
Nome: Pizza Margherita
Imagem: 🍕
Resultado no mobile: Emoji grande renderizado
```

### Exemplo 2: Produto com URL Externa

```
Nome: Coca-Cola 2L
Imagem: https://exemplo.com/coca-cola.jpg
Resultado no mobile: Imagem carregada da URL
```

### Exemplo 3: Produto com Upload

```
Nome: Hambúrguer Artesanal
Imagem: Selecionar arquivo do computador
Resultado:
  - Upload → /uploads/produtos/1731024000-hamburguer.jpg
  - Mobile → https://santafe-dashboard.vercel.app/uploads/produtos/...
```

## 🔧 Arquivos Modificados

```
mercadinho-desktop/
├── .gitignore                         # ✅ Atualizado
├── next.config.ts                     # ✅ Atualizado
├── UPLOAD_IMAGENS.md                  # ✅ Criado
├── public/
│   └── uploads/
│       └── produtos/
│           └── .gitkeep               # ✅ Criado
├── src/
│   └── app/
│       ├── api/
│       │   └── upload/
│       │       └── route.ts           # ✅ Criado
│       └── dashboard/
│           └── produtos/
│               └── page.tsx           # ✅ Atualizado

mercadinho/
└── components/
    └── product-card.tsx               # ✅ Atualizado
```

## 📦 Fluxo Completo

```
1. Admin acessa dashboard
   ↓
2. Clica em "Adicionar Produto"
   ↓
3. Preenche dados do produto
   ↓
4. Escolhe modo de imagem:
   ├─ URL/Emoji: Cola valor direto
   └─ Upload: Seleciona arquivo
          ↓
          Upload → /api/upload
          ↓
          Valida tipo e tamanho
          ↓
          Salva em /public/uploads/produtos/
          ↓
          Retorna URL: /uploads/produtos/...
   ↓
5. Salva produto com imagem
   ↓
6. Banco de dados armazena:
   - imagem: "🍕" ou
   - imagem: "https://..." ou
   - imagem: "/uploads/produtos/..."
   ↓
7. Mobile busca produtos via API
   ↓
8. ProductCard renderiza:
   - Emoji como texto
   - URL como <Image />
   - Caminho relativo → URL completa
```

## 🚀 Próximos Passos

### Imediato

- [x] Upload funcional no dashboard
- [x] Preview de imagens
- [x] Exibição no mobile
- [x] Suporte a emoji e URLs

### Melhorias Futuras

- [ ] Compressão automática de imagens
- [ ] Redimensionamento para thumbnails
- [ ] Upload para S3/Cloudinary (para produção)
- [ ] Múltiplas imagens por produto
- [ ] Galeria de imagens no produto
- [ ] Crop de imagem antes do upload

## 🐛 Limitações Conhecidas

### Vercel (Produção)

⚠️ O sistema de arquivos do Vercel é **read-only**.

**Solução para deploy em produção:**

```typescript
// Opção 1: Cloudinary
// Opção 2: AWS S3
// Opção 3: Azure Blob Storage
// Opção 4: Supabase Storage

// Trocar no /api/upload/route.ts:
// await writeFile() → cloudinary.upload()
```

### Local (Desenvolvimento)

✅ Funciona perfeitamente

## 📞 Testando

### Teste 1: Upload de Imagem

```bash
# Dashboard
1. Acesse http://localhost:3000/dashboard/produtos
2. Clique "+ Adicionar Produto"
3. Preencha: Nome, Preço, Categoria
4. Clique em "📤 Upload"
5. Selecione uma imagem JPG/PNG
6. Veja o preview
7. Clique "Salvar"
8. Verifique o card do produto no dashboard
```

### Teste 2: Mobile

```bash
# Mobile App
1. Inicie: npm start (expo)
2. Abra no simulador/dispositivo
3. Navegue para tela inicial
4. Veja os produtos com imagens carregadas
5. Clique em um produto para ver detalhes
```

### Teste 3: API Direta

```bash
# PowerShell
$file = "C:\caminho\para\imagem.jpg"
$form = @{
  file = Get-Item $file
}

Invoke-RestMethod -Uri "http://localhost:3000/api/upload" `
  -Method Post `
  -Form $form

# Resposta esperada:
# {
#   "success": true,
#   "message": "Arquivo enviado com sucesso",
#   "url": "/uploads/produtos/1731024000-imagem.jpg"
# }
```

## ✨ Resultado Final

### Dashboard

- ✅ Interface intuitiva com tabs
- ✅ Preview em tempo real
- ✅ Validação visual de arquivos
- ✅ Cards com imagens bonitas

### Mobile

- ✅ Cards com imagens carregadas
- ✅ Fallback elegante sem imagem
- ✅ Suporte a todos os formatos

### API

- ✅ Upload seguro e validado
- ✅ CORS configurado
- ✅ Tratamento de erros
- ✅ Resposta padronizada

---

## 📚 Documentação Completa

Veja `UPLOAD_IMAGENS.md` para documentação técnica detalhada.

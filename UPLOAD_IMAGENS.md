# Sistema de Upload de Imagens de Produtos

## 📸 Funcionalidades

O sistema de gerenciamento de produtos agora suporta **duas formas** de adicionar imagens aos produtos:

### 1. **URL / Emoji** 🔗

- Cole uma URL de imagem hospedada externamente (ex: Imgur, Cloudinary, etc.)
- Cole um emoji para representar o produto (🍕, 🍔, 🍟, etc.)
- Ideal para protótipos rápidos ou produtos sem fotos

### 2. **Upload de Arquivo** 📤

- Faça upload de imagens diretamente do seu computador
- Formatos aceitos: JPG, PNG, GIF, WebP
- Tamanho máximo: 5MB por imagem
- As imagens são armazenadas em `/public/uploads/produtos/`

## 🛠️ Como Usar

### No Dashboard (Admin)

1. Acesse **Dashboard > Produtos**
2. Clique em **"+ Adicionar Produto"** ou edite um produto existente
3. Na seção "Imagem do Produto", escolha o modo:

   - **🔗 URL / Emoji**: Digite ou cole a URL/emoji
   - **📤 Upload**: Clique na área e selecione uma imagem

4. Veja o preview da imagem antes de salvar
5. Clique em **"Salvar"**

### No Aplicativo Mobile

As imagens cadastradas aparecem automaticamente nos cards de produtos:

- URLs de imagens são renderizadas como `<Image />`
- Emojis são exibidos como texto grande
- Fallback para ícone 📦 se não houver imagem

## 📁 Estrutura de Arquivos

```
mercadinho-desktop/
├── public/
│   └── uploads/
│       └── produtos/
│           ├── .gitkeep          # Mantém pasta no git
│           └── 1699999999-produto.jpg  # Imagens enviadas
├── src/
│   └── app/
│       └── api/
│           └── upload/
│               └── route.ts      # API de upload
```

## 🔒 Validações

### Tipo de Arquivo

- ✅ JPG/JPEG
- ✅ PNG
- ✅ GIF
- ✅ WebP
- ❌ Outros formatos são rejeitados

### Tamanho

- Máximo: **5MB** (5.242.880 bytes)
- Arquivos maiores são rejeitados com mensagem de erro

### Nomes de Arquivo

- Timestamp automático para evitar duplicatas
- Espaços são substituídos por hífens
- Formato: `{timestamp}-{nome-original}.ext`
- Exemplo: `1731024000000-coca-cola-2l.jpg`

## 🌐 API de Upload

### Endpoint: `POST /api/upload`

**Headers:**

```
Content-Type: multipart/form-data
```

**Body:**

```
FormData {
  file: File
}
```

**Response (Sucesso):**

```json
{
  "success": true,
  "message": "Arquivo enviado com sucesso",
  "url": "/uploads/produtos/1731024000000-produto.jpg"
}
```

**Response (Erro):**

```json
{
  "success": false,
  "message": "Tipo de arquivo inválido. Use JPG, PNG, GIF ou WebP"
}
```

### Códigos de Status

- `200` - Upload realizado com sucesso
- `400` - Erro de validação (tipo ou tamanho)
- `500` - Erro no servidor

## 🔄 Fluxo de Upload

1. **Cliente seleciona arquivo** → Validação no frontend
2. **Preview gerado** → FileReader cria base64 para preview
3. **Ao salvar produto** → Upload é feito primeiro
4. **API de upload** → Valida e salva arquivo
5. **Retorna URL** → URL é salva junto com dados do produto
6. **Produto criado/atualizado** → Com URL da imagem

## 📱 Mobile - Exibição de Imagens

```typescript
// ProductCard.tsx
{
  produto.imagem && produto.imagem.startsWith("http") ? (
    <Image source={{ uri: produto.imagem }} />
  ) : (
    <Text>{produto.imagem || "📦"}</Text>
  );
}
```

## 🚀 Deploy

### Vercel (Produção)

⚠️ **Atenção**: No Vercel, o sistema de arquivos é **read-only**.

**Solução para produção:**

- Use um serviço de armazenamento externo:
  - **Cloudinary** (recomendado)
  - **AWS S3**
  - **Azure Blob Storage**
  - **Google Cloud Storage**

### Local (Desenvolvimento)

✅ Funciona perfeitamente. As imagens são salvas em `public/uploads/produtos/`

## 🔐 Segurança

### Validações Implementadas

- ✅ Verificação de tipo MIME
- ✅ Limite de tamanho
- ✅ Sanitização de nome de arquivo
- ✅ CORS configurado

### Melhorias Futuras

- [ ] Redimensionamento automático de imagens
- [ ] Compressão de imagens
- [ ] Detecção de conteúdo malicioso
- [ ] CDN para servir imagens
- [ ] Otimização com Sharp

## 📊 Banco de Dados

O campo `imagem` no modelo `Produto` aceita:

- URLs completas: `https://exemplo.com/imagem.jpg`
- Caminhos relativos: `/uploads/produtos/imagem.jpg`
- Emojis: `🍕`
- `null` para produtos sem imagem

```prisma
model Produto {
  id          String    @id @default(cuid())
  nome        String
  descricao   String?
  preco       Decimal   @db.Decimal(10, 2)
  estoque     Int       @default(0)
  imagem      String?   // 👈 Campo de imagem
  categoriaId String
  ativo       Boolean   @default(true)
  // ...
}
```

## 🐛 Troubleshooting

### Erro: "Nenhum arquivo enviado"

- Verifique se o input tem `name="file"`
- Confirme que está usando FormData

### Erro: "Tipo de arquivo inválido"

- Apenas JPG, PNG, GIF e WebP são aceitos
- Verifique o MIME type do arquivo

### Erro: "Arquivo muito grande"

- Limite é 5MB
- Comprima a imagem antes do upload

### Imagem não aparece no mobile

- Verifique se a URL está correta
- Confirme que o servidor está acessível
- Para localhost, use o IP da máquina (192.168.x.x)

## 📚 Referências

- [Next.js File Upload](https://nextjs.org/docs/app/building-your-application/routing/route-handlers#formdata)
- [Web File API](https://developer.mozilla.org/en-US/docs/Web/API/File)
- [React Native Image](https://reactnative.dev/docs/image)

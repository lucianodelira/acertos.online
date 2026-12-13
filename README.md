# Novo Projeto Acertos — Deploy no Cloudflare Pages + GitHub

Este é o frontend estático do Acertos Club, pronto para deploy.

## Estrutura

- `index.html` — página principal
- `assets2/` — todos os arquivos JS, CSS, fontes e imagens
- `_redirects` — faz o Cloudflare Pages servir o `index.html` em qualquer rota (necessário para SPA)
- `wrangler.toml` — configuração básica do Cloudflare

## Como colocar no ar com GitHub + Cloudflare Pages

### 1. Criar o repositório no GitHub

1. Acesse [github.com/new](https://github.com/new)
2. Crie um repositório público (ex: `novo-projeto-acertos`)
3. **Não** inicialize com README (deixe vazio)

### 2. Subir os arquivos

No seu computador, depois de baixar e extrair este projeto:

```bash
cd novo-projeto
git init
git add .
git commit -m "Primeiro deploy do frontend Acertos"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/novo-projeto-acertos.git
git push -u origin main
```

### 3. Conectar no Cloudflare Pages

1. Entre em [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. Autorize o GitHub e selecione o repositório que você criou
3. Configurações de build:
   - **Framework preset**: None
   - **Build command**: (deixe vazio)
   - **Build output directory**: `/` (raiz)
4. Clique em **Save and Deploy**

Em poucos minutos o site fica no ar em um endereço tipo:

`https://novo-projeto-acertos.pages.dev`

### 4. Domínio próprio (opcional)

No projeto do Cloudflare Pages → **Custom domains** → adicione seu domínio e siga as instruções de DNS.

---

## Aviso importante

Este é **só o frontend**. A tela de login vai aparecer, mas qualquer ação (entrar, ver resultados, Pix etc.) vai falhar porque não existe o backend.

Se você quiser:

- Um backend próprio (login, resultados, etc.)
- Personalizar cores, logo, textos
- Integrar o suporte “Já Deu Certo”
- Fazer um proxy para o app original

Me avise o que precisa que eu ajusto o projeto.
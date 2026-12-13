# Novo Projeto Acertos — Igual ao original + API original

Este `index.html` é **idêntico** ao do `app.acertos.online`.

## Como funciona

- Os assets (JS, CSS, fontes, imagens) são carregados **direto do domínio original**:
  `https://app.acertos.online/assets2/...`
- A API já está configurada no HTML para:
  `https://api.multitech-a.com/api`
- A API original libera CORS (`Access-Control-Allow-Origin: *`), então o app funciona de qualquer domínio.

Resultado: o app fica **visualmente e funcionalmente igual** ao original, usando o backend original.

## Deploy no Cloudflare Pages + GitHub

1. Crie um repositório no GitHub e suba **apenas**:
   - `index.html`
   - `_redirects`
   - `wrangler.toml` (opcional)

   Você **não precisa** subir a pasta `assets2/` (os arquivos vêm do domínio original).

2. No Cloudflare Pages:
   - Connect to Git
   - Build command: vazio
   - Output directory: `/`
   - Deploy

Pronto. O site sobe e o app carrega igual ao original.

## Arquivos necessários para o deploy

- `index.html` (este arquivo)
- `_redirects` (para SPA)

## Observações

- Se o original mudar os hashes dos arquivos (`index.XXXX.js`), você precisa atualizar os links neste HTML.
- Login, resultados, Pix etc. usam a API original. Tudo que funcionar lá deve funcionar aqui.
- Se quiser personalizar (cores, logo, título, remover analytics), é só editar o `index.html`.

Me avise se quiser uma versão que hospede os assets localmente (mais independente) ou alguma personalização.
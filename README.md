# Acertos Club — correção de domínio (2026-12-14)

## Publicação recomendada (GitHub + Cloudflare Worker)

1. Abra o repositório lucianodelira/acertosclub.net no GitHub.
2. Envie os arquivos e pastas DE DENTRO deste ZIP, incluindo index.html e assets2/. Substitua os arquivos com os mesmos nomes.
3. O index-original.html antigo não integra a publicação corrigida. Remova a versão velha do repositório se ainda estiver presente.
4. Só depois abra o Worker que atende acertosclub.net, substitua o código pelo conteúdo integral de worker.js e faça deploy.
5. Limpe o cache do Cloudflare, recarregue a página e verifique Network/Console em janela privada.
6. Se o repositório for acertos.online ou outro, ajuste GITHUB_BASE no worker.js para a origem raw correta ANTES do deploy.

## Correções
- HTML reconstruído a partir do index-original.html íntegro; sem os scripts aninhados duplicados.
- O bootstrap e o JavaScript principal usam /api-proxy e domain=app.acertos.online.
- O Worker serve o JS principal CORRIGIDO pelo GitHub e não aceita substituí-lo pelo remoto.
- Os recursos presentes no ZIP vêm do GitHub. Recursos faltantes tentam somente app.acertos.online.
- O Worker não segue automaticamente redirecionamentos; no carregamento de arquivos, somente a origem explícita é aceita. Na API, qualquer redirecionamento retorna erro.
- Respostas JSON/texto da API têm referências textuais ao antigo host substituídas; credenciais e conteúdo criptografado não são reescritos.
- O código do app também normaliza o endereço de migração e protege o destino dessa navegação.
- CSP restringe recursos e conexões a origens explicitamente autorizadas. Se um recurso legítimo for bloqueado, valide seu host e acrescente somente a origem necessária em EXTERNAL_ORIGINS no worker.js.

## Limitações verificadas
O ZIP original traz apenas 3 dos 96 JavaScripts referenciados pelo bundle diretamente (93 ausentes). O fallback autorizado pode fornecer os que estiverem disponíveis na versão remota. Se os hashes remotos tiverem mudado, será necessário obter os módulos completos da plataforma. O projeto NÃO é independente da API e dos recursos oficiais.
O domínio antigo pode aparecer no código como regra de bloqueio ou substituição, não como destino de fetch.
Não foram feitos testes reais de login, pagamento, saldo ou navegação na plataforma. Teste em ambiente autorizado antes de publicar para clientes. O proxy utiliza headers de autorização e não encaminha cookies de acertosclub.net à API; se a API exigir sessão baseada em cookies, será preciso integrar conforme sua documentação.
O Worker controla as suas buscas e os recursos da página sob sua autoridade; não controla eventuais navegações efetuadas depois de abrir outro site, ou domínios entregues em dados criptografados. A correção também não garante ranking do Google.

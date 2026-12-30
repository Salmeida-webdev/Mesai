# Mesaí

Gestão de restaurantes e pizzarias com frontend estático instalável, API Cloudflare Workers e persistência Cloudflare D1.

## Acesso

Na tela de acesso, selecione um perfil demonstrativo para preencher as credenciais e abrir um ambiente isolado. Em **Entrar com conta**, use uma conta individual. **Criar estabelecimento** cria um espaço próprio e vazio. O proprietário pode gerenciar contas em **Equipe → Gerenciar contas** e copiar o link público do cardápio nas configurações.

## Desenvolvimento

Requer Node.js 24. Execute `npm ci` e `npm test`. A pasta `dist/` contém o frontend. A API está em `worker/`. As migrações SQL em `migrations/` devem ser aplicadas em ordem a um banco D1 vazio. O Worker precisa do binding D1 `DB` e da variável `APP_ORIGIN` com a origem do frontend.

## Publicação

O Netlify publica `dist/` e executa os testes. A função de borda adiciona um nonce por resposta HTML e a política CSP. A URL do Worker está configurada em `dist/app.js` e na CSP em `netlify/edge-functions/security-headers.js`. O banco e a API permanecem na Cloudflare.

## PWA

Use **Instalar aplicativo** na landing. O navegador pode oferecer instalação direta ou instruções próprias. A interface é armazenada pelo service worker. Para o garçom, uma conta individual pode optar por manter a sessão em um dispositivo confiável e sincronizar pedidos pendentes ao recuperar conexão. A sessão tem prazo de validade e pode exigir novo login.

## Segurança e operação

As senhas são derivadas com PBKDF2 e sal individual. As sessões são revogáveis e as permissões são verificadas no servidor. A demonstração usa contas públicas e espaços isolados. Não utilize o acesso demonstrativo para dados reais. Defina políticas de retenção, backups e recuperação antes de operar dados de clientes. Pagamentos são registros manuais, sem confirmação bancária. Impressão automática física, marketplaces oficiais, GPS e modelos externos de IA exigem integrações futuras.

## Verificação

Os testes locais exercitam autenticação, isolamento, revogação, pedidos, estoque, pagamentos, cancelamentos, fidelidade, comissões, conferências e assistente. A interface foi verificada em Chromium nas larguras de 390, 768 e 1440 pixels. A validação em dispositivos físicos, microfone e impressora exige homologação específica.

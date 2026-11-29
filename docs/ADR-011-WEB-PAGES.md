# ADR-011 — GitHub Pages como alvo web

Status: proposta em validação. Web é prioridade. Preservar jogo JS publicado e não substituir main até paridade comprovada.

Java/LibGDX não executa diretamente no Pages. Avaliar GWT HTML5 e TeaVM como alternativas de compilação estática, sem compromisso de compatibilidade. Referência: https://libgdx.com/wiki/html5-backend-and-gwt-specifics

Bloqueadores identificados: GameScene usa thread de atores; auditar reflexão/Bundle, I/O, fontes, áudio, shaders, Normalizer e dependências nativas. GWT não suporta threads Java convencionais. Adaptar scheduler mantendo ordem e semântica de turnos; verificar determinismo, saves, áudio, toque e carregamento de assets.

## Gates
1. Obter código integral via Git autenticado e auditar licenças.
2. Compilar original desktop para referência.
3. Criar launcher HTML mínimo, testar dependências e scheduler.
4. Executar mapa, combate, inventário e save/load no navegador; comparar com desktop.
5. Integrar literacy engine, testar compatibilidade Unicode PT-BR.
6. Publicar artefato estático em caminho de homologação, sem substituir jogo atual. Validar mobile e desktop.
7. Só promover após paridade e licenças verificadas.

Deploy: GitHub Actions compila; Pages recebe somente HTML/JS ou WASM e assets autorizados, sem servidor Java. Usar caminhos relativos, armazenamento local e sem segredos. PWA/offline é fase posterior. Página de projeto esperada: https://viniciusandradde.github.io/pixel-dungeon/ (disponibilidade não verificada). Se portabilidade falhar, decidir explicitamente entre versão nativa fiel e adaptação web; não reescrever automaticamente. Respeitar limites e condições de uso do Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits

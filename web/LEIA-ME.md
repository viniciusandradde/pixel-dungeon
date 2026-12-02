# Expedição dos saberes

Versão web modificada a partir de Shattered Pixel Dungeon 4.0.3, de Evan Debenham, e Pixel Dungeon, de Oleg Dolya. O suporte ao navegador foi adaptado da revisão ce39efd do trabalho de glassesmonkey. O jogo e as alterações são distribuídos sob a GPL v3, com os avisos de autoria preservados.

Esta edição usa a base oficial 0fbf411d7e785c4cd99e2459d5361e2c534d65f6. As alterações de compatibilidade contemplam renderização WebGL, fontes, arquivos locais, agendamento dos atores, serialização, o bloco Unicode árabe e a inicialização no navegador. O idioma inicial é português. Ao abrir um recipiente acessível, a edição web aguarda uma questão de raciocínio antes de executar a ação original de abertura. Chaves, armadilhas e custos da ação continuam sob controle do motor. A experiência de Luma tem seu próprio arquivo de progresso.

Com Java 21 e Maven disponíveis, execute `bash web/build-pages.sh` na raiz. Sirva `web/build/pages` por HTTP e abra `/classico/`. Os arquivos em `web/` incluem a interface e o banco de questões usados pelo navegador.

[Shattered Pixel Dungeon](https://github.com/00-Evan/shattered-pixel-dungeon) · [Port para TeaVM](https://github.com/glassesmonkey/shattered-pixel-dungeon-web) · [Licença](../LICENSE.txt)

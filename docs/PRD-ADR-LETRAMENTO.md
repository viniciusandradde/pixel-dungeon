# PRD — Pixel Dungeon: O Livro dos Onze Mundos

Status: proposta técnica v0.3, 2026-11-29.
Produto: RPG roguelike de letramento em português brasileiro, derivado integralmente de Shattered Pixel Dungeon, sem reconstruir a engine.
Origem: https://github.com/00-Evan/shattered-pixel-dungeon
Snapshot de referência: 0fbf411d7e785c4cd99e2459d5361e2c534d65f6.
Destino: https://github.com/viniciusandradde/pixel-dungeon

## Escopo
Preservar código, jogabilidade por turnos, geração procedural, IA, inventário, equipamentos, progressão, salvamento, interfaces, sprites, animações e áudio autorizados. Manter Java/LibGDX inicialmente. Não substituir main até validar a cópia integral em branch shattered-complete.
Preservar a narrativa, Luma, o dragão de tinta e os onze mundos definidos em PROPOSTA.md. Modos Aprendiz (4–6) e Explorador (6–13), com escolha por competência. A progressão pedagógica é transversal à campanha, não exige novos mundos.

## Requisitos e aceitação
| ID | Requisito | Aceitação |
|---|---|---|
| RF01 | Cópia integral | árvore Git idêntica ao snapshot antes de alterações |
| RF02 | Licenciamento | manifesto por arquivo, atribuições e GPL preservadas; bloquear distribuição de recursos não autorizados |
| RF03 | Build original | desktop e Android compilados e testados |
| RF04 | Paridade | cenários de regressão para turnos, combate, inventário, mapas, save/load |
| RF05 | Catálogo | caminho, hash, origem, licença, dimensões e frames quando aplicáveis |
| RF06 | Conteúdo PT-BR | letras, fonemas, sílabas, palavras, frases e histórias revisadas |
| RF07 | Aprendiz | instruções sonoras, pistas ilustradas e seleção de letras sem punição por erro |
| RF08 | Explorador | combate completo, escrita na coleta, lacunas e ditado |
| RF09 | Recompensas | desafios concedem poderes ou itens sem eliminar o combate básico |
| RF10 | Aprendizagem persistente | derrota não apaga domínio pedagógico |
| RF11 | Acessibilidade | controles grandes, áudio repetível, sem depender exclusivamente de cor |
| RF12 | Privacidade | offline por padrão, sem publicidade ou telemetria infantil por padrão |
| RF13 | Campanha | onze mundos, guardiões e páginas conforme PROPOSTA.md; validar custo de 242 fases antes de implementar |
| RF14 | Acompanhamento | relatório local de competências para responsáveis |
| RF15 | Validação | revisão pedagógica e testes supervisionados antes de publicação |

## ADRs
- ADR-001: derivação integral, não mera referência; alternativa descartada: reescrita JS. Consequência: GPL e dependências Java.
- ADR-002: preservar main e importar em branch separada; alternativa descartada: sobrescrever histórico existente.
- ADR-003: manter engine e sistemas originais; adicionar módulo education com adaptadores mínimos. Consequência: testes de regressão obrigatórios.
- ADR-004: conteúdo pedagógico data-driven, separado da engine; esquema versionado e revisão humana.
- ADR-005: separar XP do RPG e domínio pedagógico; erros não causam dano nem consomem turno.
- ADR-006: áudio PT-BR offline, com direitos documentados; não depender de serviços remotos para jogar.
- ADR-007: licenciamento por recurso, preservar avisos e disponibilizar fonte correspondente conforme GPL quando distribuir; não presumir licença uniforme de assets.
- ADR-008: preservar saves originais como referência; extensão educacional versionada, migração testada.
- ADR-009: sem coleta remota infantil por padrão; dados locais mínimos.
- ADR-010: desktop/Android primeiro como proposta; web/GitHub Pages requer avaliação técnica separada.

## Integração proposta
education/{content,challenges,progression,narration,assessment,integration}. Modelos Letter, Phoneme, Syllable, Word, Sentence, Story, LiteracyChallenge, LearningProfile, MasteryTracker, EducationalReward. Adaptadores de eventos de coleta, portas, uso de poderes e conclusão de missões. Não alterar scheduler até rastrear Actor e Hero. Testar que cancelar ou errar desafio não avança turno.

## Inventário inicial confirmado
2188 entradas na árvore (incluindo diretórios), 1324 Java, 220 PNG, 11 JPG, 31 OGG, 98 MP3, 218 properties. Core assets: 469 arquivos (sprites 78, environment 28, effects 6, interfaces 21, splashes 15, music 31, sounds 67, messages 216, fonts 2, gdx 5).
Links: https://github.com/00-Evan/shattered-pixel-dungeon/tree/master/core/src/main/assets ; https://github.com/00-Evan/shattered-pixel-dungeon/tree/master/SPD-classes
Inventário estrutural não equivale a auditoria comportamental ou autorização de redistribuição.

## Importação
Em terminal autenticado, clonar origem, checkout do snapshot e push para branch nova:
```sh
git clone https://github.com/00-Evan/shattered-pixel-dungeon.git shattered-pixel-dungeon
cd shattered-pixel-dungeon
git checkout --detach 0fbf411d7e785c4cd99e2459d5361e2c534d65f6
git remote add vsa https://github.com/viniciusandradde/pixel-dungeon.git
git push vsa HEAD:refs/heads/shattered-complete
git fetch vsa shattered-complete
git diff --exit-code HEAD FETCH_HEAD
git fsck --full
```
Importação pendente: API não permite criar ref para objeto inexistente no destino. Revisar direitos antes de publicar assets em repositório público; se necessário, usar ambiente privado/local para auditoria.

## Gates
G0 licença e importação; G1 build e paridade; G2 inventário e análise estática; G3 piloto educacional em uma região; G4 validação pedagógica; G5 expansão aos onze mundos.
Nenhum gate de execução concluído nesta documentação.

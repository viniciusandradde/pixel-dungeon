# Movimento em Tomb of the Mask e na Masmorra das Letras

Comparei a primeira fase de Tomb of the Mask em execução com o código da versão publicada. No primeiro deslize observado, a máscara deixou até 12 imagens de rastro, atingiu o ponto máximo da compressão e houve até 13 partículas simultâneas. Esses números descrevem aquele movimento. O código limita o rastro a 12 cópias e define separadamente o tempo de cada efeito. [Jogo de referência](https://viniciusandradde.github.io/tomb-of-the-mask/) · [Código analisado](https://github.com/viniciusandradde/tomb-of-the-mask/blob/bc4b9ef43dbe52f27e1e5b3a25b6fddd0eb4f277/pwa/js/game.js)

| O que o jogador precisa perceber | Como Tomb of the Mask comunica | Como ficou na Masmorra das Letras |
|---|---|---|
| Direção e chegada | A máscara parte a 18 casas por segundo. Cada cópia do rastro dura 160 ms. Na parede, o corpo se comprime por 130 ms. | Um passo entre casas dura 165 ms. Os pés se alternam, a arma acompanha a mão e a poeira fica na casa de origem. Ao parar, o tronco ganha uma respiração discreta. |
| O que vale a pena explorar | O brilho das moedas oscila e a saída aberta pulsa. | Armas, gemas, poções e pergaminhos flutuam e recebem um reflexo. A luz percorre os degraus da saída aberta. A coruja se inclina e as tochas variam de intensidade. |
| Onde estamos | A cor do mundo aparece no cenário e volta nas partículas. | Há pólen no bosque, bolhas no rio e no coral, poeira nas dunas, neve na geleira, centelhas na gruta e na oficina, brasas na caldeira, vento nas ilhas, estrelas no jardim e folhas na biblioteca. Os efeitos ambientais aparecem nas casas visíveis. |
| Qual perigo exige atenção | Armadilhas têm preparação, ativação e recolhimento. Os atiradores avisam antes do disparo. | Um aro âmbar sob o adversário marca o golpe carregado enquanto o painel informa o dano previsto. O inimigo reage ao impacto e sua barra mostra tanto a vida restante quanto o trecho recém-perdido. |
| Qual poder fez efeito | Escudo, congelamento, ímã e multiplicador têm sinais próprios. Os impactos emitem partículas a partir do ponto de contato. | A espada deixa um arco e brasas no alvo. O arco traça um raio ramificado. A lança desenha uma linha de gelo e cristais. O escudo forma uma barreira no herói e ergue pedras junto ao inimigo. |
| O que mudou depois da ação | Uma coleta espalha partículas na casa visitada. A vitória de chefe tem uma sequência própria. | Coletar espalha fragmentos. Evoluir equipamento acrescenta um anel. A cura produz cruzes ascendentes e o pergaminho expande uma onda pelo mapa. No Aprendiz, a letra correta sobe do herói e os botões de ataque se abrem. A vitória ilumina o selo do capítulo. |

O ritmo atende a dois tipos de jogo. Na tumba, o rastro longo deixa visível uma travessia rápida por várias casas. Na masmorra, a poeira curta deixa legíveis a casa de destino e o adversário ao lado. A criança pode observar o mapa e pensar na letra pelo tempo que precisar. O cenário atualiza cerca de 12 vezes por segundo em repouso. Caminhadas e impactos usam os quadros do navegador. Abrir um menu suspende o movimento ambiente, e a preferência de movimento reduzido do dispositivo mantém o mapa em repouso.

A demonstração reúne quatro capturas do jogo na mesma posição. Cada coluna ou linha muda a arma usada contra o guardião. [Ver os quatro poderes em movimento](poderes-em-movimento.gif)

## Inventário para aplicação

A planilha cruza as 50 fichas do conjunto Pixel Art VFX com 26 situações da campanha e os onze mundos. Ela separa a duração original do recurso, os tempos observados no navegador e as metas de luz e animação para integração. [Baixar o inventário de efeitos](Inventario-VFX.xlsx)

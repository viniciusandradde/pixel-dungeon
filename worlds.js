'use strict';
const worlds = [
  ['Bosque das Raízes','Broto saltador','Cervo de Musgo','🌿','#405f50','#55745e','Uma folha em branco germinou no bosque. Luma escuta uma letra dentro da semente.','O cervo devolve a folha. De suas nervuras escorre um rio de tinta azul.'],
  ['Rio das Pérolas','Caramujo cantor','Tartaruga das Marés','🐚','#355d69','#4e7780','Sobre cada onda boia uma concha. Só uma guarda o ponto final da primeira página.','A tartaruga abre a concha e revela um mapa de areia.'],
  ['Dunas de Âmbar','Besouro do sol','Escorpião Dourado','🪲','#776346','#8d7854','No mapa, o vento troca as letras das placas. Uma trilha leva à ampulheta quebrada.','O escorpião vira a ampulheta. A areia cai para cima, desenhando montanhas de gelo.'],
  ['Geleira dos Ecos','Pinguim de vidro','Urso Boreal','🐧','#47677c','#65869a','Há uma voz presa no lago gelado. Luma reconhece o soluço do pequeno dragão.','O urso quebra o gelo e a voz indica um túnel de cristais.'],
  ['Gruta de Ametista','Aranha de quartzo','Morcego de Cristal','🕷️','#594664','#795d83','Cada cristal repete uma sílaba diferente. Juntas, elas contam por que o dragão fugiu.','O morcego revela uma lembrança. O filhote se escondeu ao ver as letras queimarem.'],
  ['Caldeira Rubra','Lagarto de brasa','Salamandra da Forja','🦎','#704743','#8d5c4a','Ainda há brasas sob a forja. Uma página chamuscada precisa de novas margens.','A salamandra solda a página com ouro. Uma coluna de ar ergue Luma até as nuvens.'],
  ['Arquipélago do Céu','Pássaro de chuva','Grifo da Aurora','🪶','#556878','#728593','As ilhas flutuam como folhas soltas. Uma rajada levou embora a lombada do livro.','O grifo pousa com a lombada entre as garras. Dentro dela pulsa um relógio.'],
  ['Oficina das Horas','Grilo de cobre','Raposa do Relógio','⚙️','#6b5548','#88715a','As horas andam para trás na oficina. Luma procura o instante em que o nome se perdeu.','A raposa acerta os ponteiros. Ao bater meia-noite, uma escotilha se abre para o mar.'],
  ['Abismo de Coral','Polvo de tinta','Leviatã das Profundezas','🐙','#325b62','#427077','Lá no fundo, uma bolha guarda o som da primeira letra do nome.','O leviatã sopra a bolha até a superfície. A lua a leva para o seu jardim.'],
  ['Jardim da Lua','Lebre lunar','Mariposa de Prata','🐇','#4f536e','#6b7086','No jardim, flores se abrem quando alguém lê em voz alta. Falta a última página.','A mariposa entrega uma folha prateada. Nela há quatro letras que soletram Lume.'],
  ['Biblioteca do Eclipse','Sombra de papel','Dragão de Tinta','📜','#58465e','#76617b','O dragão se encolhe entre as estantes. Luma abre o livro. Agora vocês sabem o que ler.','“Lume!” Ao ouvir seu nome, o dragão acende as onze lanternas. Ele aprende a ler sua primeira história e deixa uma página em branco para a sua.']
].map(([name,foe,boss,icon,stone,light,story,ending])=>({name,foe,boss,icon,stone,light,story,ending}));
const gear=[
  {name:'Espada',word:'ESPADA',element:'Fogo',base:5,growth:2,endurance:16,color:'#ff9864',symbol:'🔥',cool:2,tip:'A brasa continua queimando no próximo turno.'},
  {name:'Arco e flecha',word:'FLECHA',element:'Raio',base:3,growth:1,endurance:20,color:'#f5d75c',symbol:'⚡',cool:3,tip:'O choque impede o próximo ataque inimigo.'},
  {name:'Lança',word:'LANÇA',element:'Gelo',base:4,growth:2,endurance:18,color:'#84daef',symbol:'❄️',cool:2,tip:'O gelo reduz o dano do contra-ataque.'},
  {name:'Escudo',word:'ESCUDO',element:'Terra',base:2,growth:1,endurance:25,color:'#9cdc96',symbol:'🪨',cool:2,tip:'A barreira absorve o contra-ataque.'}
];
const stagesPerWorld=22;
const lastStage=worlds.length*stagesPerWorld;

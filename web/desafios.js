// Each entry gives the question, correct answer, two distractors, a hint and the reasoning.
const disciplinas = {
  'Ciências': [
    ['Uma planta em um vaso fechado aumenta de massa seca. De onde vem a maior parte do carbono novo?', 'Do gás carbônico do ar', 'Da água absorvida pelas raízes', 'Dos sais minerais do solo', 'Pense no gás que entra pelas folhas.', 'Na fotossíntese, a planta usa o carbono do gás carbônico para produzir açúcares.'],
    ['Um copo gelado fica molhado por fora. Qual experiência ajuda a identificar a origem das gotas?', 'Usar um copo metálico fechado e frio', 'Pesar apenas o gelo antes de derreter', 'Comparar as cores de dois copos secos', 'Como impedir que a água de dentro chegue à superfície externa?', 'Mesmo com a tampa fechada, o vapor de água do ar condensa na parede fria.'],
    ['Qual teste isola o efeito da luz no crescimento de mudas?', 'Variar só a iluminação de grupos semelhantes', 'Dar mais luz e mais água ao mesmo grupo', 'Comparar uma muda ao sol com uma árvore à sombra', 'Quantas condições devem mudar de cada vez?', 'Manter espécie, água e solo semelhantes permite atribuir diferenças à iluminação.'],
    ['Uma lagoa recebe muito adubo. As algas crescem e depois morrem. Por que pode faltar oxigênio aos peixes?', 'Decompositores consomem oxigênio', 'A água passa a conter apenas nitrogênio', 'O adubo impede toda evaporação', 'O que acontece com os restos das algas?', 'Microrganismos consomem oxigênio dissolvido enquanto decompõem a matéria orgânica.'],
    ['Se as cobras diminuem numa cadeia capim → rato → cobra, qual efeito inicial é mais provável?', 'Mais ratos podem sobreviver', 'O capim passa a comer os ratos', 'Os ratos param de precisar de alimento', 'Quem perdeu um predador?', 'Com menos predação, mais ratos podem sobreviver e consumir capim.'],
    ['No vácuo, uma pena e uma pedra são soltas juntas da mesma altura. Qual chega primeiro?', 'As duas chegam juntas', 'A pedra, por ter mais massa', 'A pena, por deslocar menos ar', 'Que força normalmente atrasa a pena?', 'Sem resistência do ar e sob a mesma gravidade, os dois corpos têm a mesma aceleração.']
  ],
  'História': [
    ['Duas cartas da mesma época discordam sobre uma greve. Como investigar?', 'Comparar autoria, interesses e outras fontes', 'Aceitar só a carta mais antiga', 'Escolher a carta mais longa', 'Quem escreveu cada carta e para quem?', 'Relatos diferentes podem revelar perspectivas diferentes. Fontes independentes ajudam a verificar cada afirmação.'],
    ['Uma moeda romana aparece em um porto distante. O que ela permite afirmar sozinha?', 'Um objeto romano chegou ao local', 'Roma governava aquele porto', 'Todos ali falavam latim', 'Um objeto viajante prova quem governava?', 'O achado é compatível com comércio ou circulação de pessoas. Para provar domínio político seria preciso mais evidência.'],
    ['Um diário foi escrito em 1822 e publicado em 2020. Para estudar a experiência do autor em 1822, ele é o quê?', 'Um relato da época, cuja edição deve ser examinada', 'Uma opinião escrita originalmente em 2020', 'Uma prova de que todos pensavam igual', 'Separe a data da escrita da data de publicação.', 'A escrita é contemporânea aos fatos. A edição moderna pode trazer cortes, notas ou mudanças que merecem verificação.'],
    ['Qual acontecimento veio primeiro no Brasil?', 'Independência', 'Abolição legal da escravidão', 'Proclamação da República', 'Organize os acontecimentos no século XIX.', 'A independência ocorreu em 1822, a abolição legal em 1888 e a proclamação da República em 1889.'],
    ['Um mapa antigo mostra uma região sem povoações. O que investigar antes de concluir que era desabitada?', 'Quem o produziu, sua finalidade e os povos que ficaram de fora', 'Se o papel ainda está branco', 'Se os nomes estão em ordem alfabética', 'Um mapa seleciona o que representar.', 'A ausência de símbolos pode refletir os objetivos ou os limites de conhecimento de quem fez o mapa.'],
    ['Uma fotografia de uma fábrica em 1910 basta para calcular o salário dos operários?', 'É preciso cruzá-la com registros de pagamento', 'Sim, contando as máquinas', 'Sim, avaliando a roupa dos trabalhadores', 'Que fonte registra diretamente o valor pago?', 'A imagem mostra aspectos do trabalho. Folhas de pagamento documentam salários.']
  ],
  'Geografia': [
    ['Em um mapa de escala 1:200.000, duas vilas estão a 3 cm em linha reta. Qual a distância real?', '6 km', '600 m', '60 km', 'Um quilômetro tem 100.000 centímetros.', '3 × 200.000 cm = 600.000 cm, ou 6 km.'],
    ['Uma encosta tem curvas de nível muito próximas. O que isso indica, se a escala e o intervalo de altitude são iguais?', 'Maior inclinação', 'Menor altitude absoluta', 'Terreno mais plano', 'Observe quanto se sobe na mesma distância horizontal.', 'Curvas próximas mostram muita variação de altitude em pouca distância.'],
    ['Chove forte rio acima, mas não na cidade rio abaixo. Por que a cidade pode inundar?', 'A bacia conduz a água até ela', 'O rio corre sempre para o norte', 'A chuva precisa cair dentro da cidade', 'A água atravessa limites municipais.', 'Os afluentes e o canal principal transportam a água das partes mais altas da bacia.'],
    ['Uma área de 2 km² abriga 1.200 moradores. Qual é sua densidade demográfica média?', '600 habitantes por km²', '2.400 habitantes por km²', '1.198 habitantes por km²', 'Divida a população pela área.', '1.200 ÷ 2 = 600 habitantes por quilômetro quadrado.'],
    ['Por que as áreas próximas aos polos parecem tão grandes em um mapa de Mercator?', 'A projeção amplia as áreas em altas latitudes', 'Os polos crescem durante o inverno', 'Todas as projeções conservam a área', 'Uma esfera precisa ser transformada em um plano.', 'Mercator preserva ângulos locais, mas a escala aumenta em direção aos polos.'],
    ['Dois pontos estão no mesmo paralelo, um a 20° O e outro a 10° O. Para qual direção se vai pelo menor arco do primeiro ao segundo?', 'Leste', 'Oeste', 'Sul', 'A longitude oeste está diminuindo.', 'De 20° oeste para 10° oeste, o deslocamento pelo paralelo é para leste, em direção a Greenwich.']
  ],
  'Matemática': [
    ['Uma chave custa 80 moedas. O preço sobe 25% e depois cai 20% sobre o novo valor. Quanto custa no fim?', '80 moedas', '84 moedas', '76 moedas', 'Faça primeiro o aumento. Use o novo preço no desconto.', '80 × 1,25 = 100. Depois, 100 × 0,80 = 80.'],
    ['Luma percorreu 2/3 de uma trilha e depois metade do trecho restante. Que fração da trilha ainda falta?', '1/6', '1/3', '1/2', 'Depois dos primeiros passos faltava apenas um terço.', 'Metade de 1/3 é 1/6. Essa é a parte que ainda falta.'],
    ['Um sino toca a cada 6 turnos e outro a cada 8. Tocaram juntos agora. Em quantos turnos voltarão a tocar juntos?', '24', '14', '48', 'Procure o primeiro múltiplo positivo comum.', '24 é o menor número positivo divisível por 6 e por 8.'],
    ['Há três pedras azuis e duas verdes em um saco. Você retirou uma azul e não a devolveu. Qual a chance de a próxima ser verde?', '1/2', '2/5', '1/4', 'Conte de novo as pedras que sobraram.', 'Restam quatro pedras, das quais duas são verdes. A chance é 2/4.'],
    ['Um quadrado de lado 3 dobra de lado. Por qual fator sua área aumenta?', '4', '2', '6', 'Compare 3 × 3 com 6 × 6.', 'A área passa de 9 para 36 unidades quadradas, quatro vezes a inicial.'],
    ['Três poções iguais e uma chave de 4 moedas custam 25 moedas. Quanto custa cada poção?', '7 moedas', '9 moedas', '21 moedas', 'Retire o custo da chave antes de dividir.', '25 − 4 = 21. As três poções dividem esse valor igualmente: 21 ÷ 3 = 7.']
  ],
  'Astronomia': [
    ['Por que geralmente vemos a mesma face da Lua?', 'Ela gira uma vez por órbita ao redor da Terra', 'Ela nunca gira sobre o próprio eixo', 'A outra face nunca recebe luz solar', 'Imagine dar uma volta numa mesa sempre olhando para o centro.', 'A rotação da Lua e sua órbita têm praticamente o mesmo período. A face distante também recebe luz.'],
    ['Quando é verão no Brasil e inverno em Portugal, qual é a melhor explicação?', 'A inclinação do eixo terrestre muda a iluminação dos hemisférios', 'O Brasil se aproxima muito mais do Sol que Portugal', 'O Sol deixa de girar no inverno', 'Os dois países estão na mesma Terra.', 'A inclinação do eixo e a posição da Terra na órbita mudam o ângulo da luz e a duração dos dias.'],
    ['Uma estrela está a dez anos-luz. A luz que vemos dela hoje partiu quando?', 'Há dez anos', 'Há dez dias', 'Hoje, pois ano-luz mede tempo', 'Ano-luz é uma distância percorrida pela luz em um ano.', 'A luz levou dez anos para atravessar essa distância.'],
    ['Por que não ocorre um eclipse solar em toda Lua nova?', 'A órbita lunar é inclinada em relação à órbita terrestre', 'A Lua para de fazer sombra uma vez por mês', 'A Terra fica entre o Sol e a Lua em toda Lua nova', 'Na Lua nova, o alinhamento costuma ser apenas aproximado.', 'Na maioria das luas novas, a sombra da Lua passa acima ou abaixo da Terra.'],
    ['Um astronauta vai da Terra à Lua. O que muda ao chegar à superfície?', 'O peso diminui e a massa permanece', 'A massa diminui e o peso permanece', 'Tanto a massa quanto o peso ficam iguais', 'Qual grandeza depende da gravidade local?', 'O peso é uma força gravitacional. A massa acompanha o astronauta e continua a mesma.'],
    ['Uma Lua crescente está parcialmente iluminada para quem a vê da Terra. O que causa a fase?', 'Vemos parte da metade iluminada pelo Sol', 'A Terra faz sombra na Lua todos os dias', 'A Lua produz luz só na parte clara', 'Pense na posição relativa da Lua, da Terra e do Sol.', 'O Sol ilumina aproximadamente metade da Lua. Conforme ela orbita, muda a fração iluminada que vemos.']
  ],
  'Enigmas de palavras': [
    ['No aviso “É proibido não entrar”, qual ação cumpre a regra?', 'Entrar', 'Ficar do lado de fora', 'Sair sem ter entrado', 'Qual ação foi proibida?', 'O aviso proíbe ficar sem entrar. As duas negações mudam o sentido.'],
    ['Qual palavra mantém exatamente as mesmas letras de PEDRA em outra ordem?', 'PADRE', 'PERDAA', 'PAREDE', 'Conte também as letras repetidas.', 'PEDRA e PADRE têm um P, um E, um D, um R e um A.'],
    ['“A manga caiu na manga da camisa.” Que palavra tem dois sentidos nessa frase?', 'Manga', 'Caiu', 'Camisa', 'Procure o nome de uma fruta e de uma parte da roupa.', 'A primeira manga é a fruta. A segunda pertence à camisa.'],
    ['Qual palavra, escrita de trás para frente, forma o nome de outra coisa: AMOR, ARARA ou OSSO?', 'AMOR', 'ARARA', 'OSSO', 'Duas delas continuam idênticas quando invertidas.', 'AMOR forma ROMA, nome de uma cidade. ARARA e OSSO são palíndromos.'],
    ['Em “Se Luma achar a chave, abre o cofre”, qual informação é garantida pela frase?', 'Achar a chave é condição suficiente para abrir o cofre', 'Luma já achou a chave', 'Não existe outra maneira de abrir o cofre', 'A frase usa “se”, mas não diz “somente se”.', 'Ela informa o que acontece caso Luma ache a chave, sem excluir outras maneiras de abrir o cofre.'],
    ['“Só Ana viu o mapa” e “Ana só viu o mapa”. Qual frase exclui outros observadores?', 'Só Ana viu o mapa', 'Ana só viu o mapa', 'As duas excluem outros observadores', 'Veja a palavra logo depois de “só”.', 'Na primeira frase, “só” restringe quem viu. Na segunda, pode restringir a ação ou seu objeto.']
  ]
};
function proximoDesafio(progresso){
  const areas=Object.keys(disciplinas);
  function retirar(fila,opcoes){
    if(!fila.length){
      fila.push(...opcoes);
      for(let i=fila.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [fila[i],fila[j]]=[fila[j],fila[i]];
      }
    }
    return fila.pop();
  }
  progresso.areas??=[];progresso.perguntas??={};
  const area=retirar(progresso.areas,areas);
  const perguntas=disciplinas[area];
  const indice=retirar(progresso.perguntas[area]??=[],perguntas.map((_,i)=>i));
  return {area,indice};
}

function mostrarChances(alvo,prova){
  alvo.hidden=!prova;
  if(!prova)return;
  const restantes=2-prova.erros.length;
  alvo.textContent='Chances do item  '+'♥'.repeat(restantes)+'♡'.repeat(2-restantes);
  alvo.setAttribute('aria-label',restantes===1?'1 chance restante para este item':restantes+' chances restantes para este item');
}

function montarDesafio(host, referencia, prova, {atualizar,receber,narrar,acao='Recolher tesouro'}){
  const [pergunta,certa,segunda,terceira,pista,explicacao]=disciplinas[referencia.area][referencia.indice];
  const titulo=document.createElement('strong'), enunciado=document.createElement('p'), opcoes=document.createElement('div');
  const feedback=document.createElement('p'), ouvir=document.createElement('button');
  titulo.textContent=referencia.area;
  enunciado.textContent=pergunta;opcoes.className='quiz-opcoes';
  feedback.setAttribute('role','status');
  ouvir.type='button';ouvir.textContent='Ouvir pergunta';ouvir.onclick=()=>narrar(pergunta);
  host.replaceChildren(titulo,enunciado,opcoes,feedback,ouvir);
  function mostrarPremio(){
    feedback.textContent=explicacao;ouvir.hidden=true;
    const recolher=document.createElement('button');recolher.type='button';recolher.className='primary';
    recolher.textContent=acao;recolher.onclick=()=>{recolher.disabled=true;receber();};
    opcoes.replaceChildren();host.append(recolher);recolher.focus();
  }
  if(prova.resolvida){mostrarPremio();return;}
  const respostas=[certa,segunda,terceira], ordem=[0,1,2];
  for(let i=ordem.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[ordem[i],ordem[j]]=[ordem[j],ordem[i]];
  }
  if(prova.erros.length)feedback.textContent='Resta uma chance. '+pista;
  for(const indice of ordem){
    const b=document.createElement('button');b.type='button';b.textContent=respostas[indice];opcoes.append(b);
    b.disabled=prova.erros.includes(indice);
    b.onclick=()=>{
      if(b.disabled || prova.resolvida || prova.erros.length>=2 || !host.contains(b))return;
      if(indice!==0){
        b.disabled=true;prova.erros.push(indice);atualizar();
        if(prova.erros.length===1){
          feedback.textContent='Resta uma chance. '+pista;narrar(feedback.textContent);
        }
        return;
      }
      prova.resolvida=true;atualizar();mostrarPremio();narrar(explicacao);
    };
  }
}

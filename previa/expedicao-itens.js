const suprimentos={
  comida:{nome:'Ração de viagem',palavra:'RAÇÃO',x:5,y:27,uso:'Recupera a saciedade. Comer consome um turno.'},
  armadura:{nome:'Armadura de couro',palavra:'COURO',x:1,y:11,uso:'Equipada, absorve 1 ponto de cada golpe recebido.'},
  anel:{nome:'Anel desconhecido',palavra:'ANEL',x:0,y:14,uso:'Equipe para descobrir o efeito.'}
};
const tiposDeAnel={
  forca:{nome:'Anel de força',uso:'Seus ataques causam 1 ponto de dano a mais.',ataque:1,defesa:0,cor:'#e6b866'},
  guarda:{nome:'Anel de guarda',uso:'Você recebe 1 ponto de dano a menos por golpe.',ataque:0,defesa:1,cor:'#83c5ac'},
  fraqueza:{nome:'Anel de fraqueza',uso:'Seus ataques causam 1 ponto de dano a menos.',ataque:-1,defesa:0,cor:'#be9acb'},
  fragilidade:{nome:'Anel de fragilidade',uso:'Você recebe 1 ponto de dano a mais por golpe que atingir você.',ataque:0,defesa:-1,cor:'#d78a80'}
};
function sortearAnel(){
  const tipos=Object.keys(tiposDeAnel);
  return tipos[Math.floor(Math.random()*tipos.length)];
}
const retratosItens=new Image();
retratosItens.src=new URL(location.pathname.split('/').includes('previa')?'../classico/assets/sprites/items.png':'classico/assets/sprites/items.png',document.baseURI);
function provisoes(){
  const p=state.provisoes??={comida:0,armadura:0,protecao:false,saciedade:60,aneis:[],anelEquipado:-1};
  if(!Array.isArray(p.aneis)){
    // Antes da identificação, só existia um anel de força no inventário.
    p.aneis=p.anel?[{tipo:'forca',identificado:!!p.forca}]:[];
    p.anelEquipado=p.anel && p.forca?0:-1;
    delete p.anel;delete p.forca;
  }
  return p;
}
function efeitoDoAnel(p){return tiposDeAnel[p.aneis[p.anelEquipado]?.tipo];}
function modificadorAtaque(){
  const p=provisoes();return (efeitoDoAnel(p)?.ataque||0)-Number(state.difficulty>0 && p.saciedade===0);
}
function danoRecebido(golpe){
  if(golpe<=0)return 0;
  const p=provisoes();
  return Math.max(0,golpe-Number(p.protecao)-(efeitoDoAnel(p)?.defesa||0));
}
function turnoDaMochila(mensagem,descoberta=false){
  close($('chest'));stopRoute();advanceCooldowns();
  status(mensagem);
  const trajetos=new Map();enemyTurn(false,trajetos);
  if(descoberta && fight)$('feedback').textContent=mensagem;
  if(descoberta && $('status').textContent!==mensagem)status(mensagem+' '+$('status').textContent);
  hud();animateStep(state.hero,trajetos);saveProgress();
}
function botaoDaMochila(texto,acao,bloqueado=false){
  const b=document.createElement('button');b.type='button';b.textContent=texto;b.disabled=bloqueado;b.onclick=acao;return b;
}
function desenharSuprimento(c,tipo,x,y,lado,anelVisivel=null){
  if(tipo==='anel'){
    c.save();c.translate(x,y);c.scale(lado/16,lado/16);
    c.fillStyle='#23292f';c.fillRect(5,2,6,2);c.fillRect(2,5,3,6);c.fillRect(11,5,3,6);c.fillRect(5,11,6,3);
    c.fillStyle=anelVisivel?.cor||'#b7c2c5';c.fillRect(5,3,6,2);c.fillRect(3,5,2,6);
    c.fillRect(11,5,2,6);c.fillRect(5,11,6,2);
    c.fillStyle='#eff2db';c.fillRect(5,4,2,1);c.restore();return;
  }
  if(!retratosItens.naturalWidth)return;
  const s=suprimentos[tipo];
  c.drawImage(retratosItens,s.x*16,s.y*16,16,16,x,y,lado,lado);
}
function linhaDeSuprimento(box,tipo,nome,uso,botao,anelVisivel=null){
  const row=document.createElement('div'),icone=document.createElement('canvas'),info=document.createElement('div'),descricao=document.createElement('small');
  row.className='relic-card';icone.width=icone.height=32;
  const c=icone.getContext('2d');c.imageSmoothingEnabled=false;desenharSuprimento(c,tipo,0,0,32,anelVisivel);
  info.textContent=nome;descricao.textContent=uso;info.append(descricao);
  row.append(icone,info,botao);box.append(row);
}
function listarProvisoes(){
  const p=provisoes(),box=$('lootList');
  for(const tipo of ['comida','armadura']){
    if(!p[tipo])continue;
    const item=suprimentos[tipo];
    const usar=botaoDaMochila(tipo==='comida'?'Comer':p.protecao?'Retirar':'Equipar',()=>{
      if(tipo==='comida'){if(p.comida<1)return;p.comida--;p.saciedade=61;}
      else p.protecao=!p.protecao;
      turnoDaMochila(tipo==='comida'?'Você comeu uma ração.':item.nome+(p.protecao?' em uso.':' guardada.'));
    },tipo==='comida' && p.saciedade>=60);
    linhaDeSuprimento(box,tipo,item.nome+(tipo==='comida'?' × '+p.comida:''),item.uso,usar);
  }
  p.aneis.forEach((anel,indice)=>{
    const efeito=tiposDeAnel[anel.tipo], equipado=p.anelEquipado===indice;
    const ficha=anel.identificado?efeito:suprimentos.anel;
    const usar=botaoDaMochila(equipado?'Retirar':'Equipar',()=>{
      const descoberta=!anel.identificado;
      p.anelEquipado=equipado?-1:indice;anel.identificado=true;
      const mensagem=descoberta?'Você identificou o '+efeito.nome.toLocaleLowerCase('pt-BR')+'. '+efeito.uso:
        efeito.nome+(equipado?' retirado.':' equipado.');
      turnoDaMochila(mensagem,descoberta);
    });
    linhaDeSuprimento(box,'anel',ficha.nome+(equipado?' · Em uso':''),ficha.uso,usar,anel.identificado?efeito:null);
  });
  for(const [nome,count,id] of [['Poção de cura',state.potions,'heal'],['Pergaminho do mapa',state.scrolls,'reveal']]){
    if(!count)continue;
    const row=document.createElement('div');row.className='relic-card';row.textContent=nome+' × '+count;
    row.append(botaoDaMochila('Usar',()=>{close($('chest'));$(id).click();},$(id).disabled));box.append(row);
  }
}

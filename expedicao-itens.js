const suprimentos={
  comida:{nome:'Ração de viagem',palavra:'RAÇÃO',x:5,y:27,uso:'Recupera a saciedade. Comer consome um turno.'},
  armadura:{nome:'Armadura de couro',palavra:'COURO',x:1,y:11,uso:'Equipada, absorve 1 ponto de cada golpe recebido.'},
  anel:{nome:'Anel de força',palavra:'ANEL',x:0,y:14,uso:'Equipado, acrescenta 1 ao dano dos ataques.'}
};
const retratosItens=new Image();
retratosItens.src=new URL(location.pathname.split('/').includes('previa')?'../classico/assets/sprites/items.png':'classico/assets/sprites/items.png',document.baseURI);
function provisoes(){
  return state.provisoes??={comida:0,armadura:0,anel:0,protecao:false,forca:false,saciedade:60};
}
function modificadorAtaque(){
  const p=provisoes();return Number(p.forca)-Number(state.difficulty>0 && p.saciedade===0);
}
function turnoDaMochila(mensagem){
  close($('chest'));stopRoute();advanceCooldowns();
  status(mensagem);
  const trajetos=new Map();enemyTurn(false,trajetos);hud();animateStep(state.hero,trajetos);saveProgress();
}
function botaoDaMochila(texto,acao,bloqueado=false){
  const b=document.createElement('button');b.type='button';b.textContent=texto;b.disabled=bloqueado;b.onclick=acao;return b;
}
function desenharSuprimento(c,tipo,x,y,lado){
  if(!retratosItens.naturalWidth)return;
  const s=suprimentos[tipo];
  c.drawImage(retratosItens,s.x*16,s.y*16,16,16,x,y,lado,lado);
}
function listarProvisoes(){
  const p=provisoes(),box=$('lootList');
  for(const [tipo,item] of Object.entries(suprimentos)){
    if(!p[tipo])continue;
    const row=document.createElement('div'),icone=document.createElement('canvas'),info=document.createElement('div'),descricao=document.createElement('small');
    row.className='relic-card';icone.width=icone.height=32;
    const c=icone.getContext('2d');c.imageSmoothingEnabled=false;desenharSuprimento(c,tipo,0,0,32);
    info.textContent=item.nome+(tipo==='comida'?' × '+p.comida:'');descricao.textContent=item.uso;info.append(descricao);
    const slot=tipo==='armadura'?'protecao':'forca';
    const usar=botaoDaMochila(tipo==='comida'?'Comer':p[slot]?'Retirar':'Equipar',()=>{
      if(tipo==='comida'){if(p.comida<1)return;p.comida--;p.saciedade=61;}
      else p[slot]=!p[slot];
      turnoDaMochila(tipo==='comida'?'Você comeu uma ração.':item.nome+(p[slot]?' em uso.':' guardado.'));
    },tipo==='comida' && p.saciedade>=60);
    row.append(icone,info,usar);box.append(row);
  }
  for(const [nome,count,id] of [['Poção de cura',state.potions,'heal'],['Pergaminho do mapa',state.scrolls,'reveal']]){
    if(!count)continue;
    const row=document.createElement('div');row.className='relic-card';row.textContent=nome+' × '+count;
    row.append(botaoDaMochila('Usar',()=>{close($('chest'));$(id).click();},$(id).disabled));box.append(row);
  }
}

// As matérias-primas acompanham os tesouros das salas e os guardiões da campanha.
const materiais={
  couro:{nome:'Couro',escuro:'#50302b',base:'#ad7144',luz:'#f2bd7e',efeito:'Em expedições, poupa 1 ponto de saciedade a cada três turnos.'},
  cobre:{nome:'Cobre',escuro:'#593b32',base:'#cd855b',luz:'#92f3ce',efeito:'O arco de raio recarrega um turno mais cedo.'},
  malha:{nome:'Malha',escuro:'#444655',base:'#9096ac',luz:'#f0edfc',efeito:'Absorve mais 1 de dano de golpes de força 4 ou superior.'},
  ferro:{nome:'Ferro',escuro:'#424954',base:'#a7b6bd',luz:'#eff8fa',efeito:'Absorve mais 1 de dano a cada golpe recebido.'},
  ouro:{nome:'Ouro',escuro:'#75431e',base:'#e1a332',luz:'#fff39d',efeito:'Recupera 2 de vida ao vencer um inimigo.'},
  diamante:{nome:'Diamante',escuro:'#23546a',base:'#41bcce',luz:'#cbfffc',efeito:'Cada ataque causa mais 1 de dano.'},
  obsidiana:{nome:'Obsidiana',escuro:'#292338',base:'#56446f',luz:'#d3a1fa',efeito:'O manto de sombra reduz a distância em que monstros passivos podem ver você.'},
  netherita:{nome:'Netherita',escuro:'#372d39',base:'#756071',luz:'#ff9b63',efeito:'A espada mantém o inimigo em chamas por um turno extra.'}
};
const moldes={
  cabeca:{nome:'Capacete',custo:3,x:-7,y:-10,linhas:['..ddddddd...','.dbbbbbbbd..','dbbblbbblbd.','dbbbllllbbbd','dbbbdddddldd','.dbd.....dd.']},
  tronco:{nome:'Peitoral',custo:5,x:-7,y:-2,linhas:['.ddd...ddd..','dbbbdddblbd.','dblbbbbblbbd','ddbbblblbbdd','..dbbllbbd..','..dbbbbbbd..','..dlllllld..']},
  pernas:{nome:'Calças',custo:4,x:-5,y:4,linhas:['dbbllllbbd','dbbbddbbbd','dbbd..dbbd','.dbd..dbd.']},
  pes:{nome:'Botas',custo:2,x:0,y:0,linhas:['dbbd','dbld','dbbbd','ddlld']}
};
function oficina(){
  const p=provisoes();
  if(!p.oficina){
    p.oficina={estoque:{},pecas:{},vestido:{},ritmo:0};
    if(p.armadura){
      p.oficina.pecas.couro=['tronco'];
      if(p.protecao)p.oficina.vestido.tronco='couro';
    }
  }
  return p.oficina;
}
function poderAtivo(material){
  const partes=Object.values(oficina().vestido);
  return partes.filter(m=>m===material).length>=2;
}
function defesaArmadura(){
  const partes=Object.keys(oficina().vestido).length;
  return partes===4?2:Number(partes>0);
}
function receberMaterial(quantidade){
  const nomes=Object.keys(materiais);
  const material=nomes[(state.floor-1+Math.abs(state.depth)*(state.depth<0?1:2))%nomes.length];
  const f=oficina();
  f.estoque[material]=(f.estoque[material]||0)+quantidade;
  return '+'+quantidade+' '+materiais[material].nome.toLocaleLowerCase('pt-BR')+' para a forja.';
}
function receberPeitoral(){
  const f=oficina();f.pecas.couro??=[];
  if(f.pecas.couro.includes('tronco'))f.estoque.couro=(f.estoque.couro||0)+3;
  else f.pecas.couro.push('tronco');
}
function desenharPeca(c,slot,id,x,y,tempo){
  const m=materiais[id],linhas=moldes[slot].linhas;
  const faixa=Math.floor(tempo/140)%23;
  for(let j=0;j<linhas.length;j++)for(let i=0;i<linhas[j].length;i++){
    const v=linhas[j][i];if(v==='.')continue;
    const trama=id==='malha' && v==='b' && (i+j)%3===0;
    c.fillStyle=(v==='d'||trama)?m.escuro:v==='l'||(id!=='couro' && i+j===faixa)?m.luz:m.base;
    c.fillRect(x+i,y+j,1,1);
  }
}
function vestirHeroi(tempo,passo){
  const v=oficina().vestido;
  for(const slot of ['pernas','tronco','cabeca']){
    const molde=moldes[slot];
    if(v[slot])desenharPeca(ctx,slot,v[slot],molde.x,molde.y,tempo);
  }
  if(v.pes){
    desenharPeca(ctx,'pes',v.pes,-5-Math.round(passo*2),6+Math.round(passo),tempo);
    desenharPeca(ctx,'pes',v.pes,1+Math.round(passo*2),6-Math.round(passo),tempo);
  }
  for(const id of new Set(Object.values(v))){
    if(!poderAtivo(id))continue;
    const t=tempo/560;
    for(let i=0;i<3;i++){
      const f=t+i*2.094,x=Math.round(Math.cos(f)*8),y=Math.round(Math.sin(f)*7)-1;
      ctx.fillStyle=id==='obsidiana'?materiais[id].base:materiais[id].luz;
      ctx.fillRect(x,y,id==='obsidiana'?3:1,2);
    }
  }
}
function iconePeca(slot,id){
  const c=document.createElement('canvas');c.width=c.height=32;
  c.setAttribute('aria-hidden','true');
  const g=c.getContext('2d');g.scale(2,2);
  desenharPeca(g,slot,id,(16-moldes[slot].linhas[0].length)>>1,(16-moldes[slot].linhas.length)>>1,0);
  return c;
}
function mostrarForja(){
  const f=oficina(),select=$('materialForja');
  if(!select.options.length)for(const [id,m] of Object.entries(materiais))select.add(new Option(m.nome,id));
  const id=select.value,m=materiais[id],saldo=f.estoque[id]||0;
  $('estoqueForja').textContent='Reserva de '+m.nome.toLowerCase()+' · '+saldo+' un. Recolha armas, fragmentos ou vença guardiões para obter materiais.';
  $('poderForja').textContent=(poderAtivo(id)?'Poder ativo. ':'Com duas peças. ')+m.efeito;
  const v=f.vestido;
  $('equipadoForja').textContent='Defesa '+defesaArmadura()+' · '+(Object.keys(v).length?Object.entries(moldes).filter(([s])=>v[s]).map(([s,p])=>p.nome+' de '+materiais[v[s]].nome.toLowerCase()).join(' · '):'Nenhuma peça equipada');
  const lista=$('receitas');lista.replaceChildren();
  for(const [slot,p] of Object.entries(moldes)){
    const feita=f.pecas[id]?.includes(slot),vestida=v[slot]===id;
    const linha=document.createElement('div'),info=document.createElement('div'),legenda=document.createElement('small');
    linha.className='relic-card';info.textContent=p.nome;
    legenda.textContent=vestida?'Em uso':feita?'No baú':p.custo+' unidades de '+m.nome.toLowerCase();
    info.append(legenda);
    const botao=botaoDaMochila(vestida?'Retirar':feita?'Equipar':'Fabricar',()=>{
      if(!$('chest').open || !linha.isConnected)return;
      if(!feita){
        if((f.estoque[id]||0)<p.custo)return;
        f.estoque[id]-=p.custo;(f.pecas[id]??=[]).push(slot);
        saveProgress();mostrarForja();effect('coin');return;
      }
      if(vestida)delete v[slot];else v[slot]=id;
      turnoDaMochila(p.nome+' de '+m.nome.toLowerCase()+(vestida?' voltou ao baú.':' em uso.'));
    },!feita && saldo<p.custo);
    botao.setAttribute('aria-label',botao.textContent+' '+p.nome.toLowerCase()+' de '+m.nome.toLowerCase());
    linha.append(iconePeca(slot,id),info,botao);lista.append(linha);
  }
}
document.getElementById('materialForja').onchange=mostrarForja;

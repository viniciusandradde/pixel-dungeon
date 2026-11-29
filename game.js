const $ = id => document.getElementById(id);
const words = [
  ['LOBO','🐺','Uiva para a lua.'], ['FOGO','🔥','Ilumina as tochas.'],
  ['GATO','🐱','Mia e gosta de dormir.'], ['PATO','🦆','Nada e faz quá-quá.'],
  ['BOLA','⚽','Rola pelo chão.'], ['CASA','🏠','É onde podemos morar.'],
  ['SAPO','🐸','Salta perto da lagoa.'], ['LUA','🌙','Brilha no céu à noite.'],
  ['SOL','☀️','Ilumina e aquece o dia.'], ['URSO','🐻','É grande e tem muito pelo.'],
  ['DADO','🎲','Tem seis lados e aparece em muitos jogos.'], ['VACA','🐄','Muge e vive na fazenda.'],
  ['PEIXE','🐟','Respira e nada debaixo da água.'], ['TREM','🚂','Anda sobre trilhos.'],
  ['PIPA','🪁','Voa presa a uma linha.'], ['LEÃO','🦁','Tem juba e ruge.'],
  ['MAPA','🗺️','Ajuda a encontrar o caminho.'], ['OURO','🪙','Metal amarelo que brilha.']
];

const directions = [[0,-1],[-1,0],[0,1],[1,0]];
const cols = 19, rows = 13;
const canvas = $('map'), ctx = canvas.getContext('2d'), main = document.querySelector('main');
let state,active,audio=true,audioContext,routeTimer,deck=[],tile,ox,oy,zoomed=false;
let motion = null, animationFrame = 0;
const stepMillis = 165;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const distance = (a,b) => Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const owl=new Image();owl.src='assets/luma.png';owl.onload=()=>draw();
const sounds={book:new Audio('assets/livro.ogg'),coin:new Audio('assets/moedas.ogg'),spell:new Audio('assets/runa.mp3')};
function effect(name) {
  if (!audio) return;
  const sound = sounds[name];
  sound.volume = .45;
  sound.currentTime = 0;
  sound.play().catch(()=>tone([392,523]));
}
function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function speak(message) {
  if (!audio || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = 'pt-BR';
  utterance.rate = .85;
  speechSynthesis.speak(utterance);
}
function tone(notes) {
  if (!audio || !window.AudioContext) return;
  try {
    audioContext ??= new AudioContext();
    audioContext.resume().catch(() => {});
    notes.forEach((frequency, index) => {
      const time = audioContext.currentTime + index * .09;
      const oscillator = audioContext.createOscillator(), volume = audioContext.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.value = frequency;
      volume.gain.setValueAtTime(.12, time);
      volume.gain.exponentialRampToValueAtTime(.001, time + .17);
      oscillator.connect(volume).connect(audioContext.destination);
      oscillator.start(time);
      oscillator.stop(time + .17);
    });
  } catch {}
}
function status(message) { $('status').textContent = message; }
function stopRoute() { clearTimeout(routeTimer); if (state) state.path = []; }
function show(dialog) {

  stopRoute();
  main.inert = true;
  dialog.showModal();
}
function close(dialog) { main.inert = false; dialog.close(); }
function newFloor() {
  motion = null;

  stopRoute();
  if (!deck.length) {
    const previous = state.word;
    deck = shuffle(words);
    if (deck[0][0] === previous) deck.push(deck.shift());
  }
  [state.word, state.icon, state.clue] = deck.shift();
  state.grid = Array.from({length:rows}, () => Array(cols).fill(0));
  state.seen = new Set();
  state.mark = null;
  state.hero = {x:2,y:2};
  const rooms = [
    {x:1,y:1,w:5,h:4}, {x:8,y:1,w:4,h:4}, {x:14,y:2,w:4,h:4},
    {x:1,y:7,w:5,h:5}, {x:8,y:7,w:4,h:4}, {x:14,y:8,w:4,h:4}
  ];
  // Move the five outer rooms within their own sectors, keeping every corridor connected.
  for(const room of rooms.slice(1)){
    room.w=Math.max(3,room.w-Math.floor(Math.random()*2));
    room.h=Math.max(3,room.h-Math.floor(Math.random()*2));
    room.x=Math.min(cols-room.w-1,room.x+Math.floor(Math.random()*2));
    room.y=Math.min(rows-room.h-1,room.y+Math.floor(Math.random()*2));
  }
  const centers = rooms.map(({x,y,w,h}) => {
    for (let j=y;j<y+h;j++) for (let i=x;i<x+w;i++) state.grid[j][i] = Math.random()<.15 ? 2 : 1;
    return {x:x+Math.floor(w/2),y:y+Math.floor(h/2)};
  });
  // Connect all six rooms and retain one alternate route around the floor.
  const edges = shuffle([[0,1],[1,2],[0,3],[3,4],[4,5],[2,5],[1,4]]);
  const groups = centers.map((_,i)=>i);
  let spare = 1;
  for (const [from,to] of edges) {
    const group = groups[from], nextGroup = groups[to];
    if (group === nextGroup) {
      if (!spare) continue;
      spare--;
    } else {
      groups.forEach((value,i)=>{ if(value===nextGroup)groups[i]=group; });
    }
    let {x,y} = centers[from];
    const target = centers[to];
    const axes = Math.random()<.5 ? ['x','y'] : ['y','x'];
    for (const axis of axes) {
      while ((axis === 'x' ? x : y) !== target[axis]) {
        state.grid[y][x] ||= 1;
        if (axis === 'x') x += Math.sign(target.x-x);
        else y += Math.sign(target.y-y);
      }
    }
  }
  const spots = shuffle(rooms.slice(1).flatMap(({x,y,w,h}) =>
    Array.from({length:w*h}, (_, i) => ({x:x+i%w,y:y+Math.floor(i/w)}))));
  const kind=(state.floor-1)%gear.length;
  const encounters=1+(stage()%3===0?1:0);
  state.entities=[{...centers[5],type:'stairs'}, {x:3,y:2,type:'owl'},
    {x:2,y:3,type:'relic',kind}, {type:'guardian',maxHP:5+Math.floor(stage()/4)+Math.min(8,worldIndex())}];
  if(state.floor===1) Object.assign(state.entities[3],{x:5,y:3});
  if(encounters===2) state.entities.push({type:'guardian',maxHP:6});
  state.entities.push({type:'gem',kind},{type:'gem',kind},{type:'relic',kind:(kind+1)%4},{type:'potion'},{type:'scroll'});
  for(const ent of state.entities.filter(e=>e.x===undefined)){
    let spot=spots.pop(); if(same(spot,centers[5]))spot=spots.pop();Object.assign(ent,spot);
  }
  if(isBoss()) Object.assign(state.entities[0],{maxHP:12+worldIndex()*2});
  revealNearby();
  hud();
  status(world().story+' Toque no piso para caminhar.');
  draw();
}
function same(a,b) { return a.x===b.x && a.y===b.y; }
function id(x,y) { return y*cols+x; }
function clearLine(x,y) {
  let {x:cx,y:cy} = state.hero;
  const dx = Math.abs(x-cx), dy = -Math.abs(y-cy);
  const sx = Math.sign(x-cx), sy = Math.sign(y-cy);
  let error = dx+dy;
  while (cx!==x || cy!==y) {
    const twice = 2*error;
    if (twice>=dy) { error+=dy; cx+=sx; }
    if (twice<=dx) { error+=dx; cy+=sy; }
    if ((cx!==x || cy!==y) && !state.grid[cy][cx]) return false;
  }
  return true;
}
function revealNearby() {
  state.visible = new Set();
  for (let y=0;y<rows;y++) for (let x=0;x<cols;x++) {
    if (Math.hypot(x-state.hero.x,y-state.hero.y)<=4 && clearLine(x,y)) {
      state.visible.add(id(x,y));
      state.seen.add(id(x,y));
    }
  }
}
function pathTo(target, knownOnly = false, occupied = null) {
  const queue = [state.hero], previous = new Map([[id(state.hero.x,state.hero.y),null]]);
  for (let i=0;i<queue.length;i++) {
    const point = queue[i];
    if (same(point,target)) {
      const path = [];
      let step = point;
      while (!same(step,state.hero)) { path.push(step); step = previous.get(id(step.x,step.y)); }
      return path.reverse();
    }
    for (const [dx,dy] of directions) {
      const x = point.x+dx, y = point.y+dy;
      const key = id(x,y);
      if (occupied?.has(key) || !state.grid[y]?.[x] || previous.has(key) || (knownOnly && !state.seen.has(key))) continue;
      previous.set(key,point);
      queue.push({x,y});
    }
  }
  return null;
}
function walk(path) {

  stopRoute();
  if (!path) { status('Explore mais perto antes de tocar nesse piso.'); draw(); return; }
  state.path = path;
  function tick() {
    if (main.inert) return;
    const next = state.path.shift();
    if (next) {
      step(next);
      if (state.path.length) routeTimer = setTimeout(tick, stepMillis);
    } else { interact();saveProgress(); }
  }
  tick();
}
function guardians() {
  return state.entities.filter(ent => ent.type==='guardian' && !ent.done);
}

function enemyTurn(waiting, tracks) {
  if (!state.bag.some(Boolean)) return;
  for (const foe of guardians()) {
    if (!state.visible.has(id(foe.x,foe.y))) continue;
    const initialDistance=distance(foe,state.hero);
    if (initialDistance>1) {
      const occupied = new Set(state.entities.filter(e=>!e.done && e!==foe).map(e=>id(e.x,e.y)));
      const path = pathTo(foe,false,occupied);
      const next = path?.at(-2);
      if (next) {
        tracks.set(foe,{x:foe.x,y:foe.y});
        Object.assign(foe,next);
      }
    }
    if (distance(foe,state.hero)===1) {
      stopRoute(); state.mark=foe;
      if (waiting) {
        encounter(foe);
        if (fight && initialDistance>1) {
          fight.primed=true;
          foe.primed=true;
          renderAttacks();
          $('feedback').textContent='Você esperou em posição. Seu próximo golpe tem +2 de dano.';
        }
        return;
      }
      status(world().foe+' ao lado! Toque nele para lutar ou deslize para recuar.');
    }
  }
}

function animateStep(heroFrom, tracks) {
  cancelAnimationFrame(animationFrame);
  motion=null;
  if(reducedMotion.matches || main.inert){draw();return;}
  motion={heroFrom,tracks,start:performance.now()};
  function frame(now){
    if (!motion) return;
    if(now-motion.start>=stepMillis)motion=null;
    draw();
    if(motion)animationFrame=requestAnimationFrame(frame);
  }
  animationFrame=requestAnimationFrame(frame);
}

function step(point) {
  if (main.inert || distance(state.hero,point)!==1 || !state.grid[point.y]?.[point.x]) return;
  const foe=guardians().find(ent=>same(ent,point));
  if(foe){stopRoute();encounter(foe);draw();saveProgress();return;}
  const from=state.hero;
  state.hero=point;
  revealNearby();
  interact();
  const tracks=new Map();
  if(!main.inert)enemyTurn(false,tracks);
  hud();
  animateStep(from,tracks);
  saveProgress();
}

$('waitTurn').onclick=()=>{
  if(main.inert)return;
  stopRoute();
  status('Você aguardou um turno.');
  const tracks=new Map();
  enemyTurn(true,tracks);
  hud();
  animateStep(state.hero,tracks);
  saveProgress();
};

function displayPosition(entity,from) {
  if(!from || !motion)return entity;
  const t=Math.min(1,Math.max(0,(performance.now()-motion.start)/stepMillis));
  const blend=t*t*(3-2*t);
  return {x:from.x+(entity.x-from.x)*blend,y:from.y+(entity.y-from.y)*blend};
}
const sprites = {
  hero: ['.....yyyy.......','....yggggy......','...gggggggg.....','..gggggggggg....','...bsssssbb.....','...sfbsbfss.....','....ssssss......','..ggrrrrrgg.....','.ggggrrygggg....','.sgggyyggggs....','..sgggggggs.....','...ggyyyyg......','....bb..bb......','...bbb..bbb.....','...yyy..yyy.....','................'],
  guardian: ['.r....r.','.rr..rr.','.rrrrrr.','rryrryrr','rrrrrrrr','.rfsfr..','..rrrr..','.rr..rr.'],
  chest: ['........','.yyyyyy.','ybbybby.','yyyyyyyy','ybbybbby','ybbbybby','yyyyyyyy','........'],
  potion: ['...yy...','...ss...','...ss...','..srrs..','.srrrrs.','.srrfrs.','..ssss..','........'],
  scroll: ['........','.yyyyyy.','.yffffy.','..fyff..','..fyyf..','.yffffy.','.yyyyyy.','........']
};
const palette = {v:'#8e64b4',g:'#68d9b0',s:'#d5ab83',f:'#fff1dc',b:'#3a776d',r:'#a95b80',y:'#f6bb63'};
// Original map sprites. Each letter selects one of four shades of the world's creature.
const creatures = [
  ['.....h......','....hh..hh..','...hgg.hh...','....gggg....','...dddddd...','..dggggggd..','..dgfgfggh..','...gggggg...','....gddg....','...dd..dd...'],
  ['....hhhh....','...hggggh...','..hgdhhdgh..','..hgdhgdgh..','..hggddggh..','...hggggh.ff','...dddddg.gf','.gggggggggg.','gggggggggg..','.ddddddddd..'],
  ['.....hh.....','...hghhgh...','....dffd....','..dggddggd..','.ggghddhggg.','d.gghddhgg.d','..gghddhgg..','.d.gghhgg.d.','d...dddd...d','...d....d...'],
  ['....dddd....','...dggggd...','..dgffffgd..','..dgfdhfgd..','...dfhhfd...','..dgffffgd..','.dggffffggd.','d..gffffg..d','...ggffgg...','..hh....hh..'],
  ['.....hh.....','..d.hggg.d..','.d.dggggd.d.','d..ggddgg..d','..ddgffgdd..','.d.gggggg.d.','d..hggggh..d','..d.hhhh.d..','.d........d.','d..........d'],
  ['.......hhh..','......hgggh.','.....hggfgh.','.....hgggghh','..g.hgggg...','.gghggggh...','g..ggggh....','g...gddg....','.ggdd..dd...','............'],
  ['.h..........','.gh....hhh..','.ggh..hgfgh.','..gghhgggghh','...ggggggh..','..hgggggh...','.hhggggd....','....gdd.....','...hd.hd....','............'],
  ['..h.....h...','..gh...gh...','...ghhgh....','...gffgg....','..hgddggh...','...ggggg....','..ggghggg...','.gh..dd.hg..','h...d..d..h.','...h....h...'],
  ['....hhhh....','...hggggh...','..hggggggh..','..hgfgfggh..','...hggggh...','..gggggggg..','.gg.gg.gg.g.','g.g.g..g.g.g','.gg.g..g.gg.','....g..g....'],
  ['...dd..dd...','...gh..hg...','...gh..hg...','....gggg....','...gfgfgg...','...ggghgg...','....gggg..h.','...ggggggh..','..gggddgg...','..dd...dd...'],
  ['.....h......','....hgh.....','...hgggh....','..hgggggh...','.hggffgggh..','..ggddggg...','...ggggg....','..ggddggg...','.ggd..dggg..','hd.....d..h.']
];
const creatureColors = ['#79c767','#dbad8b','#deb45e','#9ddded','#ba85e8','#eb8258','#ddd6bb','#df9956','#70c4bb','#bab0e9','#a58bd0'];
function paintSprite(context, matrix, colors, x, y, side) {
  const unit=Math.max(1,Math.floor(side/(Math.max(matrix.length,matrix[0].length)+1)));
  const left=Math.round(x+(side-unit*matrix[0].length)/2);
  const top=Math.round(y+(side-unit*matrix.length)/2);
  matrix.forEach((row,sy)=>[...row].forEach((pixel,sx)=>{
    if(!colors[pixel])return;
    context.fillStyle=colors[pixel];
    context.fillRect(left+sx*unit,top+sy*unit,unit,unit);
  }));
}
const looks=[
  {name:'Mensageira',cloak:'#68d9b0',trim:'#3a776d',face:'#d5ab83'},
  {name:'Copista',cloak:'#84aafb',trim:'#354d88',face:'#a77959'},
  {name:'Alquimista',cloak:'#e7ba70',trim:'#866a37',face:'#d3b49e'},
  {name:'Arquivista',cloak:'#c08edc',trim:'#704988',face:'#986548'}
];
const feats=[
  ['Primeira página','Acerte um desafio de escrita.'],
  ['Selo aberto','Vença um chefe de capítulo.'],
  ['Forma suprema','Eleve uma arma ao nível 10.'],
  ['Nome de Lume','Restaure o último mundo.']
];
let appearance=0, earned=new Set();
try{
  const data=JSON.parse(localStorage.getItem('luma-acervo')||'{}');
  if(Number.isInteger(data.look)&&looks[data.look])appearance=data.look;
  if(Array.isArray(data.earned))earned=new Set(data.earned);
}catch{}
function storeCollection(){
  try{localStorage.setItem('luma-acervo',JSON.stringify({look:appearance,earned:[...earned]}));}catch{}
}
function unlockFeat(index){
  if(!earned.has(index)){earned.add(index);storeCollection();}
}
function card(index){
  const image=document.createElement('span');
  image.className='art-card';image.setAttribute('aria-hidden','true');
  image.style.backgroundPosition=(index%4*100/3)+'% '+Math.floor(index/4)*50+'%';
  return image;
}
function heroColors(){
  const look=looks[appearance];return {...palette,g:look.cloak,b:look.trim,s:look.face};
}
function showLooks(){
  const portraits=$('looks');portraits.replaceChildren();
  looks.forEach((look,i)=>{
    const b=document.createElement('button');b.append(card(i),look.name);
    b.setAttribute('aria-pressed',String(i===appearance));
    b.onclick=()=>{appearance=i;storeCollection();showLooks();portraits.children[i].focus();draw();};
    portraits.append(b);
  });
  document.querySelector('.brand').firstElementChild.replaceWith(card(appearance));
}
function showMedals(){
  const list=$('medals');list.replaceChildren();
  feats.forEach(([name,goal],i)=>{
    const row=document.createElement('div');row.className='medal'+(earned.has(i)?'':' locked');
    const details=document.createElement('div'), hint=document.createElement('small');
    hint.textContent=earned.has(i)?'Conquistada':goal;
    details.append(name,hint);row.append(card(8+i),details);list.append(row);
  });
}
function sprite(name,x,y){paintSprite(ctx,sprites[name],name==='hero'?heroColors():palette,x,y,tile);}
function paintCreature(context,x,y,side){
  paintSprite(context,creatures[worldIndex()],{d:'#23323a',g:creatureColors[worldIndex()],h:'#ffdf9c',f:'#fff7e1'},x,y,side);
}
function draw() {
  if (!state) return;
  const {width,height} = canvas.getBoundingClientRect();
  const density = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width*density), pixelHeight = Math.round(height*density);
  if (canvas.width!==pixelWidth || canvas.height!==pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  ctx.setTransform(density,0,0,density,0,0);
  ctx.fillStyle = '#14222a';
  ctx.fillRect(0,0,width,height);
  tile = Math.round(Math.max(50, Math.min(86, height/6)) * (zoomed ? 1.35 : 1));
  const heroDisplay=displayPosition(state.hero,motion?.heroFrom);
  ox = Math.round((width-cols*tile)/2);
  oy = Math.round((height-rows*tile)/2);
  if (height < rows*tile) oy = Math.round(Math.min(0,Math.max(height-rows*tile,height/2-(heroDisplay.y+.5)*tile)));
  if (width < cols*tile) ox = Math.round(Math.min(0,Math.max(width-cols*tile,width/2-(heroDisplay.x+.5)*tile)));
  for (let y=0;y<rows;y++) for (let x=0;x<cols;x++) {
    const key = id(x,y);
    if (!state.seen.has(key)) continue;
    const px = ox+x*tile, py = oy+y*tile;
    const floor = state.grid[y][x];
    const alternate = (x*11+y*19)%4 === 0;
    ctx.fillStyle = floor ? alternate ? world().light : world().stone : '#303e45';
    ctx.fillRect(px,py,tile-1,tile-1);
    ctx.fillStyle = floor ? '#627571' : '#77847e';
    ctx.fillRect(px,py,tile-1,floor ? 1 : Math.round(tile*.25));
    if (!floor) {
      ctx.fillStyle='#495b60';
      ctx.fillRect(px+2,py+tile*.3,tile*.45,tile*.26);
      ctx.fillRect(px+tile*.52,py+tile*.3,tile*.45,tile*.26);
      ctx.fillRect(px+tile*.25,py+tile*.62,tile*.62,tile*.28);
      if ((x+2*y)%7===0) {
        ctx.fillStyle='#753f30'; ctx.fillRect(px+tile*.43,py+tile*.42,tile*.12,tile*.35);
        ctx.fillStyle='#ff9a48'; ctx.fillRect(px+tile*.38,py+tile*.22,tile*.23,tile*.28);
        ctx.fillStyle='#ffe492'; ctx.fillRect(px+tile*.44,py+tile*.17,tile*.10,tile*.26);
      }
    }
    if(floor===2 && (x+y)%3===0){
      ctx.font=Math.round(tile*.29)+'px system-ui';
      ctx.fillText(['🌱','🪸','🌵','❄','💎','🌋','☁','⚙','🪸','✧','📚'][worldIndex()],px+tile*.57,py+tile*.7);
    }
    if (floor===2) {
      ctx.fillStyle = '#486559';
      ctx.fillRect(px+4,py+tile-8,2,5);
      ctx.fillRect(px+7,py+tile-10,2,6);
    }
    if (!state.visible.has(key)) {
      ctx.fillStyle = '#100d166e';
      ctx.fillRect(px,py,tile,tile);
    }
  }
  for (const {x,y} of state.path) {
    ctx.fillStyle = '#d49a5e';
    ctx.fillRect(ox+x*tile+tile/2-2,oy+y*tile+tile/2-2,4,4);
  }
  for (const ent of state.entities) {
    if (ent.done || !state.seen.has(id(ent.x,ent.y))) continue;
    const pos=displayPosition(ent,motion?.tracks.get(ent));
    const px = ox+pos.x*tile, py = oy+pos.y*tile;
    if (ent.type==='owl') {
      if (owl.complete && owl.naturalWidth) ctx.drawImage(owl,px+tile*.16,py+tile*.14,tile*.68,tile*.68);
      else sprite('guardian',px,py);
    } else if (ent.type==='stairs' && isBoss()) {
      drawToken(px,py,true);
    } else if (ent.type==='stairs') {
      for (let i=0;i<4;i++) {
        ctx.fillStyle = complete() ? ['#ffce85','#c09863','#947148','#644e36'][i] : ['#957888','#755d70','#584453','#40333e'][i];
        ctx.fillRect(px+3+i,py+3+i*(tile-6)/4,tile-6-i*2,(tile-6)/4-1);
      }
    } else if(ent.type==='guardian') drawToken(px,py,false);
    else if(ent.type==='gem' || ent.type==='relic'){
      ctx.fillStyle=gear[ent.kind].color;
      if(ent.type==='gem'){ctx.beginPath();ctx.moveTo(px+tile*.5,py+tile*.22);ctx.lineTo(px+tile*.72,py+tile*.47);ctx.lineTo(px+tile*.5,py+tile*.8);ctx.lineTo(px+tile*.28,py+tile*.47);ctx.closePath();ctx.fill();}
      else drawWeapon(ctx,ent.kind,state.bag[ent.kind]||1,px,py,tile);
    } else sprite(ent.type,px,py);
    if (state.mark === ent) {
      ctx.strokeStyle = '#ffcd80';
      ctx.lineWidth = 2;
      ctx.strokeRect(px+2,py+2,tile-4,tile-4);
    }
  }
  const hx = ox+heroDisplay.x*tile, hy = oy+heroDisplay.y*tile;
  const glow = ctx.createRadialGradient(hx+tile/2,hy+tile/2,0,hx+tile/2,hy+tile/2,tile*1.45);
  glow.addColorStop(0,'#fdb86336');
  glow.addColorStop(1,'#fdb86300');
  ctx.fillStyle = glow;
  ctx.fillRect(hx-tile,hy-tile,tile*3,tile*3);
  ctx.fillStyle='#eee9a0'; ctx.fillRect(hx+tile*.23,hy+tile*.93,tile*.54,3);
  sprite('hero',hx,hy);
}
function stage(){return (state.floor-1)%stagesPerWorld+1;}
function worldIndex(){return Math.floor((state.floor-1)/stagesPerWorld);}
function world(){return worlds[worldIndex()];}
function isBoss(){return stage()%11===0;}
function complete(){return state.entities.every(e=>e.type!=='guardian'||e.done);}
const art=worlds.map((_,i)=>{
  const img=new Image();
  img.src='assets/mundo-'+String(i).padStart(2,'0')+'.webp';
  img.onload=()=>draw();
  return img;
});
function drawToken(x,y,boss){
  if(!boss){
    ctx.fillStyle='#16212488';
    ctx.beginPath();ctx.ellipse(x+tile*.5,y+tile*.8,tile*.31,tile*.07,0,0,2*Math.PI);ctx.fill();
    paintCreature(ctx,x,y,tile);
    return;
  }
  const size=.83;
  ctx.save();
  ctx.translate(x+tile/2,y+tile/2);
  const r=tile*size/2;
  ctx.fillStyle=boss?'#fac984':'#cd9490';
  ctx.beginPath();ctx.arc(0,0,r+2,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();
  if(boss&&art[worldIndex()].naturalWidth)ctx.drawImage(art[worldIndex()],-r,-r,2*r,2*r);
  else {ctx.fillStyle=world().stone;ctx.fillRect(-r,-r,2*r,2*r);ctx.font=r*1.45+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(world().icon,0,0);}
  ctx.restore();
}
// Each upgrade adds length, facets or branches to the silhouette.
function drawWeapon(c,kind,level,x,y,size){
  c.save();c.translate(x+size/2,y+size/2);c.scale(size/50,size/50);
  c.strokeStyle=gear[kind].color;c.fillStyle=gear[kind].color;c.lineWidth=2.4;
  const reach=11+level;
  function shape(points,fill=true){c.beginPath();points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));if(fill){c.closePath();c.fill();}else c.stroke();}
  if(kind===3){shape([[-9-level/2,-12],[0,-reach],[9+level/2,-12],[10,5],[0,reach],[-10,5]]);c.fillStyle='#355542';shape([[-6,-8],[0,-11],[6,-8],[4,5],[0,10],[-4,5]]);}
  else if(kind===1){shape([[-9,-reach],[3+level/2,-9],[8+level/2,0],[3+level/2,9],[-9,reach],[-5,0],[-9,-reach]],false);shape([[-16,0],[16,0]],false);shape([[18,0],[11,-4],[11,4]]);}
  else {c.rotate(.58);shape([[0,-reach],[-3-level/4,-5],[0,kind===2?1:7],[3+level/4,-5]]);shape([[0,-3],[0,19]],false);if(kind===0)shape([[-8,6],[8,6]],false);}
  for(let i=1;i<=level;i++){c.fillStyle=i===10?'white':gear[kind].color;const a=i*2.4;c.fillRect(Math.cos(a)*17,Math.sin(a)*17,2,2);}
  c.restore();
}
function weaponIcon(kind,level){const icon=document.createElement('canvas');icon.width=icon.height=52;icon.style.cssText='position:static;width:42px;height:42px;min-height:0';drawWeapon(icon.getContext('2d'),kind,level,0,0,52);return icon;}
const saveKey='pixel-luma-campanha-v1';
let checkpoint, savedScene;
try {
  const stored = JSON.parse(localStorage.getItem(saveKey));
  if (stored && [1,2].includes(stored.level) && Number.isInteger(stored.floor)
      && stored.floor >= 1 && stored.floor <= lastStage && stored.bag?.length === 4 && stored.gems?.length === 4) {
    const {scene, ...stageStart} = stored;
    checkpoint = stageStart;
    savedScene = scene;
  }
} catch {}

function saveProgress() {
  if (!checkpoint || !state || fight?.locked) return;
  const {grid, hero, entities, word, icon, clue, health, bag, gems, potions, scrolls} = state;
  const scene = {grid, hero, entities, word, icon, clue, health, bag, gems, potions, scrolls,
    seen:[...state.seen], deck, victory:$('victory').open,
    opponent:fight ? entities.indexOf(active) : -1, ready:fight?.ready || false};
  try { localStorage.setItem(saveKey, JSON.stringify({...checkpoint, scene})); } catch {}
}

function resumeStage() {
  if (!savedScene) { startStage(checkpoint); return; }
  const {seen, victory, opponent, ready, deck:remaining, ...fields} = savedScene;
  savedScene = null;
  state = {...checkpoint, ...fields, seen:new Set(seen), path:[], mark:null};
  deck = remaining;
  revealNearby(); hud(); draw();
  if (victory) { win(); return; }
  if (opponent >= 0) {
    const ent = state.entities[opponent];
    encounter(ent, ent.type === 'relic' || ent.type === 'gem');
    if (ready && fight && !fight.item) {
      fight.ready = true; $('spell').hidden = true; renderAttacks();
    }
  } else status('Aventura retomada. Toque no piso para continuar.');
}

function startStage(data) {
  const {level, floor, bag, gems, potions, scrolls} = data;
  checkpoint = {level, floor, bag:[...bag], gems:[...gems], potions, scrolls};
  state = {...checkpoint, bag:[...bag], gems:[...gems], health:16, path:[]};
  savedScene = null;
  newFloor(); saveProgress();
}
function hud(){
  $('floor').textContent=world().name+' · Fase '+stage()+'/22';
  $('health').textContent='♥ '+state.health+'/16';
  const foes=state.entities.filter(e=>e.type==='guardian');
  const canPrepare=state.bag.some(Boolean) && foes.some(e=>!e.done && distance(e,state.hero)===2 && state.visible.has(id(e.x,e.y)));
  $('waitTurn').textContent=canPrepare?'Preparar golpe':'Esperar';
  $('waitTurn').title='Gaste um turno. Se um guardião se aproximar até você, seu primeiro golpe ganha +2.';
  $('progress').textContent='Guardiões '+foes.filter(e=>e.done).length+'/'+foes.length;
  $('guide').textContent = !state.bag.some(Boolean) ? 'Buscar arma' : complete() ? (isBoss() ? 'Ir ao chefe' : 'Ir à saída') : 'Ir ao guardião';
  $('heal').textContent='Poção ('+state.potions+')';$('heal').disabled=state.health>=16||state.potions<1;
  $('reveal').textContent='Mapa ('+state.scrolls+')';$('reveal').disabled=!state.scrolls||state.seen.size===cols*rows;
}
let fight=null, timer=0;
function loot(ent){
  const k=ent.kind;
  if(ent.type==='gem')state.gems[k]++;
  else if(state.bag[k])state.gems[k]++;
  else state.bag[k]=1;
  if(state.bag[k]){state.bag[k]=Math.min(10,state.bag[k]+state.gems[k]);state.gems[k]=0;}
  ent.done=true;if(state.bag[k]===10)unlockFeat(2);effect('coin');
  status(state.bag[k]?gear[k].name+' no baú · nível '+state.bag[k]:'Fragmento de '+gear[k].element+' guardado no baú.');
  hud();draw();saveProgress();
}
function interact(){
  const ent=state.entities.find(e=>!e.done&&same(e,state.hero));
  if(!ent)return;
  if(ent.type==='stairs'){
    if(!complete()){status('Encontre os guardiões antes de atravessar.');return;}
    if(isBoss()){encounter(ent);return;}
    win();return;
  }
  if(ent.type==='guardian'){encounter(ent);return;}
  if(ent.type==='relic'||ent.type==='gem'){
    if(state.level===2)encounter(ent,true);
    else loot(ent);
    return;
  }
  if(ent.type==='owl'){const line=world().story+' '+state.clue+' '+state.word+'.';speak(line);status(line);return;}
  ent.done=true;
  if(ent.type==='potion')state.potions++;else state.scrolls++;
  effect('coin');hud();status('Item recolhido!');
}
function encounter(ent,item=false){
  active=ent;
  fight={item,boss:ent.type==='stairs',turn:ent.round||1,hp:ent.hp??ent.maxHP??0,ready:false,locked:false,cool:ent.cool||[0,0,0,0],burn:ent.burn||0,primed:!!ent.primed};
  if(!item && !state.bag.some(Boolean)){
    fight=null;active=null;stopRoute();status('Pegue primeiro a arma colorida ao lado da entrada. Toque em Guiar para encontrá-la.');return;
  }
  $('portrait').style.backgroundImage='url('+art[worldIndex()].src+')';
  $('encounter').textContent=item?'Guardar no baú':fight.boss?(stage()===11?'Eco de '+world().boss:world().boss):world().foe;
  $('feedback').textContent='';
  $('impact').textContent='';$('portrait').classList.remove('hit');$('combat').classList.remove('supreme');
  $('combat').dataset.kind=item?'loot':fight.boss?'boss':'duel';
  show($('combat'));beginTurn();drawDuel();
}
let duelFrame=0;
function animateDuel(attacker){
  cancelAnimationFrame(duelFrame);
  if(fight?.item || fight?.boss || reducedMotion.matches)return;
  const start=performance.now();
  function frame(now){
    if(!fight || !$('combat').open)return;
    const t=Math.min(1,(now-start)/260);
    const lunge=Math.sin(t*Math.PI)*17;
    drawDuel(attacker==='hero'?lunge:0,attacker==='foe'?-lunge:0);
    if(t<1)duelFrame=requestAnimationFrame(frame);
  }
  duelFrame=requestAnimationFrame(frame);
}
function drawDuel(heroOffset=0,foeOffset=0){
  const arena=$('duel');
  if(!fight || fight.item || fight.boss)return;
  const c=arena.getContext('2d'), w=arena.width, h=arena.height;
  c.clearRect(0,0,w,h);
  const y=h*.75;
  c.fillStyle=world().stone;c.fillRect(0,y,w,h-y);
  c.fillStyle=world().light;c.fillRect(0,y,w,3);
  for(const x of [w*.28,w*.71]){
    c.fillStyle='#131a21a6';c.beginPath();c.ellipse(x,y+5,32,5,0,0,2*Math.PI);c.fill();
  }
  paintSprite(c,sprites.hero,heroColors(),w*.28-40+heroOffset,y-66,80);
  paintCreature(c,w*.71-40+foeOffset,y-66,80);
}
function life(){
  $('heroHP').max=16;$('heroHP').value=state.health;$('heroLife').textContent=state.health+'/16';
  $('foeHP').max=active.maxHP||1;$('foeHP').value=fight.hp;$('enemyLife').textContent=fight.hp+'/'+active.maxHP;
}
function enemyIntent(){
  const cycle=(fight.turn-1+worldIndex())%3;
  const bossBonus=fight.boss?(fight.hp<=active.maxHP/2?2:1):0;
  if(cycle===1)return {name:'Golpe carregado',damage:4+bossBonus};
  if(cycle===2)return {name:'Recuperando o fôlego',damage:0};
  return {name:'Golpe rápido',damage:2+bossBonus};
}
function beginTurn(){
  const item=fight.item;
  fight.ready=!item&&state.level===2;
  document.querySelector('.life').hidden=item;
  $('turn').textContent=item?'Escreva para recolher o tesouro.':'Turno '+fight.turn+' · Sua vez';
  $('intent').hidden=item;
  if(!item){
    const intent=enemyIntent();
    $('intent').textContent='Próxima ação · '+intent.name+' · '+intent.damage+' de dano';
    $('intent').classList.toggle('heavy',intent.damage>=4);
  }
  $('escape').disabled=false;
  $('spell').hidden=fight.ready;
  $('entry').value='';
  if(item){
    const g=gear[active.kind];
    fight.answer=active.type==='gem'?g.element.toLocaleUpperCase('pt-BR'):g.word;
    const gaps={ESPADA:'ES_A_A',FLECHA:'FL_CH_',LANÇA:'LA_ÇA',ESCUDO:'ES_U_O',FOGO:'F_GO',RAIO:'R_IO',GELO:'G_LO',TERRA:'T_R_A'};
    fight.prompt=stage()<=4?'Escreva '+fight.answer+' para guardar o tesouro.':'Complete '+gaps[fight.answer]+'. Ouça a palavra e escreva por inteiro.';
    fight.spoken='A palavra é '+fight.answer+'. Escreva para guardar o tesouro.';
  }else{
    const w=fight.turn===1?[state.word,state.icon]:words[(state.floor+fight.turn-2)%words.length];
    fight.answer=w[0][0];fight.prompt=w[1]+' '+w[0]+'. Digite a primeira letra para liberar o ataque.';
    life();
  }
  fight.attempts=0;
  $('prompt').textContent=fight.prompt;$('entry').maxLength=item?20:2;
  if(!fight.ready)speak(fight.spoken||fight.prompt);
  renderAttacks();
}
$('spell').onsubmit=e=>{
  e.preventDefault();
  if(!fight||fight.locked||fight.ready)return;
  const v=$('entry').value.trim().normalize('NFC').toLocaleUpperCase('pt-BR');
  if (v !== fight.answer) {
    fight.attempts++;
    const hint = fight.item
      ? (fight.attempts === 1 ? 'Começa com '+fight.answer[0]+' e tem '+fight.answer.length+' letras.' : 'Leia devagar: '+[...fight.answer].join(' · ')+'.')
      : 'Veja o começo da palavra. Digite '+fight.answer+'.';
    $('feedback').textContent = hint;
    speak(hint); $('entry').select(); return;
  }
  unlockFeat(0);
  if(fight.item){const ent=active;leave();loot(ent);return;}
  fight.ready=true;$('spell').hidden=true;$('feedback').textContent='Letra certa! Agora escolha seu ataque.';
  renderAttacks();saveProgress();
};
$('hear').onclick=()=>speak(fight.spoken||fight.prompt);
function renderAttacks(){
  const box=$('attacks');box.replaceChildren();if(!fight.ready)return;
  const bonus=(fight.primed?2:0)+(fight.burn>0?1:0);
  const basic=document.createElement('button');basic.textContent='Ataque simples · '+(2+bonus);basic.onclick=()=>attack(-1);box.append(basic);
  state.bag.forEach((lv,k)=>{
    if(!lv)return;
    const b=document.createElement('button');b.className='item';b.append(weaponIcon(k,lv));
    const remaining=Math.max(0,fight.cool[k]-fight.turn);
    const details=document.createElement('span');
    const title=document.createElement('strong');
    title.textContent=gear[k].name+' · Nv. '+lv;
    const info=document.createElement('small');
    info.textContent=remaining ? 'Disponível em '+remaining+(remaining===1?' turno':' turnos') : gear[k].element+' · '+(2+lv+bonus)+' de dano';
    details.append(title,info);b.append(details);
    b.disabled=remaining>0;b.onclick=()=>attack(k);box.append(b);
  });
  const brace=document.createElement('button');
  brace.textContent='Aparar · bloquear golpe forte';
  brace.disabled=enemyIntent().damage<4;
  brace.onclick=()=>attack(-2);
  box.append(brace);
}
function attack(k){
  if(!fight?.ready||fight.locked||(k>=0&&(!state.bag[k]||fight.cool[k]>fight.turn)))return;
  const intent=enemyIntent();
  const parry=k===-2;
  if(parry && intent.damage<4)return;
  fight.locked=true;
  $('escape').disabled=true;$('attacks').replaceChildren();
  const lv=state.bag[k]||0;
  const damage=(parry?0:2+lv+(fight.primed?2:0))+(fight.burn>0?1:0);
  fight.primed=parry;
  fight.burn=Math.max(0,fight.burn-1);
  if(k>=0)fight.cool[k]=fight.turn+gear[k].cool+1;
  if(k===0)fight.burn=2;
  fight.hp=Math.max(0,fight.hp-damage);active.hp=fight.hp;life();
  $('turn').textContent='Turno '+fight.turn+' · Seu ataque';
  $('feedback').textContent=parry?'Você aparou! +2 de dano no próximo ataque.':(k<0?'Impacto!':gear[k].tip)+' Dano: '+damage+'.';
  $('portrait').dataset.element=String(k);
  $('impact').textContent=parry?'🛡️':k<0?'✦':gear[k].symbol;$('portrait').classList.remove('hit');void $('portrait').offsetWidth;$('portrait').classList.add('hit');
  if(!parry)animateDuel('hero');
  if(lv===10){$('combat').style.setProperty('--magic',gear[k].color);$('combat').classList.add('supreme');}
  effect('spell');
  timer=setTimeout(()=>{
    $('combat').classList.remove('supreme');
    if(!fight.hp){const boss=fight.boss;active.done=true;leave();if(boss)win();else status('Guardião libertado! Continue explorando.');return;}
    const hit=parry||k===1||k===3?0:k===2?Math.min(1,intent.damage):intent.damage;
    $('turn').textContent='Turno '+fight.turn+' · Vez do oponente';
    if(hit>0)animateDuel('foe');
    state.health=Math.max(0,state.health-hit);life();hud();
    $('feedback').textContent=hit?'O guardião tirou '+hit+' de vida.':intent.damage===0?'O guardião recuperou o fôlego.':parry?'Defesa certeira! Seu próximo golpe está preparado.':'O poder impediu o contra-ataque!';
    timer=setTimeout(()=>{
      if(!state.health){const saved=checkpoint;leave();startStage(saved);status('Luma trouxe você de volta ao início da fase.');return;}
      fight.turn++;Object.assign(active,{round:fight.turn,cool:fight.cool,burn:fight.burn,primed:fight.primed});fight.locked=false;beginTurn();saveProgress();
    },380);
  },410);
}
function leave(){cancelAnimationFrame(duelFrame);clearTimeout(timer);close($('combat'));fight=null;active=null;hud();draw();saveProgress();}
$('escape').onclick=()=>{if(!fight?.locked)leave();};
function win(){
  if(isBoss())unlockFeat(1);
  if(state.floor===lastStage)unlockFeat(3);
  $('victory-title').textContent=state.floor===lastStage?'O livro voltou a brilhar!':stage()===22?'Mundo restaurado!':isBoss()?'O selo se abriu!':'Fase concluída!';
  $('victory-word').textContent=stage()===22?world().ending:isBoss()?'A primeira metade da página voltou ao livro. '+world().story:'Luma marcou o caminho para a próxima fase.';
  $('next').textContent=state.floor===lastStage?'Voltar ao início':'Próxima fase';show($('victory'));saveProgress();effect('book');speak($('victory-word').textContent);
}
$('next').onclick=()=>{
  close($('victory'));
  if(state.floor===lastStage){state=null;checkpoint=null;try{localStorage.removeItem(saveKey);}catch{}menu();return;}
  startStage({...state,floor:state.floor+1});
};
$('bag').onclick=()=>{
  $('lootList').replaceChildren();
  $('bagInfo').textContent=state.bag.some(Boolean)?'Fragmentos da mesma cor evoluem a arma até o nível 10.':'Baú vazio. Procure um objeto colorido no chão.';
  gear.forEach((g,i)=>{
    if(!state.bag[i]&&!state.gems[i])return;
    const row=document.createElement('div'), details=document.createElement('div'), caption=document.createElement('small');
    row.className='relic-card';
    caption.textContent=state.bag[i]?'Nível '+state.bag[i]+' · '+g.element+' · '+g.cool+' turnos de recarga':'Fragmentos guardados: '+state.gems[i];
    details.append(g.name+(state.bag[i]===10?' suprema':''),caption);
    row.append(card(4+i),details);$('lootList').append(row);
  });
  showMedals();
  show($('chest'));
};
$('closeBag').onclick=()=>close($('chest'));
$('guide').onclick=()=>{
  const target=(!state.bag.some(Boolean)&&state.entities.find(e=>!e.done&&e.type==='relic'))||state.entities.find(e=>!e.done&&e.type==='guardian')||state.entities[0];
  state.mark=target;
  if(target.type==='guardian' && distance(target,state.hero)<=1){encounter(target);saveProgress();return;}
  walk(pathTo(target));
};
$('heal').onclick=()=>{if(state.potions&&state.health<16){state.potions--;state.health=16;hud();saveProgress();tone([390,520]);}};
$('reveal').onclick=()=>{if(!state.scrolls)return;state.scrolls--;for(let i=0;i<rows*cols;i++)state.seen.add(i);hud();draw();saveProgress();};
$('zoom').onclick=()=>{zoomed=!zoomed;$('zoom').textContent=zoomed?'Zoom −':'Zoom +';draw();};
$('audio').onclick=()=>{audio=!audio;$('audio').textContent=audio?'Som ligado':'Som desligado';if(!audio){window.speechSynthesis?.cancel();Object.values(sounds).forEach(s=>s.pause());}};
let touch;
canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!e.isPrimary)return;stopRoute();canvas.setPointerCapture(e.pointerId);touch={id:e.pointerId,x:e.clientX,y:e.clientY};});
canvas.addEventListener('pointercancel',()=>touch=null);
canvas.addEventListener('pointerup',e=>{
  if(!touch||e.pointerId!==touch.id||main.inert)return;
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y;touch=null;
  if(Math.hypot(dx,dy)>24){const [sx,sy]=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];step({x:state.hero.x+sx,y:state.hero.y+sy});return;}
  const r=canvas.getBoundingClientRect();const x=Math.floor((e.clientX-r.left-ox)/tile),y=Math.floor((e.clientY-r.top-oy)/tile);
  if (!state.grid[y]?.[x] || !state.seen.has(id(x,y))) {
    status('Toque em um piso iluminado ou deslize para dar um passo.');draw();return;
  }
  const foe=guardians().find(e=>same(e,{x,y}));
  if(foe && distance(foe,state.hero)<=1){
    encounter(foe);saveProgress();return;
  }
  walk(pathTo({x,y},true));
});
const film=$('film');
let filmReady;
function prepareFilm(){
  if(!filmReady)filmReady=fetch('assets/prologo.mp4').then(response=>{
    if(!response.ok)throw Error('Vídeo indisponível');
    return response.blob();
  }).then(blob=>{film.src=URL.createObjectURL(blob);}).catch(()=>{film.src='assets/prologo.mp4';});
  return filmReady;
}
let illustrated=false, elapsed=0, lastFrame=0, frameId=0;
function playIllustrations(time){
  if(!illustrated)return;
  if(!document.hidden && lastFrame) elapsed+=Math.min(.25,(time-lastFrame)/1000);
  lastFrame=time;
  film.poster=elapsed<7.5?'assets/portal.webp':elapsed<15.5?'assets/abertura.webp':art[10].src;
  $('caption').textContent=subtitles.filter(([t])=>t<=elapsed).at(-1)[1];
  if(elapsed>=23.5){$('begin').disabled=false;$('play').hidden=true;return;}
  frameId=requestAnimationFrame(playIllustrations);
}
film.onerror=()=>{
  if(!$('opening').open||illustrated)return;
  illustrated=true;elapsed=film.currentTime||0;lastFrame=0;film.removeAttribute('src');film.load();
  $('play').textContent='Pausar';
  frameId=requestAnimationFrame(playIllustrations);
};
let chosenLevel;
const subtitles=[[0,'Era uma vez uma biblioteca que guardava onze mundos.'],[3.3,'Numa noite de vento, um filhote de dragão tentou ler seu próprio nome.'],[8,'Espirrou tinta, e as páginas voaram para a masmorra.'],[11.5,'Luma, a coruja, abriu um baú vazio. “Leve-o com você”, pediu.'],[16.3,'Cada palavra encontrada acende um caminho.'],[19.5,'No fim do livro, alguém ainda espera ouvir seu nome.']];
film.ontimeupdate=()=>{$('caption').textContent=subtitles.filter(([t])=>t<=film.currentTime).at(-1)[1];};
film.onplay=()=>$('play').textContent='Pausar';
film.onpause=()=>{if(!illustrated)$('play').textContent='Assistir';};
film.onended=()=>{$('begin').disabled=false;$('begin').focus();$('play').textContent='Assistir novamente';};
$('play').onclick=()=>{
  if(!illustrated){if(film.paused)film.play().catch(()=>{});else film.pause();return;}
  if(frameId){cancelAnimationFrame(frameId);frameId=0;$('play').textContent='Assistir';}
  else{lastFrame=0;frameId=requestAnimationFrame(playIllustrations);$('play').textContent='Pausar';}
};
document.querySelectorAll('[data-level]').forEach(b=>b.onclick=async()=>{
  chosenLevel=Number(b.dataset.level);$('begin').disabled=true;close($('start'));show($('opening'));cancelAnimationFrame(frameId);illustrated=false;elapsed=0;lastFrame=0;
  $('play').hidden=false;film.poster='assets/abertura.webp';
  if(!film.hasAttribute('src'))filmReady=null;
  await prepareFilm();film.currentTime=0;film.muted=!audio;
  $('begin').disabled=true;$('caption').textContent=subtitles[0][1];film.play().catch(()=>{$('play').textContent='Assistir';});
});
$('begin').onclick=()=>{if($('begin').disabled)return;film.pause();close($('opening'));deck=[];startStage({level:chosenLevel,floor:1,bag:[0,0,0,0],gems:[0,0,0,0],potions:1,scrolls:1});};
function menu(){
  const progress=state || checkpoint;
  $('resume').hidden=!progress;
  if(progress){
    const worldNumber=Math.floor((progress.floor-1)/stagesPerWorld);
    const phase=(progress.floor-1)%stagesPerWorld+1;
    $('resume').textContent='Continuar · '+worlds[worldNumber].name+' · Fase '+phase;
  }
  show($('start'));
}
$('menu').onclick=menu;
$('resume').onclick=()=>{close($('start'));if(!state&&checkpoint)resumeStage();};
document.querySelectorAll('dialog').forEach(d=>d.oncancel=e=>{e.preventDefault();if(d===$('chest'))close(d);if(d===$('start')&&state)close(d);if(d===$('combat')&&!fight?.locked)leave();});
showLooks();
new ResizeObserver(draw).observe(canvas);
menu();

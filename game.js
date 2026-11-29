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
  for (const [from,to] of [[0,1],[1,2],[0,3],[3,4],[4,5],[2,5],[1,4]]) {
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
    {x:2,y:3,type:'relic',kind}, {x:4,y:2,type:'guardian',maxHP:4+Math.floor(stage()/6)}];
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
function pathTo(target, knownOnly = false) {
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
      if (!state.grid[y]?.[x] || previous.has(key) || (knownOnly && !state.seen.has(key))) continue;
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
      if (state.path.length) routeTimer = setTimeout(tick, 125);
    } else { interact();saveProgress(); }
  }
  tick();
}
function step(point) {
  if (main.inert || !state.grid[point.y]?.[point.x]) return;
  state.hero = point;
  revealNearby();
  interact();
  draw();
  saveProgress();
}
const sprites = {
  hero: ['.....yyyy.......','....yggggy......','...gggggggg.....','..gggggggggg....','...bsssssbb.....','...sfbsbfss.....','....ssssss......','..ggrrrrrgg.....','.ggggrrygggg....','.sgggyyggggs....','..sgggggggs.....','...ggyyyyg......','....bb..bb......','...bbb..bbb.....','...yyy..yyy.....','................'],
  guardian: ['.r....r.','.rr..rr.','.rrrrrr.','rryrryrr','rrrrrrrr','.rfsfr..','..rrrr..','.rr..rr.'],
  chest: ['........','.yyyyyy.','ybbybby.','yyyyyyyy','ybbybbby','ybbbybby','yyyyyyyy','........'],
  potion: ['...yy...','...ss...','...ss...','..srrs..','.srrrrs.','.srrfrs.','..ssss..','........'],
  scroll: ['........','.yyyyyy.','.yffffy.','..fyff..','..fyyf..','.yffffy.','.yyyyyy.','........']
};
const palette = {v:'#8e64b4',g:'#68d9b0',s:'#d5ab83',f:'#fff1dc',b:'#3a776d',r:'#a95b80',y:'#f6bb63'};
function sprite(name,x,y) {
  const size = sprites[name].length;
  const unit = Math.max(1,Math.floor(tile/(size+1)));
  const offset = Math.floor((tile-unit*size)/2);
  sprites[name].forEach((row,sy)=>[...row].forEach((pixel,sx)=>{
    if (!palette[pixel]) return;
    ctx.fillStyle = palette[pixel];
    ctx.fillRect(x+offset+sx*unit,y+offset+sy*unit,unit,unit);
  }));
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
  ox = Math.round((width-cols*tile)/2);
  oy = Math.round((height-rows*tile)/2);
  if (height < rows*tile) oy = Math.round(Math.min(0,Math.max(height-rows*tile,height/2-(state.hero.y+.5)*tile)));
  if (width < cols*tile) ox = Math.round(Math.min(0,Math.max(width-cols*tile,width/2-(state.hero.x+.5)*tile)));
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
    const px = ox+ent.x*tile, py = oy+ent.y*tile;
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
  const hx = ox+state.hero.x*tile, hy = oy+state.hero.y*tile;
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
  const size=boss ? .83 : .65;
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
  ent.done=true;effect('coin');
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
  fight={item,boss:ent.type==='stairs',turn:ent.round||1,hp:ent.hp??ent.maxHP??0,ready:false,locked:false,cool:ent.cool||[0,0,0,0],burn:ent.burn||0};
  if(!item && !state.bag.some(Boolean)){
    fight=null;active=null;stopRoute();status('Pegue primeiro a arma colorida ao lado da entrada. Toque em Guiar para encontrá-la.');return;
  }
  $('portrait').style.backgroundImage='url('+art[worldIndex()].src+')';
  $('encounter').textContent=item?'Guardar no baú':fight.boss?(stage()===11?'Eco de '+world().boss:world().boss):world().foe;
  $('feedback').textContent='';
  $('impact').textContent='';$('portrait').classList.remove('hit');$('combat').classList.remove('supreme');
  show($('combat'));beginTurn();
}
function life(){
  $('heroHP').max=16;$('heroHP').value=state.health;$('heroLife').textContent=state.health+'/16';
  $('foeHP').max=active.maxHP||1;$('foeHP').value=fight.hp;$('enemyLife').textContent=fight.hp+'/'+active.maxHP;
}
function beginTurn(){
  const item=fight.item;
  fight.ready=!item&&state.level===2;
  document.querySelector('.life').hidden=item;
  $('turn').textContent=item?'Escreva para recolher o tesouro.':'Turno '+fight.turn+' · Sua vez';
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
  if(fight.item){const ent=active;leave();loot(ent);return;}
  fight.ready=true;$('spell').hidden=true;$('feedback').textContent='Letra certa! Agora escolha seu ataque.';
  renderAttacks();saveProgress();
};
$('hear').onclick=()=>speak(fight.spoken||fight.prompt);
function renderAttacks(){
  const box=$('attacks');box.replaceChildren();if(!fight.ready)return;
  const basic=document.createElement('button');basic.textContent='Ataque simples · 2';basic.onclick=()=>attack(-1);box.append(basic);
  state.bag.forEach((lv,k)=>{
    if(!lv)return;
    const b=document.createElement('button');b.className='item';b.append(weaponIcon(k,lv));
    const remaining=Math.max(0,fight.cool[k]-fight.turn);
    const details=document.createElement('span');
    const title=document.createElement('strong');
    title.textContent=gear[k].name+' · Nv. '+lv;
    const info=document.createElement('small');
    info.textContent=remaining ? 'Disponível em '+remaining+(remaining===1?' turno':' turnos') : gear[k].element+' · '+(2+lv)+' de dano';
    details.append(title,info);b.append(details);
    b.disabled=remaining>0;b.onclick=()=>attack(k);box.append(b);
  });
}
function attack(k){
  if(!fight?.ready||fight.locked||(k>=0&&(!state.bag[k]||fight.cool[k]>fight.turn)))return;
  fight.locked=true;
  $('escape').disabled=true;$('attacks').replaceChildren();
  const lv=state.bag[k]||0;
  const damage=2+lv+(fight.burn>0?1:0);
  fight.burn=Math.max(0,fight.burn-1);
  if(k>=0)fight.cool[k]=fight.turn+gear[k].cool+1;
  if(k===0)fight.burn=2;
  fight.hp=Math.max(0,fight.hp-damage);active.hp=fight.hp;life();
  $('turn').textContent='Turno '+fight.turn+' · Seu ataque';
  $('feedback').textContent=(k<0?'Impacto!':gear[k].tip)+' Dano: '+damage+'.';
  $('portrait').dataset.element=String(k);
  $('impact').textContent=k<0?'✦':gear[k].symbol;$('portrait').classList.remove('hit');void $('portrait').offsetWidth;$('portrait').classList.add('hit');
  if(lv===10){$('combat').style.setProperty('--magic',gear[k].color);$('combat').classList.add('supreme');}
  effect('spell');
  timer=setTimeout(()=>{
    $('combat').classList.remove('supreme');
    if(!fight.hp){const boss=fight.boss;active.done=true;leave();if(boss)win();else status('Guardião libertado! Continue explorando.');return;}
    const hit=k===1||k===3?0:k===2?1:fight.boss?3:2;
    $('turn').textContent='Turno '+fight.turn+' · Vez do oponente';
    state.health=Math.max(0,state.health-hit);life();hud();
    $('feedback').textContent=hit?'O guardião tirou '+hit+' de vida.':'O poder impediu o contra-ataque!';
    timer=setTimeout(()=>{
      if(!state.health){const saved=checkpoint;leave();startStage(saved);status('Luma trouxe você de volta ao início da fase.');return;}
      fight.turn++;Object.assign(active,{round:fight.turn,cool:fight.cool,burn:fight.burn});fight.locked=false;beginTurn();saveProgress();
    },650);
  },700);
}
function leave(){clearTimeout(timer);close($('combat'));fight=null;active=null;hud();draw();saveProgress();}
$('escape').onclick=()=>{if(!fight?.locked)leave();};
function win(){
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
  gear.forEach((g,i)=>{if(!state.bag[i]&&!state.gems[i])return;const row=document.createElement('div');row.className='item';row.append(weaponIcon(i,state.bag[i]),g.name+' · '+g.element+' · '+(state.bag[i]?'Nível '+state.bag[i]:'Fragmentos '+state.gems[i])+(state.bag[i]===10?' · Suprema':''));$('lootList').append(row);});
  show($('chest'));
};
$('closeBag').onclick=()=>close($('chest'));
$('guide').onclick=()=>{
  const target=(!state.bag.some(Boolean)&&state.entities.find(e=>!e.done&&e.type==='relic'))||state.entities.find(e=>!e.done&&e.type==='guardian')||state.entities[0];
  state.mark=target;walk(pathTo(target));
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
new ResizeObserver(draw).observe(canvas);
menu();

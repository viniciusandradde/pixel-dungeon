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

const directions = [[0,-1],[-1,0],[0,1],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]];
const cols = 19, rows = 13;
const canvas = $('map'), ctx = canvas.getContext('2d'), main = document.querySelector('main');
let state,active,audio=true,audioContext,routeTimer,deck=[],tile,ox,oy,zoomed=false;
let cameraCenter=null;
let motion = null, animationFrame = 0;
const stepMillis = 165;
let leadingFoot=1;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const distance = (a,b) => Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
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
  stopAmbient();
  main.inert = true;
  dialog.showModal();
}
function close(dialog) { main.inert = false; dialog.close(); scheduleAmbient(); }
const difficultyNames=['Trilha tranquila','Expedição','Mestre das profundezas'];
const deckNames={'-1':'Subsolo','0':'Térreo','1':'Torre'};
let chambers={}, travelling=false;
function sceneKey(floor,depth){return floor+'/'+depth;}
function stashRoom(){
  const {grid,entities,word,clue,icon,seen,seals}=state;
  chambers[sceneKey(state.floor,state.depth)]={doors:state.doors,keys:state.keys,tiles:grid.map(row=>row.join('')),entities,word,clue,icon,seen:[...seen],seals};
}
function stairsForRoom(){
  if(state.depth)return [{x:1,y:2,type:'landing',delta:-state.depth}];
  const doors=[{x:1,y:3,type:'landing',delta:-1},{x:4,y:1,type:'landing',delta:1}];
  if(state.floor>1)doors.push({x:1,y:1,type:'previous'});
  return doors;
}
function missingSeals(){return Math.max(0,state.difficulty-state.seals.length);}
function crossStairs(floor,depth,arrival){
  if(travelling)return;
  const direction=floor===state.floor?Math.sign(depth-state.depth):Math.sign(state.floor-floor);
  stopRoute();travelling=true;main.inert=true;
  const veil=$('passage'), text=(direction>0?'Subindo':'Descendo')+' · '+deckNames[depth];
  veil.textContent=text;veil.classList.add('crossing');
  if(audio)tone(direction>0?[260,370,480]:[480,370,260]);
  const ms=reducedMotion.matches?0:260;
  setTimeout(()=>{
    stashRoom();
    state.floor=floor;state.depth=depth;state.retreating=false;
    const room=chambers[sceneKey(floor,depth)];
    bursts=[];rewards=[];motion=null;state.mark=null;aim=null;cameraCenter=null;
    if(room){
      Object.assign(state,{grid:room.tiles.map(row=>Array.from(row,Number)),entities:room.entities,
        word:room.word,clue:room.clue,icon:room.icon,seals:room.seals||[],seen:new Set(room.seen||[]),keys:room.keys||0,doors:room.doors});
    }else newFloor();
    const landing=state.entities.find(arrival);
    state.hero=landing?{x:landing.x,y:landing.y}:{x:2,y:2};
    furnishDoors();positionSentries();
    if(!room && landing?.type==='previous')state.health=Math.min(16,state.health+2);
    checkpoint={...checkpoint,floor};
    revealNearby();hud();draw();saveProgress();
    setTimeout(()=>{
      veil.textContent='';veil.classList.remove('crossing');travelling=false;main.inert=false;
      burst('blink-teleport',state.hero);
      status(deckNames[depth]+' · '+(depth?'Encontre o selo e volte pela escada de chegada.':'Explore o andar. Toque nos degraus para atravessar.'));
      draw();
    },ms);
  },ms);
}
function newFloor() {
  cameraCenter=null;state.doors=null;bursts=[];state.seals=[];state.retreating=false;rewards=[];
  motion = null;
  aim=null;setExamine(false);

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
  if(state.depth<0){
    Object.assign(rooms[1],{x:7,y:2,w:6,h:3});
    Object.assign(rooms[3],{x:1,y:8,w:6,h:3});
    Object.assign(rooms[4],{x:9,y:6,w:3,h:6});
  }else if(state.depth>0){
    Object.assign(rooms[1],{x:8,y:1,w:3,h:6});
    Object.assign(rooms[2],{x:13,y:1,w:5,h:3});
    Object.assign(rooms[4],{x:7,y:8,w:6,h:3});
  }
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
  state.entities=[{...centers[5],type:'stairs'}, {x:3,y:2,type:'owl'},...stairsForRoom()];
  const primeiro=state.floor===1 && state.depth===0;
  if(primeiro && !state.bag.some(Boolean))state.entities.push({x:2,y:3,type:'relic',kind:0});
  const quantidade=3+state.difficulty+Number(state.depth<0)+Number(stage()%3===0);
  for(let i=0;i<quantidade;i++){
    const foe={type:'guardian'};
    prepararGuardiao(foe,i,true);
    if(primeiro && i<2)Object.assign(foe,i===0?{x:5,y:3}:{x:4,y:4});
    state.entities.push(foe);
  }
  state.entities.push({type:'potion'},{type:'scroll'},{type:'comida'});
  if(Math.random()<.20)state.entities.push({type:'armadura'});
  for(const ent of state.entities.filter(e=>e.x===undefined)){
    let spot=spots.pop(); if(same(spot,centers[5]))spot=spots.pop();Object.assign(ent,spot);
  }
  if(isBoss()) Object.assign(state.entities[0],{maxHP:12+worldIndex()*2+state.difficulty*4});
  furnishDoors();positionSentries();
  revealNearby();
  hud();
  burst('checkpoint-flag',state.hero);
  status(world().story+' Toque para andar. Arraste para olhar o mapa.');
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
    const previous={x:cx,y:cy};
    if (twice>=dy) { error+=dy; cx+=sx; }
    if (twice<=dx) { error+=dx; cy+=sy; }
    if (!cornerOpen(previous,{x:cx,y:cy}) || ((cx!==x || cy!==y) && blocksSight(cx,cy))) return false;
  }
  return true;
}
function revealNearby() {
  state.visible = new Set();
  for (let y=0;y<rows;y++) for (let x=0;x<cols;x++) {
    if (Math.hypot(x-state.hero.x,y-state.hero.y)<=4.25 && clearLine(x,y)) {
      state.visible.add(id(x,y));
      state.seen.add(id(x,y));
    }
  }
}
function cornerOpen(a,b){
  if(a.x===b.x || a.y===b.y)return true;
  return !blocksSight(b.x,a.y) && !blocksSight(a.x,b.y);
}
function pathTo(target, knownOnly = false, occupied = null, forEnemy = false) {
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
      if (!cornerOpen(point,{x,y}) || occupied?.has(key) || !state.grid[y]?.[x] || previous.has(key) || (knownOnly && !state.seen.has(key))) continue;
      const door=doorAt(x,y);
      if (door?.locked && (forEnemy || (!state.keys && !same({x,y},target)))) continue;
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

function sentries(){
  const foes=guardians();
  if(isBoss() && !state.entities[0].cleared)foes.push(state.entities[0]);
  return foes;
}
function positionSentries(previousOpponent){
  // Salas antigas mantêm a vida e os guardiões já vencidos.
  const antigos=state.entities.filter(e=>e.type==='guardian');
  if(antigos.length && antigos.every(e=>!e.especie) && antigos.some(e=>!e.done)){
    const livres=[];
    for(let y=1;y<rows-1;y++)for(let x=1;x<cols-1;x++){
      const p={x,y};
      if(state.grid[y][x] && distance(p,state.hero)>3 && !doorAt(x,y) &&
          !state.entities.some(e=>same(e,p)))livres.push(p);
    }
    const vagas=shuffle(livres);
    while(antigos.length<3 && vagas.length){
      const foe={...vagas.pop(),type:'guardian'};
      prepararGuardiao(foe,antigos.length,true);
      antigos.push(foe);state.entities.push(foe);
    }
  }
  antigos.forEach((foe,i)=>{if(!especies.has(foe.especie))prepararGuardiao(foe,i,false);});
  for(const foe of sentries()){
    if(Number.isInteger(foe.look))continue;
    // Face an accessible approach, preferentially toward the entrance.
    const choices=[0,1,2,3].filter(i=>{
      const [dx,dy]=directions[i];return state.grid[foe.y+dy]?.[foe.x+dx];
    });
    const towardEntrance=i=>{
      const [dx,dy]=directions[i];return dx*(2-foe.x)+dy*(2-foe.y);
    };
    choices.sort((a,b)=>towardEntrance(b)-towardEntrance(a));
    foe.look=choices[0]??2;
    foe.alerted=!!(foe.alerted || foe===previousOpponent || foe.hp<foe.maxHP || foe.round>1);
  }
}
function watchingHero(){
  return sentries().filter(foe=>{
    if(foe.alerted || (foe.type==='stairs' && (!complete() || missingSeals())))return false;
    const [dx,dy]=directions[foe.look];
    const x=state.hero.x-foe.x,y=state.hero.y-foe.y;
    const forward=x*dx+y*dy,sideways=Math.abs(x*dy-y*dx);
    return forward>0 && sideways<=forward && Math.hypot(x,y)<=(poderAtivo('obsidiana')?2.25:4.25) && clearLine(foe.x,foe.y);
  });
}
function vigilanceLabel(foe){
  return foe.alerted?'! Modo abusivo. Viu você e pode atacar.':'? Passivo. Olha para '+['norte','oeste','sul','leste'][foe.look]+'.';
}
function enemyTurn(waiting, tracks) {
  const armed=state.bag.some(Boolean);
  const foes=guardians();
  const boss=state.entities[0];
  if(isBoss() && boss.alerted && !boss.cleared && complete() && !missingSeals())foes.push(boss);
  let pursued=false;
  for (const foe of foes) {
    if (!foe.alerted || !state.visible.has(id(foe.x,foe.y))) continue;
    const initialDistance=distance(foe,state.hero);
    const adjacent=initialDistance===1 && cornerOpen(foe,state.hero);
    if(state.retreating){pursued=true;stopRoute();}
    const bossAttack=alcanceInimigo(foe)>1 && initialDistance<=alcanceInimigo(foe) && clearLine(foe.x,foe.y);
    if(!fight && (adjacent || bossAttack)){
      const intent=intentFor(foe,foe.round||1,foe.hp??foe.maxHP);
      foe.round=(foe.round||1)+1;
      const damage=danoRecebido(intent.damage);
      const name=nomeInimigo(foe);
      if(intent.damage)mapEffect(foe,state.hero,-3,damage);
      state.health=Math.max(0,state.health-damage);
      status(name+(damage?' alcançou você. −'+damage+' de vida.':intent.damage?' atingiu sua proteção.':' recuperou o fôlego.'));
      if(!state.health){returnToEntrance(foe);return false;}
      if(!state.retreating && armed){
        encounter(foe);
        $('feedback').textContent=name+(damage?' atacou. Você perdeu '+damage+' de vida.':' está em alerta.');
        return;
      }
      continue;
    }
    if(foe===boss || especies.get(foe.especie)?.perfil==='fixed')continue;
    if (initialDistance>1 || (initialDistance===1 && !adjacent)) {
      // Keep the first weapon accessible. Armed heroes can be followed across loose loot.
      const occupied = new Set(state.entities.filter(e=>!e.done && e!==foe &&
        (!armed || ['guardian','stairs','previous','landing'].includes(e.type))).map(e=>id(e.x,e.y)));
      const path = pathTo(foe,false,occupied,true);
      const next = path?.at(-2);
      if (next) {
        tracks.set(foe,{x:foe.x,y:foe.y});
        const entered=doorAt(next.x,next.y);
        if(entered)entered.open=true;
        Object.assign(foe,next);
        const closed=closeBehind(tracks.get(foe));
        if(entered || closed)revealNearby();
      }
    }
    if (!state.retreating && !fight && armed && distance(foe,state.hero)===1 && cornerOpen(foe,state.hero)) {
      stopRoute(); state.mark=foe;
      encounter(foe);
      if (waiting && fight && initialDistance>1) {
        fight.primed=true;
        foe.primed=true;
        renderAttacks();
        $('feedback').textContent='Você esperou em posição. Seu próximo golpe tem +2 de dano.';
      }
      return;
    }
  }
  if(state.retreating && !pursued)state.retreating=false;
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
  if (main.inert || fight || !cornerOpen(state.hero,point) || distance(state.hero,point)!==1 || !state.grid[point.y]?.[point.x]) return;
  const watchingBefore=watchingHero();
  const entered=doorAt(point.x,point.y);
  if(entered?.locked){openLockedDoor(entered);return;}
  if(entered)entered.open=true;
  const foe=guardians().find(ent=>same(ent,point));
  if(foe){stopRoute();encounter(foe);draw();saveProgress();return;}
  const stairs=state.entities[0];
  if(isBoss() && !stairs.cleared && !missingSeals() && same(stairs,point) && complete()){stopRoute();encounter(stairs);draw();saveProgress();return;}
  const from=state.hero;
  if(point.x!==from.x)state.facing=Math.sign(point.x-from.x);
  leadingFoot*=-1;
  state.hero=point;
  closeBehind(from);revealNearby();advanceCooldowns(watchingBefore);
  const tracks=new Map();
  const passage=state.entities.some(e=>['landing','previous','stairs'].includes(e.type) && same(e,point));
  if(state.retreating && !passage){
    // Resolve the world's turn before pausing at an item question.
    if(enemyTurn(false,tracks)!==false)interact();
  }else{
    interact();
    if(!fight && !main.inert && !travelling)enemyTurn(false,tracks);
  }
  hud();
  animateStep(from,tracks);
  saveProgress();
}

$('waitTurn').onclick=()=>{
  if(main.inert || fight)return;
  stopRoute();
  advanceCooldowns();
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
  {name:'Íris',title:'Guardiã do Bosque',cloak:'#68d9b0',trim:'#3a776d',face:'#d5ab83'},
  {name:'Nilo',title:'Caçador de Runas',cloak:'#84aafb',trim:'#354d88',face:'#a77959'},
  {name:'Astra',title:'Mestra das Brasas',cloak:'#e7ba70',trim:'#866a37',face:'#d3b49e'},
  {name:'Ravi',title:'Mago da Tinta',cloak:'#c08edc',trim:'#704988',face:'#986548'}
];
const feats=[
  ['Primeira página','Acerte um desafio de letras.'],
  ['Selo aberto','Vença um chefe de capítulo.'],
  ['Forma suprema','Eleve uma arma ao nível 10.'],
  ['Nome de Lume','Restaure o último mundo.']
];
const preview = location.pathname.split('/').includes('previa');
const collectionKey = preview ? 'luma-previa-acervo' : 'luma-acervo';
let appearance=2, earned=new Set();
try{
  const data=JSON.parse(localStorage.getItem(collectionKey)||'{}');
  if(Number.isInteger(data.look)&&looks[data.look])appearance=data.look;
  if(Array.isArray(data.earned))earned=new Set(data.earned);
}catch{}
function storeCollection(){
  try{localStorage.setItem(collectionKey,JSON.stringify({look:appearance,earned:[...earned]}));}catch{}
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
  const look=looks[appearance];return {...palette,g:look.cloak,b:look.trim,s:look.face,d:'#22262b',h:'#ffdf9b',m:'#805543',a:'#aababa'};
}
function showLooks(){
  const portraits=$('looks');portraits.replaceChildren();
  looks.forEach((look,i)=>{
    const b=document.createElement('button'),nome=document.createElement('strong'),titulo=document.createElement('small');
    nome.textContent=look.name;titulo.textContent=look.title;
    b.append(card(i),nome,titulo);b.setAttribute('aria-label',look.name+' · '+look.title);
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
function sprite(name,x,y){
  paintSprite(ctx,sprites[name],palette,x,y,tile);
}
// Right-facing figure. Feet, cloak, forearm and equipment have separate poses.
const adventurer=[
  '......dddd......','....ddggghd.....','...dbgggghgd....',
  '..dbgggggggdd...','.dbbbbyyyyhhhd..','..dmmsfsssd.....',
  '...dmsfssssd....','...dmssshhd.....','..dbbdddmd......',
  '.dbggggrrrd.....','.dbggbbaagd.....','dbggbbgayygd....',
  'dbgbbgggagd.....','.dbbdyyhyyd.....','..dddgggbbd.....'
];
const heroFeet=['.ddd','dbbd','dadd','ddhh'];
function danoBase(k){
  return k<0?2:gear[k].base+(state.bag[k]-1)*gear[k].growth;
}
function resistenciaMax(k){return gear[k].endurance+2*(state.bag[k]-1);}
function usos(k){return state.usos?.[k]??resistenciaMax(k);}
function disponivel(k){return state.bag[k]>0 && usos(k)>0;}
function heldKind(){
  return disponivel(state.equipped)?state.equipped:state.bag.findIndex((lv,k)=>disponivel(k));
}
function paintPixels(rows,colors,x,y){
  rows.forEach((row,j)=>[...row].forEach((key,i)=>{
    if(!colors[key])return;
    ctx.fillStyle=colors[key];ctx.fillRect(x+i,y+j,1,1);
  }));
}
// The grip is the local origin. The tip of a blade points along the x-axis.
function handWeapon(k,level,swing){
  if(k<0)return;
  const glow=gear[k].color, length=6+Math.floor(level/3);
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  if(k===0||k===2){
    const shaft=k===2?7:2;
    rect(-2,-1,shaft+3,2,'#533626');rect(-2,-1,shaft+2,1,'#ce9a65');
    rect(shaft,-2,length,3,'#303c49');rect(shaft,-2,length-1,1,'#f8ebce');
    rect(shaft, -1,length,1,glow);rect(shaft+length,-2,1,2,glow);
    if(k===0)rect(shaft-1,-3,2,6,'#f5c178');
  }else if(k===1){
    for(let y=-6;y<=6;y++){
      const x=3-Math.floor(Math.abs(y)/2);
      rect(x,y,2,1,'#ae713d');rect(x,y,1,1,glow);
      rect(-Math.round((1-Math.abs(y)/6)*swing*3),y,1,1,'#e8dfc0');
    }
    rect(-3,0,length+2,1,'#e4c791');rect(length-1,-1,2,3,glow);
  }else{
    rect(-1,-5,6,9,'#333f38');rect(0,-5,4,10,glow);
    rect(0,-3,4,6,'#44715b');rect(1,-4,1,7,'#b9d2a5');rect(1,4,2,2,glow);
  }
}
function drawHero(x,y){
  const colors=heroColors(), now=performance.now();
  const walking=motion?.heroFrom && !same(motion.heroFrom,state.hero);
  const stride=walking?Math.sin(Math.PI*Math.min(1,(now-motion.start)/stepMillis))*leadingFoot:0;
  const effect=impactEffect;
  const striking=effect && effect.fromHero && !reducedMotion.matches;
  const swing=striking?Math.sin(Math.PI*Math.min(1,(now-effect.start)/400)):0;
  const face=state.facing||1, k=heldKind();
  const angle=striking?Math.atan2(effect.direction.y,Math.abs(effect.direction.x)):0;
  const reach=k===2?3:k===1?-1:1.5;
  ctx.save();
  ctx.translate(Math.round(x+tile*.5),Math.round(y+tile*.5));
  ctx.scale(tile/23,tile/23);
  ctx.fillStyle='#10171d88';ctx.beginPath();ctx.ellipse(0,9,7.4,1.5,0,0,2*Math.PI);ctx.fill();
  ctx.scale(face,1);
  ctx.translate(Math.round(swing*1.5),-Math.round(Math.abs(stride)));
  paintPixels(heroFeet,colors,-5-Math.round(stride*2),5+Math.round(stride));
  paintPixels(heroFeet,colors,1+Math.round(stride*2),5-Math.round(stride));
  if(!walking&&!striking&&!reducedMotion.matches)ctx.translate(0,Math.sin(now/520)*.30);
  paintPixels(adventurer,colors,-8,-10);
  vestirHeroi(reducedMotion.matches?0:now,stride);
  ctx.translate(3+Math.round(swing*reach),2+Math.round(stride));
  const resting=k===0?-.98:k===2?-.76:0;
  const rotation=k===0?angle+.55:k===2||k===1?angle:0;
  ctx.rotate(resting+(rotation-resting)*swing+stride*.12);
  handWeapon(k,state.bag[k]||0,swing);
  ctx.fillStyle=colors.b;ctx.fillRect(-3,-1,3,3);
  ctx.fillStyle=colors.s;ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}
function paintCreature(context,x,y,side){
  const matrix=creatures[worldIndex()];
  const scale=side/16;
  context.save();
  context.translate(x+(side-matrix[0].length*scale)/2,y+(side-matrix.length*scale)/2);
  context.scale(scale,scale);
  const tint=creatureColors[worldIndex()];
  const colors={g:tint,d:'#2b3540',h:'#efd295',f:'#fff7dc'};
  matrix.forEach((row,j)=>[...row].forEach((pixel,i)=>{
    if(!colors[pixel])return;
    context.fillStyle=colors[pixel];context.fillRect(i,j,1,1);
    if(pixel==='g' && !colors[matrix[j-1]?.[i]]){
      context.fillStyle='#fff6b980';context.fillRect(i,j,1,.35);
    }else if(pixel==='g' && !colors[matrix[j+1]?.[i]]){
      context.fillStyle='#15232885';context.fillRect(i,j+.55,1,.45);
    }else if(pixel==='f'){
      context.fillStyle='#31343a';context.fillRect(i+.4,j+.3,.55,.7);
    }
  }));
  context.restore();
}
const stones=new Image();
stones.src='assets/pedras.png';
stones.onload=()=>draw();
let impactEffect=null, effectFrame=0;
function mapEffect(source,target,kind,amount,hpBefore){
  cancelAnimationFrame(effectFrame);
  const fromHero=source===state.hero;
  const direction={x:target.x-source.x,y:target.y-source.y};
  if(fromHero && direction.x)state.facing=Math.sign(direction.x);
  impactEffect={from:{...source},to:{...target},fromHero,direction,kind,amount,hpBefore,start:performance.now()};
  function frame(now){
    if(!impactEffect)return;
    if(now-impactEffect.start>=400)impactEffect=null;
    draw();
    if(impactEffect)effectFrame=requestAnimationFrame(frame);
  }
  effectFrame=requestAnimationFrame(frame);
}
let ambientTimer=0, rewards=[];
function stopAmbient(){
  clearTimeout(ambientTimer);
  ambientTimer=0;
}
function scheduleAmbient(){
  if(ambientTimer || !state || document.hidden || main.inert || reducedMotion.matches)return;
  ambientTimer=setTimeout(()=>{
    ambientTimer=0;
    if(!motion && !impactEffect && !document.hidden && !main.inert)draw();
    else scheduleAmbient();
  },bursts.length?33:66);
}
function reward(type,point,color,letter=''){
  if(reducedMotion.matches)return;
  rewards.push({type,x:point.x,y:point.y,color,letter,start:performance.now()});
  rewards=rewards.slice(-10);
  scheduleAmbient();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAmbient();else draw();});
reducedMotion.addEventListener('change',()=>{stopAmbient();rewards=[];draw();});
function drawImpact(){
  const f=impactEffect;
  if(!f)return;
  const t=Math.min(1,(performance.now()-f.start)/400);
  const x=ox+(f.to.x+.5)*tile, y=oy+(f.to.y+.46)*tile;
  const sx=ox+(f.from.x+.5)*tile, sy=oy+(f.from.y+.46)*tile;
  const color=gear[f.kind]?.color || (f.kind===-3?(f.amount?'#ffa187':'#aee3cf'):'#ffdf9b');
  ctx.save();
  ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=Math.max(2,tile*.055);
  if(!reducedMotion.matches){
    paintElement(ctx,f.kind,sx,sy,x,y,tile,t,color);
  }
  ctx.globalAlpha=1;ctx.textAlign='center';ctx.font='bold '+Math.round(tile*.27)+'px monospace';
  const label=f.amount?'−'+f.amount:'DEFESA';
  const baseline=y-tile*(.34+(reducedMotion.matches?0:t*.35));
  ctx.lineWidth=3;ctx.strokeStyle='#11181a';ctx.strokeText(label,x,baseline);ctx.fillText(label,x,baseline);
  ctx.restore();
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
  ctx.imageSmoothingEnabled=false;
  ctx.fillStyle = '#0b1316';
  ctx.fillRect(0,0,width,height);
  tile = Math.round(Math.max(36, Math.min(74, height/6.8,width/7.8)) * (zoomed ? 1.35 : 1));
  const animated=!reducedMotion.matches && !document.hidden && !main.inert;
  const now=performance.now(), time=animated?now/1000:0;
  const heroDisplay=displayPosition(state.hero,motion?.heroFrom);
  const focus=cameraCenter||heroDisplay;
  $('centerHero').hidden=!cameraCenter;
  ox = Math.round((width-cols*tile)/2);
  oy = Math.round((height-rows*tile)/2);
  if (height < rows*tile) oy = Math.round(Math.min(0,Math.max(height-rows*tile,height/2-(focus.y+.5)*tile)));
  if (width < cols*tile) ox = Math.round(Math.min(0,Math.max(width-cols*tile,width/2-(focus.x+.5)*tile)));
  for (let y=0;y<rows;y++) for (let x=0;x<cols;x++) {
    const key = id(x,y);
    if (!state.seen.has(key)) continue;
    const px = ox+x*tile, py = oy+y*tile;
    if(px+tile<0||py+tile<0||px>width||py>height)continue;
    const floor = state.grid[y][x];
    const variant=(x*11+y*19+state.floor*7)%7;
    const frame=floor===0?(variant===0?6:variant<3?7:5):floor===2?4:variant%4;
    if(stones.naturalWidth)ctx.drawImage(stones,frame*32,worldIndex()*32,32,32,px,py,tile,tile);
    else {ctx.fillStyle=floor?world().stone:'#394547';ctx.fillRect(px,py,tile,tile);}
    if(floor && !state.grid[y-1]?.[x]){
      ctx.fillStyle='#10131942';ctx.fillRect(px,py,tile,tile*.12);
    }
    if(floor===0 && frame===6 && state.visible.has(key)){
      const tx=px+tile*.5,ty=py+tile*.44;
      const flame=animated?Math.sin(time*5+x)*.07:0;
      const light=ctx.createRadialGradient(tx,ty,0,tx,ty,tile*(.75+flame));
      ctx.fillStyle='#ffdd8c';ctx.fillRect(tx-tile*.025,ty-tile*(.13+flame),tile*.05,tile*(.14+flame));
      light.addColorStop(0,'#ffd17d66');light.addColorStop(1,'#e9984200');ctx.fillStyle=light;ctx.fillRect(px,py,tile,tile);
    }
    if(!floor && state.depth && frame===7){
      ctx.save();ctx.translate(px,py);ctx.scale(tile/20,tile/20);
      if(state.depth<0){
        ctx.fillStyle='#574b73';ctx.fillRect(7,7,3,8);ctx.fillRect(11,5,2,9);
        ctx.fillStyle='#ad9ec4';ctx.fillRect(7,7,1,5);ctx.fillRect(11,5,1,5);
      }else{
        ctx.fillStyle='#172736';ctx.fillRect(7,3,6,13);ctx.fillStyle='#b4ccd4';
        ctx.fillRect(8,5,1,9);ctx.fillRect(11,5,1,9);ctx.fillStyle='#e2cd88';ctx.fillRect(7,15,6,1);
      }
      ctx.restore();
    }
    if(animated && floor && key%7===0 && state.visible.has(key))paintMote(ctx,worldIndex(),px,py,tile,time,key);
    const door=doorAt(x,y);
    if(door)paintDoor(door,px,py);
    if (!state.visible.has(key)) {
      ctx.fillStyle = '#100d166e';
      ctx.fillRect(px,py,tile,tile);
    }
  }
  const vignette=ctx.createRadialGradient(ox+(heroDisplay.x+.5)*tile,oy+(heroDisplay.y+.5)*tile,tile*.85,ox+(heroDisplay.x+.5)*tile,oy+(heroDisplay.y+.5)*tile,tile*5);
  vignette.addColorStop(0,'#07101500');vignette.addColorStop(1,'#080c1388');ctx.fillStyle=vignette;ctx.fillRect(0,0,width,height);
  for (const {x,y} of state.path) {
    ctx.fillStyle = '#d49a5e';
    ctx.fillRect(ox+x*tile+tile/2-2,oy+y*tile+tile/2-2,4,4);
  }
  if(state.depth){ctx.fillStyle=state.depth<0?'#33223c28':'#c6cc8020';ctx.fillRect(0,0,width,height);}
  drawBiome(now);
  const healthBars=[];
  for (const ent of state.entities) {
    if (ent.done || !state.seen.has(id(ent.x,ent.y))) continue;
    if (ent.type==='guardian' && !state.visible.has(id(ent.x,ent.y))) continue;
    const pos=displayPosition(ent,motion?.tracks.get(ent));
    const px = ox+pos.x*tile, baseY=oy+pos.y*tile;
    const movingHere=animated && state.visible.has(id(ent.x,ent.y));
    const bob=movingHere?Math.sin(time*2.6+ent.x+ent.y)*tile*.035:0;
    const py=['guardian','stairs'].includes(ent.type)?baseY:baseY+bob;
    if (ent.type==='owl') {
      if (owl.complete && owl.naturalWidth){
        ctx.save();ctx.translate(px+tile*.5,py+tile*.75);
        if(movingHere)ctx.rotate(.065*Math.sin(time*1.7));
        ctx.drawImage(owl,-tile*.34,-tile*.61,tile*.68,tile*.68);ctx.restore();
      }
      else sprite('guardian',px,py);
    } else if(ent.type==='landing'||ent.type==='previous'||(ent.type==='stairs'&&state.depth)){
      const seal=ent.type==='stairs',up=ent.type==='previous'||ent.delta>0;
      ctx.save();ctx.fillStyle='#17242d';ctx.fillRect(px+tile*.12,py+tile*.12,tile*.76,tile*.76);
      ctx.fillStyle=seal?(ent.claimed?'#a2ac9d':'#ffd270'):up?'#a0efe0':'#d0adf4';
      for(let i=0;i<3;i++)ctx.fillRect(px+tile*(.2+i*.055),py+tile*(.70-i*.12),tile*(.60-i*.11),tile*.07);
      ctx.textAlign='center';ctx.font='bold '+Math.round(tile*.41)+'px sans-serif';
      ctx.fillText(seal?(ent.claimed?'✓':'◆'):up?'↑':'↓',px+tile*.50,py+tile*.47);ctx.restore();
    } else if (ent.type==='stairs' && isBoss() && !ent.cleared) {
      drawToken(ent,px,py,true);
    } else if (ent.type==='stairs') {
      for (let i=0;i<4;i++) {
        ctx.fillStyle = complete() && !missingSeals() ? ['#ffce85','#c09863','#947148','#644e36'][i] : ['#957888','#755d70','#584453','#40333e'][i];
        ctx.fillRect(px+3+i,py+3+i*(tile-6)/4,tile-6-i*2,(tile-6)/4-1);
      }
      if(complete() && !missingSeals() && movingHere){
        const light=(time*.75)%1;ctx.fillStyle='#ffdf96';ctx.globalAlpha=Math.sin(light*Math.PI);
        ctx.fillRect(px+tile*.26,py+tile*(.22+.5*light),tile*.48,2);ctx.globalAlpha=1;
      }
    } else if(ent.type==='keyCache') paintKeyCache(px,baseY);
    else if(ent.type==='guardian') drawToken(ent,px,py,false);
    else if(ent.type==='gem' || ent.type==='relic'){
      ctx.fillStyle=gear[ent.kind].color;
      if(ent.type==='gem'){ctx.beginPath();ctx.moveTo(px+tile*.5,py+tile*.22);ctx.lineTo(px+tile*.72,py+tile*.47);ctx.lineTo(px+tile*.5,py+tile*.8);ctx.lineTo(px+tile*.28,py+tile*.47);ctx.closePath();ctx.fill();}
      else drawWeapon(ctx,ent.kind,state.bag[ent.kind]||1,px,py,tile);
    } else if(suprimentos[ent.type])desenharSuprimento(ctx,ent.type,px+tile*.13,py+tile*.13,tile*.74);
    else sprite(ent.type,px,py);
    if(movingHere && ['relic','gem','scroll','potion'].includes(ent.type)){
      const shine=Math.max(0,Math.sin(time*2.4+ent.x));ctx.fillStyle='#ffe8b4';gleam(ctx,px+tile*.72,py+tile*.29,tile*.063*shine);
    }
    if((ent.type==='guardian'||(ent.type==='stairs' && isBoss() && !ent.cleared)) && state.visible.has(id(ent.x,ent.y))){
      healthBars.push({ent,px,py});
    }
    if ((Number.isInteger(aim??state.armaAzul) && ent.type==='guardian' && inReach(aim??state.armaAzul,ent)) || state.mark === ent || (fight && ent===active)) {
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
  if(motion && animated && !same(motion.heroFrom,state.hero)){
    const u=Math.min(1,(now-motion.start)/stepMillis), from=motion.heroFrom;
    ctx.fillStyle='#ceb798';ctx.globalAlpha=.48*(1-u);
    for(let i=0;i<3;i++)ctx.fillRect(ox+(from.x+.40+i*.09)*tile,oy+(from.y+.89-u*i*.07)*tile,3,2);
    ctx.globalAlpha=1;
  }
  const stagger=impactEffect && !impactEffect.fromHero && impactEffect.amount && animated?Math.sin(Math.min(1,(now-impactEffect.start)/400)*Math.PI)*tile*.12:0;
  drawHero(hx+Math.sign(impactEffect?.direction.x||0)*stagger,hy+Math.sign(impactEffect?.direction.y||0)*stagger);
  rewards=rewards.filter(e=>now-e.start<720);
  if(animated)for(const e of rewards)paintReward(ctx,e,ox+(e.x+.5)*tile,oy+(e.y+.5)*tile,tile,(now-e.start)/720);
  if(!reducedMotion.matches)drawBursts(now);
  for(const {ent,px,py} of healthBars){drawEnemyHealth(ent,px,py);drawVigilance(ent,px,py);}
  drawImpact();
  scheduleAmbient();
}
function stage(){return (state.floor-1)%stagesPerWorld+1;}
function worldIndex(){return Math.floor((state.floor-1)/stagesPerWorld);}
function world(){return worlds[worldIndex()];}
function isBoss(){return !state.depth && stage()%11===0;}
function complete(){return state.entities.every(e=>e.type!=='guardian'||e.done);}
const art=worlds.map((_,i)=>{
  const img=new Image();
  img.src='assets/mundo-'+String(i).padStart(2,'0')+'.webp';
  img.onload=()=>draw();
  return img;
});
function drawVigilance(foe,x,y){
  const side=Math.max(13,Math.round(tile*.32)),left=Math.round(x+tile-side),top=Math.round(y+tile*.12);
  const bright=foe.alerted?'#ffd0ad':'#bcf0fe';
  ctx.save();
  ctx.fillStyle=foe.alerted?'#742e24':'#204556';ctx.fillRect(left,top,side,side);
  ctx.strokeStyle=bright;ctx.strokeRect(left+.5,top+.5,side-1,side-1);
  ctx.fillStyle=bright;ctx.font='bold '+(side-2)+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(foe.alerted?'!':'?',left+side/2,top+side/2+1);
  if(!foe.alerted){
    const [dx,dy]=directions[foe.look],cx=left+side/2+dx*side/2,cy=top+side/2+dy*side/2;
    ctx.beginPath();ctx.moveTo(cx+dx*4,cy+dy*4);ctx.lineTo(cx-dy*3,cy+dx*3);ctx.lineTo(cx+dy*3,cy-dx*3);ctx.fill();
  }
  ctx.restore();
}
function drawEnemyHealth(ent,x,y){
  const max=ent.maxHP, hp=ent.hp??max;
  const width=Math.round(tile*.80), height=Math.max(4,Math.round(tile*.09));
  const left=Math.round(x+(tile-width)/2), top=Math.round(y+1);
  const effect=impactEffect;
  const hit=effect?.fromHero && effect.hpBefore!=null && ent===active;
  const time=hit?Math.min(1,(performance.now()-effect.start)/320):1;
  const trail=hit&&!reducedMotion.matches?hp+(effect.hpBefore-hp)*(1-time):hp;
  ctx.fillStyle='#0b1015';ctx.fillRect(left-1,top-1,width+2,height+2);
  ctx.fillStyle='#693738';ctx.fillRect(left,top,width,height);
  ctx.fillStyle='#ffdc9c';ctx.fillRect(left,top,Math.round(width*trail/max),height);
  ctx.fillStyle=hp/max>.5?'#8dd56d':hp/max>.25?'#edb757':'#eb6957';
  ctx.fillRect(left,top,Math.round(width*hp/max),height);
}
function drawToken(ent,x,y,boss){
  const moving=motion?.tracks.has(ent);
  const hop=moving?Math.sin(Math.PI*Math.min(1,(performance.now()-motion.start)/stepMillis)):0;
  const hit=impactEffect?.fromHero && ent===active && impactEffect.amount>0 && !reducedMotion.matches;
  const recoil=hit?Math.sin(Math.PI*Math.min(1,(performance.now()-impactEffect.start)/260)):0;
  if(hit){x+=Math.sign(impactEffect.direction.x)*tile*.09*recoil;y+=Math.sign(impactEffect.direction.y)*tile*.09*recoil;}
  if(impactEffect && !impactEffect.fromHero && same(ent,impactEffect.from) && !reducedMotion.matches){
    const t=Math.min(1,(performance.now()-impactEffect.start)/400);
    const thrust=t<.20?-.12*Math.sin(t/.20*Math.PI):.48*Math.sin((t-.20)/.80*Math.PI);
    x+=Math.sign(impactEffect.direction.x)*tile*thrust;y+=Math.sign(impactEffect.direction.y)*tile*thrust;
  }
  y-=Math.round(tile*.085*hop);

  const beat=reducedMotion.matches?0:Math.sin(performance.now()/380+ent.x);
  if(ent===active && fight && !fight.locked && enemyIntent().damage>=4){
    ctx.save();ctx.strokeStyle='#ffad70';ctx.lineWidth=2;ctx.globalAlpha=.74+.20*beat;
    ctx.beginPath();ctx.ellipse(x+tile*.5,y+tile*.85,tile*.40,tile*.10,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
  if((ent===active?fight?.burn:ent.burn)>0){
    ctx.fillStyle='#ffbc65';diamond(ctx,x+tile*.82,y+tile*.48,tile*.056,tile*(.11+.03*beat));
  }
  if(!boss){
    ctx.fillStyle='#16212488';
    ctx.beginPath();ctx.ellipse(x+tile*.5,y+tile*.8,tile*.31,tile*.07,0,0,2*Math.PI);ctx.fill();
    ctx.save();ctx.translate(x+tile*.5,y+tile*.84);ctx.scale(1-.024*beat,1+.045*beat);
    desenharEspecie(ctx,ent,tile,moving);ctx.restore();
    return;
  }
  const size=.83+.018*beat;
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
const reaches=[1,4,2,1];
let aim=null, examining=false;
function setExamine(enabled) {
  examining=enabled;
  $('inspect').setAttribute('aria-pressed',String(enabled));
}
$('inspect').onclick=()=>{
  setExamine(!examining);
  stopRoute();
  if(examining){aim=null;refreshBelt();draw();}
  status(examining?'Toque em uma casa para examiná-la.':'Toque no piso para caminhar.');
};
function examine(x,y){
  if(x<0||x>=cols||y<0||y>=rows||!state.seen.has(id(x,y)))return 'A névoa esconde esta parte da masmorra.';
  if(same(state.hero,{x,y}))return 'Você está aqui. Vida '+state.health+' de 16.';
  const ent=state.entities.find(e=>!e.done&&same(e,{x,y}));
  const monster=sentries().find(foe=>same(foe,{x,y}));
  if(monster && state.visible.has(id(x,y))){
    const name=nomeInimigo(monster);
    const seal=monster.type==='stairs' && (!complete() || missingSeals())?' A passagem ainda está selada.':'';
    const perfil=especies.get(monster.especie)?.perfil;
    const tática=perfil==='fixed'?' Vigia o lugar e dispara a até 3 casas.':perfil==='ranged'?' Ataca a até 3 casas.':perfil==='heavy'?' Seu golpe carregado causa mais dano.':'';
    return name+' · Vida '+(monster.hp??monster.maxHP)+' de '+monster.maxHP+'. '+vigilanceLabel(monster)+tática+seal;
  }
  const door=doorAt(x,y);
  if(door)return door.locked?'Porta de ferro com cadeado. Procure a chave deste andar.':door.open?'Porta aberta.':'Porta de madeira. Toque nela para atravessar.';
  if(ent?.type==='keyCache')return 'Uma luz escapa da rachadura. Pise na laje para investigar.';
  if(ent?.type==='landing')return (ent.delta>0?'Subir':'Descer')+' para '+deckNames[state.depth+ent.delta]+'. Você pode voltar pelos mesmos degraus.';
  if(ent?.type==='previous')return 'Escada para a fase anterior.';
  if(ent?.type==='stairs' && state.depth)return ent.claimed?'Selo recolhido. Volte à escada de chegada.':'Pedestal do selo. Liberte os guardiões deste andar.';
  if(ent?.type==='stairs' && missingSeals())return 'A saída precisa de mais '+missingSeals()+' selo(s). Procure os pedestais no subsolo e na torre.';
  if(ent?.type==='stairs')return isBoss() && !ent.cleared?world().boss+' guarda o selo.':complete()?'A escada está aberta.':'Liberte os guardiões para abrir a escada.';
  if(ent?.type==='relic')return gear[ent.kind].name+' · '+gear[ent.kind].element+' · Alcance de '+reaches[ent.kind]+' casa(s).';
  if(ent?.type==='gem')return 'Fragmento de '+gear[ent.kind].element+'. Eleva o nível de '+gear[ent.kind].name.toLowerCase()+'.';
  if(ent?.type==='owl')return 'Luma, a coruja. Aproxime-se para ouvir uma pista.';
  if(suprimentos[ent?.type])return suprimentos[ent.type].nome+'. '+suprimentos[ent.type].uso;
  if(ent?.type==='potion')return 'Poção que restaura a vida.';
  if(ent?.type==='scroll')return 'Pergaminho que revela o mapa.';
  return ['Parede de pedra. Bloqueia a passagem.','Piso livre.','Piso coberto de musgo.'][state.grid[y][x]];
}
function advanceCooldowns(watchingBefore=watchingHero()){
  // Time advances only through player actions. Crossing the edge of sight grants
  // one turn to take cover, even when a multi-step walking route was requested.
  for(const foe of watchingHero()){
    stopRoute();
    if(watchingBefore.includes(foe)){
      foe.alerted=true;
      status(nomeInimigo(foe)+' viu você!');
    }else status('Você entrou no campo de visão. Saia dele ou o monstro verá você no próximo turno.');
  }
  const p=provisoes();
  const f=oficina();
  f.ritmo=(f.ritmo+1)%3;
  if(state.difficulty>0 && !(poderAtivo('couro') && f.ritmo===0))p.saciedade=Math.max(0,p.saciedade-1);
  state.cooldowns=state.cooldowns.map(turns=>Math.max(0,turns-1));
}
function inReach(k,foe){
  const d=distance(state.hero,foe);
  if(d<=1)return cornerOpen(state.hero,foe);
  return k>=0 && d<=reaches[k] && state.visible.has(id(foe.x,foe.y)) && clearLine(foe.x,foe.y);
}
function pintarArmaAzul(){
  document.querySelectorAll('button[data-arma]').forEach(botao=>{
    const k=Number(botao.dataset.arma);
    const azul=state.armaAzul===k;
    botao.classList.toggle('arma-azul',azul);
    if(botao.closest('#belt'))botao.setAttribute('aria-pressed',String(azul||aim===k));
  });
}
function prepararPorPressao(botao,k,aoTocar){
  botao.dataset.arma=k;
  let timer,origem,ignorarClique=false;
  const cancelar=()=>{clearTimeout(timer);origem=null;botao.classList.remove('preparando');};
  botao.oncontextmenu=e=>e.preventDefault();
  botao.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0 || fight?.locked || botao.disabled)return;
    stopRoute();cancelar();ignorarClique=false;
    origem={x:e.clientX,y:e.clientY};
    botao.setPointerCapture(e.pointerId);
    botao.classList.add('preparando');
    timer=setTimeout(()=>{
      if(!botao.isConnected || main.inert || document.hidden || botao.disabled || fight?.locked){cancelar();return;}
      ignorarClique=true;cancelar();
      aim=null;setExamine(false);state.armaAzul=k;state.equipped=k;
      if(fight)fight.armaPendente=null;
      pintarArmaAzul();
      const aviso=gear[k].name+' preparada. Toque em um inimigo.';
      if(fight)$('feedback').textContent=aviso;else status(aviso);
      saveProgress();draw();
    },4000);
  };
  botao.onpointermove=e=>{
    if(origem && Math.hypot(e.clientX-origem.x,e.clientY-origem.y)>12){ignorarClique=true;cancelar();}
  };
  botao.onpointerup=botao.onlostpointercapture=cancelar;
  botao.onpointercancel=()=>{ignorarClique=true;cancelar();};
  botao.onclick=e=>{
    if(ignorarClique && e.detail!==0){ignorarClique=false;return;}
    aoTocar();
  };
}
function mirarNoInimigo(foe,k){
  if(fight?.locked || fight?.item)return;
  const aviso=texto=>{if(fight)$('feedback').textContent=texto;else status(texto);};
  if(!inReach(k,foe)){aviso('Alvo fora de alcance. Aproxime-se até ter uma linha de visão livre.');return;}
  if(k>=0 && !disponivel(k)){aviso('Arma quebrada. Repare no baú.');return;}
  if(k>=0 && state.cooldowns[k]>0){aviso('Arma em recarga. Espere ou escolha outra arma.');return;}
  if(!fight)encounter(foe);
  if(!fight)return;
  aim=null;
  if(fight.ready)attack(k);
  else{
    fight.armaPendente=k;
    $('feedback').textContent='Toque na letra para atacar com '+(gear[k]?.name||'um golpe simples')+'.';
    saveProgress();
  }
}
function refreshBelt(){
  const belt=$('belt');
  belt.replaceChildren();
  state.bag.forEach((lv,k)=>{
    if(!lv)return;
    const b=document.createElement('button');
    b.title=gear[k].name+' · Nível '+lv+' · Alcance '+reaches[k]+'. Segure por 4 segundos para preparar.';
    if(!disponivel(k)){b.disabled=true;b.title=gear[k].name+' quebrada · Repare no baú';}
    else if (state.cooldowns[k]) {
      b.disabled=true;
      b.title+=' · recarga de '+state.cooldowns[k]+' turno(s)';
      b.dataset.cool=state.cooldowns[k];
    }
    b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(aim===k));
    b.append(weaponIcon(k,lv));
    prepararPorPressao(b,k,()=>{
      if(fight)return;
      state.armaAzul=null;setExamine(false);
      state.equipped=k;
      aim=aim===k?null:k;
      saveProgress();
      status(aim===null?'Mira cancelada.':gear[k].name+' · Toque em um guardião a até '+reaches[k]+(reaches[k]===1?' casa.':' casas.'));
      refreshBelt();draw();
    });
    belt.append(b);
  });
  belt.hidden=!belt.childElementCount;pintarArmaAzul();
}
const saveKey=preview ? 'pixel-luma-previa-campanha-v1' : 'pixel-luma-campanha-v1';
let checkpoint, savedScene;
try {
  const stored = JSON.parse(localStorage.getItem(saveKey));
  if (stored && [1,2,3].includes(stored.level) && Number.isInteger(stored.floor)
      && stored.floor >= 1 && stored.floor <= lastStage && stored.bag?.length === 4 && stored.gems?.length === 4) {
    const {scene, ...stageStart} = stored;
    chambers=stageStart.chambers||{};delete stageStart.chambers;
    checkpoint = {...stageStart,difficulty:stageStart.difficulty??0};
    savedScene = scene;
  }
} catch {}

function saveProgress() {
  if (!checkpoint || !state || fight?.locked) return;
  const {grid, hero, entities, word, icon, clue, health, bag, gems, potions, scrolls} = state;
  const scene = {doors:state.doors,keys:state.keys,retreating:!!state.retreating,provisoes:state.provisoes,estudos:state.estudos,depth:state.depth,seals:state.seals,grid, hero, entities, word, icon, clue, health, bag, gems, potions, scrolls,
    usos:state.usos,armaAzul:state.armaAzul,armaPendente:fight?.armaPendente,equipped:heldKind(), facing:state.facing, cooldowns:state.cooldowns, seen:[...state.seen], deck, victory:$('victory').open,
    opponent:fight ? entities.indexOf(active) : -1, ready:fight?.ready || false};
  storeScene(scene);
}
function storeScene(scene){
  try { localStorage.setItem(saveKey, JSON.stringify({...checkpoint, chambers, scene})); } catch {}
}

function resumeStage() {
  if (!savedScene) { startStage(checkpoint); return; }
  const {seen, victory, opponent, ready, armaPendente, deck:remaining, ...fields} = savedScene;
  savedScene = null;
  const previousFoe=fields.entities?.[opponent];
  const remainingCooldowns=previousFoe?.cool?.map(available=>Math.max(0,available-(previousFoe.round||1)));
  state = {depth:0,seals:[],...checkpoint, cooldowns:remainingCooldowns||[0,0,0,0], ...fields, seen:new Set(seen), path:[], mark:null};
  if(!state.entities.some(e=>e.type==='landing'))state.entities.push(...stairsForRoom());
  const migratedDoors=!Array.isArray(state.doors);
  cameraCenter=null;furnishDoors();positionSentries(previousFoe);deck = remaining;
  revealNearby(); hud(); draw();
  if (victory) { win(); return; }
  if (opponent >= 0) {
    const ent = state.entities[opponent];
    const item=['relic','gem','potion','scroll'].includes(ent.type)||!!suprimentos[ent.type];
    if(item && state.level===1){collectTreasure(ent);return;}
    encounter(ent,item);
    if(fight && !fight.item && Number.isInteger(armaPendente))fight.armaPendente=armaPendente;
    if (ready && fight && !fight.item) {
      fight.ready = true; $('spell').hidden = true; renderAttacks();
    }
  } else status('Aventura retomada. Toque para andar. Arraste para olhar o mapa.');
  if(migratedDoors)saveProgress();
}

function startStage(data) {
  const {level, floor, bag, gems, potions, scrolls, equipped} = data;
  checkpoint = {level, floor, difficulty:data.difficulty??0, equipped, bag:[...bag], gems:[...gems], potions, scrolls};
  state = {depth:0,seals:[],...checkpoint, bag:[...bag], gems:[...gems], health:16, cooldowns:[0,0,0,0], path:[]};
  savedScene = null;
  newFloor(); saveProgress();
}
function hud(){
  $('floor').textContent=world().name+' · '+stage()+'/22 · '+deckNames[state.depth];
  refreshBelt();
  $('vital').value=state.health;
  $('health').textContent='♥ '+state.health+'/16';
  const foes=state.entities.filter(e=>e.type==='guardian');
  const canPrepare=state.bag.some(Boolean) && foes.some(e=>!e.done && e.alerted && distance(e,state.hero)===2 && state.visible.has(id(e.x,e.y)));
  $('waitTurn').textContent=canPrepare?'Preparar golpe':'Esperar';
  $('waitTurn').title='Gaste um turno. Se um guardião se aproximar até você, seu primeiro golpe ganha +2.';
  $('progress').textContent='Guardiões '+foes.filter(e=>e.done).length+'/'+foes.length;
  $('progress').textContent+=state.depth?' · '+(state.entities[0].claimed?'Selo recolhido':'Busque o selo'):state.difficulty?' · Selos '+Math.min(state.difficulty,state.seals.length)+'/'+state.difficulty:'';
  if(state.keys)$('progress').textContent+=' · ⚿ '+state.keys;
  $('progress').title=difficultyNames[state.difficulty];
  $('heal').textContent='Poção ('+state.potions+')';$('heal').disabled=state.health>=16||state.potions<1;
  $('reveal').textContent='Mapa ('+state.scrolls+')';$('reveal').disabled=!state.scrolls||state.seen.size===cols*rows;
}
let fight=null, timer=0;
function loot(ent){
  if(ent.done)return;
  const material=receberMaterial(ent.type==='gem'?4:3);
  const held=heldKind();
  const k=ent.kind, previousLevel=state.bag[k];
  if(ent.type==='gem')state.gems[k]++;
  else if(state.bag[k])state.gems[k]++;
  else state.bag[k]=1;
  if(state.bag[k]){state.bag[k]=Math.min(10,state.bag[k]+state.gems[k]);state.gems[k]=0;}
  if(state.bag[k]>previousLevel && state.usos?.[k]!=null){
    state.usos[k]=Math.min(resistenciaMax(k),state.usos[k]+2*(state.bag[k]-previousLevel));
  }
  state.equipped=held>=0?held:heldKind();
  reward(previousLevel && state.bag[k]>previousLevel?'upgrade':'loot',ent,gear[k].color);
  burst(previousLevel && state.bag[k]>previousLevel?'firework-burst':'treasure-chest-open',ent);
  ent.done=true;if(state.bag[k]===10)unlockFeat(2);effect('coin');
  status((state.bag[k]?gear[k].name+' no baú · nível '+state.bag[k]+(!previousLevel?' · Segure o ícone por 4 segundos para preparar.':''):'Fragmento de '+gear[k].element+' guardado no baú.')+' '+material);
  hud();draw();saveProgress();
}
function interact(){
  const ent=state.entities.find(e=>!e.done&&same(e,state.hero));
  if(!ent)return;
  if(ent.type==='keyCache'){ent.done=true;grantFloorKey(ent);draw();saveProgress();return;}
  if(ent.type==='landing'){
    const origin=state.depth;
    crossStairs(state.floor,origin+ent.delta,e=>e.type==='landing' && e.delta===-ent.delta);
    return;
  }
  if(ent.type==='previous'){
    crossStairs(state.floor-1,0,e=>e.type==='stairs');return;
  }
  if(ent.type==='stairs'){
    if(!complete()){status('Encontre os guardiões antes de atravessar.');return;}
    if(state.depth){
      const parent=chambers[sceneKey(state.floor,0)];
      if(parent && !parent.seals.includes(state.depth))parent.seals.push(state.depth);
      ent.claimed=true;hud();burst('key-unlock',ent);status('Selo recolhido! Volte pela escada de chegada.');saveProgress();return;
    }
    if(missingSeals()){
      status((missingSeals()===1?'Falta um selo.':'Faltam dois selos.')+' Explore as escadas do subsolo e da torre.');return;
    }
    if(isBoss() && !ent.cleared){encounter(ent);return;}
    win();return;
  }
  if(ent.type==='guardian'){encounter(ent);return;}
  if(ent.type==='owl'){const line=world().story+' '+state.clue+' '+state.word+'.';speak(line);status(line);return;}
  if(state.level===1)collectTreasure(ent);
  else encounter(ent,true);
}
function collectTreasure(ent){
  if(ent.done)return;
  if(ent.type==='gem'||ent.type==='relic'){loot(ent);return;}
  ent.done=true;
  if(suprimentos[ent.type]){
    const p=provisoes();
    if(ent.type==='anel')p.aneis.push({tipo:ent.tipoAnel||'forca',identificado:false});
    else if(ent.type==='armadura')receberPeitoral();
    else p.comida++;
  }else if(ent.type==='potion')state.potions++;else state.scrolls++;
  reward('loot',ent,ent.type==='potion'?'#ffaea1':'#ffdfa2');
  effect('coin');hud();draw();status(ent.type==='anel'?'Anel desconhecido guardado no baú.':'Item recolhido!');saveProgress();
}
function encounter(ent,item=false){
  setExamine(false);
  active=ent;
  fight={item,boss:ent.type==='stairs',turn:ent.round||1,hp:ent.hp??ent.maxHP??0,ready:false,locked:false,burn:ent.burn||0,primed:!!ent.primed};
  if(!item && !state.bag.some(Boolean) && state.floor===1 && !state.depth && state.entities.some(e=>!e.done && e.type==='relic')){
    fight=null;active=null;stopRoute();status('Pegue primeiro a arma colorida ao lado da entrada. Toque na arma para se aproximar.');return;
  }
  if(!item)state.retreating=false;
  stopRoute();state.mark=ent;
  if(!reducedMotion.matches && !item){
    for(const name of [...biomeEffects[worldIndex()].slice(1),'energy-bullet-impact',...weaponEffects.filter((_,k)=>state.bag[k])])atlas(name);
  }
  if(fight.boss)burst('summon-circle',ent,2.1,950);
  $('encounter').textContent=item?'Guardar no baú':fight.boss?(stage()===11?'Eco de '+world().boss:world().boss):nomeInimigo(ent);
  $('feedback').textContent='';
  main.classList.add('engaged');
  document.querySelectorAll('.actions > button').forEach(b=>b.inert=true);
  $('belt').inert=item;
  $('combat').show();
  beginTurn();draw();
}
function life(){
  $('heroHP').max=16;$('heroHP').value=state.health;$('heroLife').textContent=state.health+'/16';
  $('foeHP').max=active.maxHP||1;$('foeHP').value=fight.hp;$('enemyLife').textContent=fight.hp+'/'+active.maxHP;
}
function enemyIntent(){return active.alerted?intentFor(active,fight.turn,fight.hp):{name:'Passivo · ainda não viu você',damage:0};}
function intentFor(foe,round,hp){
  const cycle=(round-1+worldIndex())%3;
  const bossBonus=foe.type==='stairs'?(hp<=foe.maxHP/2?2:1):0;
  const perfil=especies.get(foe.especie)?.perfil;
  if(cycle===1)return {name:'Golpe carregado',damage:4+bossBonus+state.difficulty+Number(perfil==='heavy')*2};
  if(cycle===2)return {name:'Recuperando o fôlego',damage:0};
  return {name:alcanceInimigo(foe)>1?'Disparo':'Golpe rápido',damage:2+bossBonus+state.difficulty};
}
function atualizarProva(tesouro){
  if(active!==tesouro || !fight?.item || tesouro.done)return;
  mostrarChances($('chancesItem'),tesouro.prova);
  if(tesouro.prova.erros.length<2){saveProgress();return;}
  tesouro.done=true;state.mark=null;
  leave();
  const aviso='As duas chances acabaram. O item desapareceu.';
  status(aviso);speak(aviso);
}
function beginTurn(){
  const item=fight.item;
  if(item)active.prova??={erros:[]};
  mostrarChances($('chancesItem'),item?active.prova:null);
  fight.ready=!item&&state.level!==1;
  const investigar=item && state.level===2;
  $('quiz').hidden=!investigar;
  if(!investigar)$('quiz').replaceChildren();
  document.querySelector('.life').hidden=item;
  $('turn').textContent=item?(investigar?'Desvende o enigma do tesouro.':'Escreva para recolher o tesouro.'):'Turno '+fight.turn+' · Sua vez';
  $('intent').hidden=item;
  if(!item){
    const intent=enemyIntent();
    $('intent').textContent='Próxima ação · '+intent.name+' · '+intent.damage+' de dano';
    $('intent').classList.toggle('heavy',intent.damage>=4);
  }
  $('escape').disabled=false;
  $('escape').textContent=item?'Deixar tesouro':'Recuar';
  $('escape').title=item?'Voltar ao mapa':'Escolha no mapa o próximo passo.';
  $('spell').hidden=fight.ready||investigar;
  $('entry').value='';
  if(investigar){
    active.pergunta??=proximoDesafio(state.estudos??={});
    const tesouro=active;
    montarDesafio($('quiz'),tesouro.pergunta,tesouro.prova,{
      atualizar:()=>atualizarProva(tesouro),narrar:speak,
      receber:()=>{
        if(active!==tesouro || !fight?.item || tesouro.done)return;
        unlockFeat(0);leave();collectTreasure(tesouro);
      }
    });
    $('attacks').replaceChildren();saveProgress();return;
  }
  if(item){
    const g=gear[active.kind];
    fight.answer=suprimentos[active.type]?.palavra||(active.type==='potion'?'POÇÃO':active.type==='scroll'?'MAPA':active.type==='gem'?g.element.toLocaleUpperCase('pt-BR'):g.word);
    const gaps={'RAÇÃO':'R_Ç_O',ANEL:'A_EL',COURO:'C_UR_','POÇÃO':'P_Ç_O',MAPA:'M_P_',ESPADA:'ES_A_A',FLECHA:'FL_CH_',LANÇA:'LA_ÇA',ESCUDO:'ES_U_O',FOGO:'F_GO',RAIO:'R_IO',GELO:'G_LO',TERRA:'T_R_A'};
    fight.prompt=stage()<=4?'Escreva '+fight.answer+' para guardar o tesouro.':'Complete '+gaps[fight.answer]+'. Ouça a palavra e escreva por inteiro.';
    fight.spoken='A palavra é '+fight.answer+'. Escreva para guardar o tesouro.';
  }else{
    const w=fight.turn===1?[state.word,state.icon]:words[(state.floor+fight.turn-2)%words.length];
    fight.answer=w[0][0];
    fight.prompt=w[1]+' '+w[0]+' · Toque na primeira letra.';
    fight.spoken='Qual é a primeira letra de '+w[0]+'? Toque nela.';
    life();
  }
  if(item && active.prova.erros.length)$('feedback').textContent='Resta uma chance. A palavra começa com '+fight.answer[0]+'.';
  $('prompt').textContent=fight.prompt;
  $('entry').hidden=!item;
  $('entry').disabled=!item;
  $('spell').querySelector('[type=submit]').hidden=!item;
  const choices=$('letters');
  choices.replaceChildren();
  choices.hidden=item||fight.ready;
  if(!choices.hidden){
    const distractors=shuffle([...new Set(words.map(([word])=>word[0]))].filter(letter=>letter!==fight.answer)).slice(0,2);
    for(const letter of shuffle([fight.answer,...distractors])){
      const button=document.createElement('button');
      button.type='button';
      button.textContent=letter;
      button.onclick=()=>selectLetter(letter,button);
      choices.append(button);
    }
  }
  if(!fight.ready)speak(fight.spoken||fight.prompt);
  renderAttacks();
}
function selectLetter(letter,button){
  if(!fight||fight.item||fight.ready||fight.locked)return;
  if(letter!==fight.answer){
    button.disabled=true;
    const message='Essa é a letra '+letter+'. Procure a letra '+fight.answer+'.';
    $('feedback').textContent=message;
    speak(message);
    return;
  }
  unlockFeat(0);
  burst('magic-circle-cast',state.hero);
  reward('letter',state.hero,'#ffe5a1',letter);
  fight.ready=true;
  $('spell').hidden=true;
  if(Number.isInteger(fight.armaPendente)){
    const k=fight.armaPendente;fight.armaPendente=null;renderAttacks();saveProgress();attack(k);return;
  }
  $('feedback').textContent='Letra '+letter+'! Agora escolha seu ataque.';
  renderAttacks();
  saveProgress();
}
$('spell').onsubmit=e=>{
  e.preventDefault();
  if(!fight?.item||state.level!==3||fight.locked)return;
  const value=$('entry').value.trim().normalize('NFC').toLocaleUpperCase('pt-BR');
  if(!value){$('entry').focus();return;}
  if(value!==fight.answer){
    active.prova.erros.push(null);
    atualizarProva(active);
    if(fight?.item){
      const hint='Resta uma chance. Começa com '+fight.answer[0]+' e tem '+fight.answer.length+' letras.';
      $('feedback').textContent=hint;speak(hint);$('entry').select();
    }
    return;
  }
  unlockFeat(0);
  const ent=active;
  leave();
  collectTreasure(ent);
};
$('hear').onclick=()=>speak(fight.spoken||fight.prompt);
function renderAttacks(){
  const box=$('attacks');box.replaceChildren();if(!fight.ready)return;
  const bonus=modificadorAtaque()+(fight.primed?2:0)+(fight.burn>0?1:0);
  const basic=document.createElement('button');basic.textContent='Ataque simples · '+Math.max(0,2+bonus);basic.disabled=!inReach(-1,active);basic.onclick=()=>attack(-1);box.append(basic);
  state.bag.forEach((lv,k)=>{
    if(!lv)return;
    const b=document.createElement('button');b.className='item';b.append(weaponIcon(k,lv));
    const remaining=state.cooldowns[k];
    const details=document.createElement('span');
    const title=document.createElement('strong');
    title.textContent=gear[k].name+' · Nv. '+lv;
    const info=document.createElement('small');
    info.textContent=!disponivel(k)?'Quebrada · repare no baú':remaining ? 'Disponível em '+remaining+(remaining===1?' turno':' turnos') : gear[k].element+' · '+Math.max(0,danoBase(k)+bonus)+' de dano';
    details.append(title,info);b.append(details);
    b.disabled=!disponivel(k) || remaining>0 || !inReach(k,active);prepararPorPressao(b,k,()=>attack(k));box.append(b);
  });
  const brace=document.createElement('button');
  brace.textContent='Aparar · bloquear golpe forte';
  brace.disabled=enemyIntent().damage<4;
  brace.onclick=()=>attack(-2);
  box.append(brace);pintarArmaAzul();
}
function attack(k){
  if(!fight?.ready||fight.locked||(k>=0&&(!disponivel(k)||state.cooldowns[k]>0)))return;
  if(!inReach(k,active))return;
  if(k===-2 && enemyIntent().damage<4)return;
  active.alerted=true;
  const intent=enemyIntent();
  const distant=distance(state.hero,active)>1;
  const parry=k===-2;
  if(parry)fight.combo=0;
  fight.locked=true;
  $('escape').disabled=true;$('attacks').replaceChildren();
  const lv=state.bag[k]||0;
  const damage=Math.max(0,(parry?0:danoBase(k)+modificadorAtaque()+(fight.primed?2:0))+(fight.burn>0?1:0));
  fight.primed=parry;
  fight.burn=Math.max(0,fight.burn-1);
  advanceCooldowns();
  if(k>=0)state.cooldowns[k]=gear[k].cool-Number(k===1 && poderAtivo('cobre'));
  if(k===0)fight.burn=poderAtivo('netherita')?3:2;
  if(k>=0){
    state.equipped=k;state.usos??=[];
    state.usos[k]=usos(k)-1;
    if(!usos(k)){
      if(state.armaAzul===k)state.armaAzul=null;
      if(aim===k)aim=null;
    }
    refreshBelt();
  }
  const hpBefore=fight.hp;
  fight.hp=Math.max(0,fight.hp-damage);active.hp=fight.hp;life();
  $('turn').textContent='Turno '+fight.turn+' · Seu ataque';
  $('feedback').textContent=parry?'Você aparou! +2 de dano no próximo ataque.':(k<0?'Impacto!':gear[k].tip)+' Dano: '+damage+'.'+(k>=0 && !usos(k)?' A arma quebrou. Repare no baú.':'');
  mapEffect(state.hero,parry?state.hero:active,k,damage,hpBefore);
  burst(parry?'shield-parry':weaponEffects[k]||'energy-bullet-impact',parry?state.hero:active,1.65,420);
  if(k>=0)burst(conditionEffects[k],k===3?state.hero:active,.95,650,120);
  if(!parry && (fight.combo=(fight.combo||0)+1)%3===0)burst('combo-counter',state.hero,1.1,620);
  if(lv===10){burst(supremeEffects[k],active,Math.max(canvas.clientWidth,canvas.clientHeight)/tile,850);main.style.setProperty('--magic',gear[k].color);main.classList.add('supreme');}
  effect('spell');
  timer=setTimeout(()=>{
    main.classList.remove('supreme');
    if(!fight.hp){
      const boss=fight.boss;
      const material=receberMaterial(boss?5:2);
      if(poderAtivo('ouro'))state.health=Math.min(16,state.health+2);
      const keyCarrier=active.hasKey;
      reward('release',active,worldMotes[worldIndex()][1]);
      burst('soul-release',active,1.7,730);
      if(boss)active.cleared=true;
      else active.done=true;
      if(keyCarrier){active.hasKey=false;grantFloorKey(active);}
      leave();
      if(boss)win();
      else{
        if(complete() && (state.depth || !missingSeals()))burst('key-unlock',state.hero);
        status((keyCarrier?'O guardião deixou uma chave de ferro.':'Guardião libertado!')+' '+material);
      }
      return;
    }
    const rangedResponse=distant && distance(state.hero,active)<=alcanceInimigo(active) && clearLine(active.x,active.y);
    const incoming=(distant && !rangedResponse)||parry||k===1||k===3?0:k===2?Math.min(1,intent.damage):intent.damage;
    const hit=danoRecebido(incoming);
    $('turn').textContent='Turno '+fight.turn+' · Vez do oponente';
    if((!distant || rangedResponse) && intent.damage>0 && k!==1){
      mapEffect(active,state.hero,-3,hit);
      burst(biomeEffects[worldIndex()][intent.name==='Golpe carregado'?2:1],state.hero,1.45,480);
    }
    if(distant && !rangedResponse){
      fight.turn++;
      Object.assign(active,{round:fight.turn,burn:fight.burn,primed:fight.primed});
      const tracks=new Map();
      const foe=active;
      if(k!==1)enemyTurn(false,tracks);
      leave();animateStep(state.hero,tracks);
      if(distance(foe,state.hero)===1 && cornerOpen(foe,state.hero)){encounter(foe);saveProgress();}
      else status(k===1?'O raio interrompeu a aproximação.':tracks.has(foe)?'O guardião avançou após o golpe.':'O guardião observa a passagem.');
      return;
    }
    timer=setTimeout(()=>{
      state.health=Math.max(0,state.health-hit);life();hud();
      $('feedback').textContent=hit?$('encounter').textContent+' contra-atacou! Você perdeu '+hit+' de vida.':intent.damage===0?'O guardião recuperou o fôlego.':parry?'Defesa certeira! Seu próximo golpe está preparado.':'O poder impediu o contra-ataque!';
      timer=setTimeout(()=>{
        if(!state.health){
          const opponent=active;leave();returnToEntrance(opponent);return;
        }
        fight.turn++;
        Object.assign(active,{round:fight.turn,burn:fight.burn,primed:fight.primed});
        fight.locked=false;beginTurn();saveProgress();
      },360);
    },130);
  },410);
}
function returnToEntrance(opponent){
  cameraCenter=null;
  if(state.difficulty===2)Object.assign(opponent,{hp:opponent.maxHP,round:1,burn:0,primed:false});
  state.retreating=false;state.mark=null;state.health=16;state.hero={x:2,y:2};state.cooldowns.fill(0);
  revealNearby();hud();burst('blink-teleport',state.hero);draw();saveProgress();
  status('Luma levou você de volta à entrada deste andar.');
}
function disengage(){
  if(!fight || fight.locked)return;
  if(!fight.item){state.retreating=true;state.mark=null;status('Toque em um piso livre para recuar. O inimigo também terá um turno.');}
  leave();
}
function retreatTo(point){
  if(!fight || fight.item || fight.locked)return;
  const busy=new Set(guardians().map(e=>id(e.x,e.y)));
  if(isBoss() && !state.entities[0].cleared)busy.add(id(state.entities[0].x,state.entities[0].y));
  const path=pathTo(point,true,busy);
  if(!path?.length || (distance(state.hero,point)===1 && !cornerOpen(state.hero,point))){
    $('feedback').textContent='Escolha um piso livre no caminho visível.';return;
  }
  const next=path[0];
  if(doorAt(next.x,next.y)?.locked && !state.keys){
    $('feedback').textContent='Esta porta está trancada. Escolha outro piso para recuar.';return;
  }
  cameraCenter=null;disengage();step(next);
}
function leave(){cancelAnimationFrame(effectFrame);impactEffect=null;clearTimeout(timer);main.classList.remove('engaged','supreme');document.querySelectorAll('.actions > button,#belt').forEach(b=>b.inert=false);close($('combat'));fight=null;active=null;hud();draw();saveProgress();}
$('escape').onclick=disengage;
function victoryFx(){
  const c=$('chapter-fx'),context=c.getContext('2d'),start=performance.now(),name='quest-complete-banner';
  const image=atlas(name);
  function paint(now){
    if(!$('victory').open)return;
    const frame=reducedMotion.matches?Math.floor(fxLengths[name]/2):Math.min(fxLengths[name]-1,Math.floor((now-start)*.03));
    context.clearRect(0,0,c.width,c.height);
    spriteFrame(context,name,frame,c.width/2,c.height/2,120,1);
    if(!image.complete || (!reducedMotion.matches && frame<fxLengths[name]-1))requestAnimationFrame(paint);
  }
  requestAnimationFrame(paint);
}
function win(){
  if(isBoss())unlockFeat(1);
  if(state.floor===lastStage)unlockFeat(3);
  victoryFx();
  $('victory-title').textContent=state.floor===lastStage?'O livro voltou a brilhar!':stage()===22?'Mundo restaurado!':isBoss()?'O selo se abriu!':'Fase concluída!';
  $('victory-word').textContent=stage()===22?world().ending:isBoss()?'A primeira metade da página voltou ao livro. '+world().story:'Luma marcou o caminho para a próxima fase.';
  $('next').textContent=state.floor===lastStage?'Voltar ao início':'Próxima fase';show($('victory'));saveProgress();effect('book');speak($('victory-word').textContent);
}
$('next').onclick=()=>{
  close($('victory'));
  if(state.floor===lastStage){state=null;checkpoint=null;try{localStorage.removeItem(saveKey);}catch{}menu();return;}
  crossStairs(state.floor+1,0,e=>e.type==='previous');
};
$('bag').onclick=()=>{
  $('lootList').replaceChildren();
  $('bagInfo').textContent=state.bag.some(Boolean)?'Fragmentos da mesma cor evoluem a arma até o nível 10.':'Procure armas e objetos pelo andar.';
  if(state.difficulty>0)$('bagInfo').textContent+=' Saciedade '+provisoes().saciedade+'/60. Com fome, seus golpes perdem 1 de dano.';
  if(state.keys){
    const row=document.createElement('p');row.textContent='⚿ Chave de ferro · '+deckNames[state.depth]+' · Fase '+stage();
    $('lootList').append(row);
  }
  gear.forEach((g,i)=>{
    if(!state.bag[i]&&!state.gems[i])return;
    const row=document.createElement('div'), details=document.createElement('div'), caption=document.createElement('small');
    row.className='relic-card weapon-card';
    caption.textContent=state.bag[i]?'Nível '+state.bag[i]+' · '+g.element+' · Dano base '+danoBase(i)+' · Durabilidade '+usos(i)+'/'+resistenciaMax(i)+' · '+g.cool+' turnos de recarga'+(!usos(i)?' · Quebrada':''):'Fragmentos guardados: '+state.gems[i];
    details.append(g.name+(state.bag[i]===10?' suprema':''),caption);
    row.append(card(4+i),details);
    if(disponivel(i))row.append(botaoDaMochila(heldKind()===i?'Em punho':'Empunhar',()=>{
      state.equipped=i;state.armaAzul=null;aim=null;turnoDaMochila(g.name+' em punho.');
    },heldKind()===i));
    if(state.bag[i] && usos(i)<resistenciaMax(i)){
      const estoque=oficina().estoque;
      const material=Object.keys(materiais).find(m=>estoque[m]>=2);
      row.append(botaoDaMochila(material?'Reparar · 2 '+materiais[material].nome:'Reparar · requer 2 materiais iguais',()=>{
        if(!material || estoque[material]<2 || usos(i)>=resistenciaMax(i))return;
        estoque[material]-=2;state.usos??=[];state.usos[i]=resistenciaMax(i);
        turnoDaMochila(g.name+' reparada.');
      },!material));
      row.lastElementChild.classList.add('reparo');
    }
    $('lootList').append(row);
  });
  listarProvisoes();mostrarForja();showMedals();
  show($('chest'));
};
$('closeBag').onclick=()=>close($('chest'));
$('heal').onclick=()=>{if(state.potions&&state.health<16){state.potions--;burst('mana-potion-drink',state.hero);reward('heal',state.hero,'#a4efb0');state.health=16;hud();saveProgress();tone([390,520]);}};
$('reveal').onclick=()=>{if(!state.scrolls)return;burst('crystal-ball-vision',state.hero,2.4);reward('reveal',state.hero,'#fae5ac');state.scrolls--;for(let i=0;i<rows*cols;i++)state.seen.add(i);hud();draw();saveProgress();};
$('zoom').onclick=()=>{zoomed=!zoomed;$('zoom').textContent=zoomed?'Zoom −':'Zoom +';draw();};
$('audio').onclick=()=>{audio=!audio;$('audio').textContent=audio?'Som ligado':'Som desligado';if(!audio){window.speechSynthesis?.cancel();Object.values(sounds).forEach(s=>s.pause());}};
let touch;
$('centerHero').onclick=()=>{cameraCenter=null;draw();};
canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!e.isPrimary||main.inert)return;
  stopRoute();canvas.setPointerCapture(e.pointerId);
  touch={id:e.pointerId,x:e.clientX,y:e.clientY,ox,oy,dragged:false};
});
function panGesture(e){
  if(!touch || e.pointerId!==touch.id)return;
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
  if(!touch.dragged && Math.hypot(dx,dy)<8)return;
  touch.dragged=true;
  const {width,height}=canvas.getBoundingClientRect();
  const left=Math.min(0,Math.max(width-cols*tile,touch.ox+dx));
  const top=Math.min(0,Math.max(height-rows*tile,touch.oy+dy));
  cameraCenter={x:(width/2-left)/tile-.5,y:(height/2-top)/tile-.5};
  draw();
}
canvas.addEventListener('pointermove',panGesture);
canvas.addEventListener('lostpointercapture',e=>{if(touch?.id===e.pointerId)touch=null;});
canvas.addEventListener('pointercancel',()=>touch=null);
canvas.addEventListener('pointerup',e=>{
  if(!touch||e.pointerId!==touch.id||main.inert)return;
  panGesture(e);
  const dragged=touch.dragged;touch=null;
  if(dragged)return;
  const r=canvas.getBoundingClientRect();const x=Math.floor((e.clientX-r.left-ox)/tile),y=Math.floor((e.clientY-r.top-oy)/tile);
  if(same(state.hero,{x,y}) && !fight){cameraCenter=null;interact();draw();return;}
  if(fight){
    if(active.x===x && active.y===y){
      if(Number.isInteger(state.armaAzul))mirarNoInimigo(active,state.armaAzul);
      else if(fight.ready && !fight.item)attack(-1);
    }
    else retreatTo({x,y});
    return;
  }
  if(examining){setExamine(false);status(examine(x,y));return;}
  if (!state.grid[y]?.[x] || !state.seen.has(id(x,y))) {
    status('Toque no piso explorado para andar. Arraste o mapa para olhar ao redor.');draw();return;
  }
  const boss=state.entities[0];
  const foe=guardians().find(e=>same(e,{x,y})) ||
    (isBoss() && !boss.cleared && complete() && !missingSeals() && same(boss,{x,y})?boss:null);
  const selecionada=aim??state.armaAzul;
  if(Number.isInteger(selecionada) && foe){
    mirarNoInimigo(foe,selecionada);return;
  }
  if(foe && distance(foe,state.hero)<=1 && cornerOpen(foe,state.hero)){
    encounter(foe);saveProgress();return;
  }
  const route=pathTo({x,y},true);
  if(route)cameraCenter=null;
  walk(route);
});
const film=$('film');
const openingKey='pixel-luma-abertura-vista';
let openingSeen=false;
function rememberOpening(){
  openingSeen=true;
  try{localStorage.setItem(openingKey,'1');}catch{}
}
function hasSeenOpening(){
  if(openingSeen)return true;
  try{return localStorage.getItem(openingKey)==='1';}catch{return false;}
}
// Older campaigns could only be saved after the opening.
if(checkpoint)rememberOpening();
let illustrated=false, elapsed=0, lastFrame=0, frameId=0;
function playIllustrations(time){
  if(!illustrated)return;
  if(!document.hidden && lastFrame) elapsed+=Math.min(.25,(time-lastFrame)/1000);
  lastFrame=time;
  film.poster=elapsed<7.5?'assets/portal.webp':elapsed<15.5?'assets/abertura.webp':art[10].src;
  $('caption').textContent=subtitles.filter(([t])=>t<=elapsed).at(-1)[1];
  if(elapsed>=23.5){finishOpening();return;}
  frameId=requestAnimationFrame(playIllustrations);
}
film.onerror=()=>{
  if(!$('opening').open||illustrated)return;
  illustrated=true;elapsed=film.currentTime||0;lastFrame=0;film.removeAttribute('src');film.load();
  $('play').textContent='Pausar';
  frameId=requestAnimationFrame(playIllustrations);
};
const profileKey=saveKey+'-perfil';
const profileButtons=[...document.querySelectorAll('#profiles [data-level]')];
let chosenLevel;
try {
  const stored=Number(localStorage.getItem(profileKey));
  if(profileButtons.some(b=>Number(b.dataset.level)===stored))chosenLevel=stored;
} catch {}
function rememberProfile(level){
  chosenLevel=level;
  try{localStorage.setItem(profileKey,String(level));}catch{}
}
// A campanha de versões anteriores já contém a escolha feita pelo jogador.
if(!chosenLevel && checkpoint)rememberProfile(checkpoint.level);
function applyProfile(level){
  if(!checkpoint || checkpoint.level===level)return;
  checkpoint.level=level;
  if(state){
    state.level=level;
    saveProgress();
  }else{
    if(savedScene){savedScene.ready=false;delete savedScene.armaPendente;}
    storeScene(savedScene);
  }
}
if(chosenLevel)applyProfile(chosenLevel);
const subtitles=[[0,'Era uma vez uma biblioteca que guardava onze mundos.'],[3.3,'Numa noite de vento, um filhote de dragão tentou ler seu próprio nome.'],[8,'Espirrou tinta, e as páginas voaram para a masmorra.'],[11.5,'Luma, a coruja, abriu um baú vazio. “Leve-o com você”, pediu.'],[16.3,'Cada palavra encontrada acende um caminho.'],[19.5,'No fim do livro, alguém ainda espera ouvir seu nome.']];
film.ontimeupdate=()=>{$('caption').textContent=subtitles.filter(([t])=>t<=film.currentTime).at(-1)[1];};
film.onplay=()=>$('play').textContent='Pausar';
film.onpause=()=>{if(!illustrated)$('play').textContent='Assistir';};
film.onended=finishOpening;
$('play').onclick=()=>{
  if(!illustrated){if(film.paused)film.play().catch(()=>{});else film.pause();return;}
  if(frameId){cancelAnimationFrame(frameId);frameId=0;$('play').textContent='Assistir';}
  else{lastFrame=0;frameId=requestAnimationFrame(playIllustrations);$('play').textContent='Pausar';}
};
const difficultyHelp=[
  'Menos guardiões. Visitar o subsolo e a torre é opcional.',
  'Guardiões mais fortes. Encontre um selo no subsolo ou na torre para avançar.',
  'Mais guardiões e golpes mais fortes. Recupere os dois selos. Se cair, seu oponente também recupera a vida.'
];
function describeDifficulty(){$('difficultyHelp').textContent=difficultyHelp[Number($('difficulty').value)];}
$('difficulty').onchange=describeDifficulty;
describeDifficulty();
function startAdventure(){
  deck=[];
  chambers={};startStage({difficulty:Number($('difficulty').value),level:chosenLevel,floor:1,bag:[0,0,0,0],gems:[0,0,0,0],potions:1,scrolls:1});
}
function finishOpening(){
  if(!$('opening').open)return;
  close($('opening'));
  cancelAnimationFrame(frameId);
  illustrated=false;
  film.pause();
  film.removeAttribute('src');
  film.load();
  startAdventure();
}
function beginAdventure(){
  close($('start'));
  if(hasSeenOpening()){startAdventure();return;}
  show($('opening'));
  rememberOpening();
  $('caption').textContent=subtitles[0][1];
  film.muted=!audio;
  film.src='assets/prologo.mp4';
  film.play().catch(()=>{if($('opening').open&&!illustrated)$('play').textContent='Assistir';});
}
$('begin').onclick=finishOpening;
function renderProfileMenu(editing=false){
  const picking=editing || !chosenLevel;
  $('profiles').hidden=!picking;
  $('playOptions').hidden=picking;
  $('cancelProfile').hidden=!chosenLevel;
  const selected=profileButtons.find(b=>Number(b.dataset.level)===chosenLevel);
  $('profileLabel').textContent=picking?'Escolha seu perfil para explorar com Luma.':'Perfil · '+selected.querySelector('strong').textContent;
  for(const button of profileButtons)button.setAttribute('aria-pressed',String(button===selected));
  const progress=state || checkpoint;
  $('resume').hidden=!progress;
  if(progress){
    const worldNumber=Math.floor((progress.floor-1)/stagesPerWorld);
    const phase=(progress.floor-1)%stagesPerWorld+1;
    $('resume').textContent='Continuar · '+worlds[worldNumber].name+' · Fase '+phase;
  }
  $('newAdventure').textContent=progress?'Nova aventura':'Jogar';
}
function menu(){
  renderProfileMenu();
  show($('start'));
}
profileButtons.forEach(button=>button.onclick=()=>{
  const first=!chosenLevel;
  const level=Number(button.dataset.level);
  rememberProfile(level);
  applyProfile(level);
  if(first && !checkpoint){beginAdventure();return;}
  renderProfileMenu();
  (checkpoint?$('resume'):$('newAdventure')).focus();
});
$('changeProfile').onclick=()=>{
  renderProfileMenu(true);
  profileButtons.find(b=>Number(b.dataset.level)===chosenLevel)?.focus();
};
$('cancelProfile').onclick=()=>{renderProfileMenu();$('changeProfile').focus();};
$('newAdventure').onclick=()=>{
  if(checkpoint && !window.confirm('Começar na primeira fase e substituir a aventura atual?'))return;
  beginAdventure();
};
$('menu').onclick=menu;
$('resume').onclick=()=>{close($('start'));if(!state&&checkpoint)resumeStage();};
document.querySelectorAll('dialog').forEach(d=>d.oncancel=e=>{e.preventDefault();if(d===$('chest'))close(d);if(d===$('start')){if(chosenLevel && !$('profiles').hidden)$('cancelProfile').click();else if(state)close(d);}if(d===$('combat'))disengage();});
showLooks();
new ResizeObserver(draw).observe(canvas);
menu();

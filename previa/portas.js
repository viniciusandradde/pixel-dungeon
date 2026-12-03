// As portas e o chaveiro pertencem ao andar, inclusive em visitas posteriores.
function doorAt(x,y) {
  return state.doors?.find(door=>door.x===x && door.y===y);
}
function blocksSight(x,y) {
  if (!state.grid[y]?.[x]) return true;
  const door=doorAt(x,y);
  return !!door && !door.open;
}
function furnishDoors() {
  if (Array.isArray(state.doors)) return;
  state.doors=[];
  state.keys=0;
  const occupied=new Set([state.hero,...state.entities].map(p=>id(p.x,p.y)));
  const gates=[], halls=[], caches=[];
  for (let y=1;y<rows-1;y++) for (let x=1;x<cols-1;x++) {
    if (occupied.has(id(x,y))) continue;
    // O nicho aproveita uma pedra na borda. A única face acessível fica na porta.
    if (x===cols-2 && state.grid[y][x-1]) gates.push({x,y,dx:1,dy:0});
    if (y===rows-2 && state.grid[y-1][x]) gates.push({x,y,dx:0,dy:1});
    if (!state.grid[y][x]) continue;
    const horizontal=state.grid[y][x-1] && state.grid[y][x+1];
    const vertical=state.grid[y-1][x] && state.grid[y+1][x];
    if ((horizontal && !state.grid[y-1][x] && !state.grid[y+1][x]) ||
        (vertical && !state.grid[y][x-1] && !state.grid[y][x+1])) halls.push({x,y});
    if (distance({x,y},state.hero)>2) caches.push({x,y});
  }
  // A geração de salas deixa várias paredes livres nas bordas leste e sul.
  // Em mapas antigos muito ocupados, use uma parede livre da borda oeste/norte.
  if (!gates.length) {
    for(let x=5;x<cols-1;x++)if(state.grid[2][x] && !occupied.has(id(x,1)))gates.push({x,y:1,dx:0,dy:-1});
    for(let y=5;y<rows-1;y++)if(state.grid[y][2] && !occupied.has(id(1,y)))gates.push({x:1,y,dx:-1,dy:0});
  }
  const gate=shuffle(gates)[0];
  if (gate) {
    const {x,y,dx,dy}=gate;
    // Uma única recompensa, sorteada ao gerar o nicho e preservada nas revisitas.
    const sorte=Math.random();
    const tipo=sorte<.08?'relic':sorte<.24?'gem':sorte<.32?'anel':sorte<.55?'potion':sorte<.75?'scroll':'comida';
    const treasure={x:x+dx,y:y+dy,type:tipo};
    if(tipo==='relic'||tipo==='gem')treasure.kind=Math.floor(Math.random()*gear.length);
    if(tipo==='anel')treasure.tipoAnel=sortearAnel();
    state.grid[y][x]=state.grid[treasure.y][treasure.x]=1;
    state.doors.push({x,y,locked:true,open:false});
    state.entities.push(treasure);
    const source=shuffle(guardians())[0];
    const cache=shuffle(caches.filter(p=>!same(p,gate) && !halls.some(h=>same(h,p))))[0];
    if (source && ((state.floor+state.depth)%2===0 || !cache)) source.hasKey=true;
    else if (cache) state.entities.push({...cache,type:'keyCache'});
    else state.keys=1;
  }
  // A primeira porta de madeira marca uma saída da sala de chegada.
  halls.sort((a,b)=>Math.hypot(a.x-2,a.y-2)-Math.hypot(b.x-2,b.y-2));
  for (const p of halls) {
    if (occupied.has(id(p.x,p.y)) || state.doors.some(d=>distance(d,p)<3)) continue;
    state.doors.push({...p,open:false,locked:false});
    if (state.doors.length>=4) break;
  }
}
function grantFloorKey(point) {
  state.keys++;
  burst('key-unlock',point);
  effect('coin');
  hud();
  status('Chave de ferro guardada. Ela abre a porta com cadeado deste andar.');
}
function closeBehind(point) {
  const door=doorAt(point.x,point.y);
  if (door?.open && !door.unlocked && !same(point,state.hero) && !guardians().some(g=>same(g,point))) {
    door.open=false;
    return true;
  }
  return false;
}
function openLockedDoor(door) {
  stopRoute();
  if (!state.keys) {
    const guarded=guardians().some(foe=>foe.hasKey);
    status(guarded?'O cadeado precisa de uma chave. Um guardião deste andar a carrega.':
      'O cadeado precisa de uma chave. Procure uma laje rachada que brilha no chão.');
    return;
  }
  const watchingBefore=watchingHero();
  state.keys--;
  Object.assign(door,{locked:false,unlocked:true,open:true});
  advanceCooldowns(watchingBefore);revealNearby();
  burst('key-unlock',door);tone([350,520]);
  status('Porta destrancada. Toque no piso para entrar.');
  const tracks=new Map();enemyTurn(false,tracks);hud();animateStep(state.hero,tracks);saveProgress();
}
function paintDoor(door,x,y) {
  ctx.save();ctx.translate(x,y);ctx.scale(tile/20,tile/20);
  const rect=(color,left,top,w,h)=>{ctx.fillStyle=color;ctx.fillRect(left,top,w,h);};
  rect('#171c20',1,2,18,17);rect('#4f5350',1,1,18,3);rect('#949082',2,1,16,1);
  rect('#707168',1,4,2,14);rect('#5c5c53',17,4,2,14);
  if (door.open) {
    rect('#534335',3,4,3,14);rect('#946d46',3,4,1,14);
    rect('#39403e',6,16,11,2);rect('#787664',3,18,15,1);
  } else {
    rect('#392b28',3,4,14,14);
    for (let i=0;i<3;i++){rect('#855935',4+i*4,4,3,13);rect('#a2784e',4+i*4,4,1,12);}
    for (const by of [6,14]) {rect('#40484b',3,by,14,2);rect('#b4b3a2',4,by,1,1);rect('#b4b3a2',15,by,1,1);}
    rect('#e4c183',14,10,1,2);
    if(door.locked){
      rect('#ddbd70',8,8,4,4);rect('#382f29',9,9,2,3);
      rect('#efc058',7,11,6,4);rect('#5e472b',10,12,1,2);
    }
  }
  ctx.restore();
}
function paintKeyCache(x,y) {
  ctx.save();ctx.translate(x,y);ctx.scale(tile/20,tile/20);
  ctx.fillStyle='#353e3d';ctx.fillRect(3,12,14,3);
  ctx.fillStyle='#929483';ctx.fillRect(4,11,6,1);ctx.fillRect(11,12,5,1);
  ctx.fillStyle='#151d20';ctx.fillRect(9,11,1,2);ctx.fillRect(8,13,2,1);
  ctx.fillStyle='#ffe09a';ctx.fillRect(12,8,3,1);ctx.fillRect(13,7,1,3);
  ctx.restore();
}

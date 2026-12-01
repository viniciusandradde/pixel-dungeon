// Local transparent sprite sheets, 80 px per frame, eight columns, 30 fps.
const fxLengths = {
  "magic-circle-cast": 120,
  "arcane-missiles": 60,
  "blink-teleport": 54,
  "time-stop": 96,
  "black-hole": 90,
  "barrel-explosion": 96,
  "fire-breath": 84,
  "brazier-loop": 60,
  "firework-burst": 96,
  "meteor-impact": 90,
  "frost-nova": 96,
  "lightning-strike": 42,
  "poison-cloud": 90,
  "waterfall-loop": 60,
  "tornado": 72,
  "sword-slash-combo": 51,
  "ground-slam-shockwave": 78,
  "shield-parry": 39,
  "treasure-chest-open": 90,
  "holy-smite": 84,
  "burning-status": 72,
  "poison-status": 90,
  "frozen-status": 96,
  "stun-stars": 54,
  "shield-buff-aura": 90,
  "ice-lance": 84,
  "energy-bullet-impact": 45,
  "arrow-hit": 48,
  "homing-missile": 117,
  "plasma-orb": 60,
  "summon-circle": 108,
  "dissolve-burn": 96,
  "soul-release": 90,
  "spirit-lantern-loop": 180,
  "crystal-ball-vision": 96,
  "key-unlock": 96,
  "combo-counter": 72,
  "quest-complete-banner": 102,
  "checkpoint-flag": 96,
  "mana-potion-drink": 90,
  "blizzard-vortex": 102,
  "fireflies-night-loop": 120,
  "autumn-leaves-loop": 120,
  "healing-spring": 90,
  "aurora-sky-loop": 180,
  "emp-blast": 96,
  "force-field-dome": 90,
  "jetpack-thrust": 60,
  "hologram-projection": 120,
  "laser-grid-trap": 120
};
const biomeEffects = [
  ['fireflies-night-loop','poison-status','poison-cloud'],
  ['waterfall-loop','arrow-hit','ground-slam-shockwave'],
  ['autumn-leaves-loop','homing-missile','meteor-impact'],
  ['blizzard-vortex','ice-lance','frost-nova'],
  ['spirit-lantern-loop','arcane-missiles','black-hole'],
  ['brazier-loop','fire-breath','barrel-explosion'],
  ['aurora-sky-loop','jetpack-thrust','tornado'],
  ['hologram-projection','laser-grid-trap','emp-blast'],
  ['healing-spring','plasma-orb','force-field-dome'],
  ['aurora-sky-loop','holy-smite','time-stop'],
  ['spirit-lantern-loop','arcane-missiles','dissolve-burn']
];
const weaponEffects=['sword-slash-combo','lightning-strike','ice-lance','ground-slam-shockwave'];
const conditionEffects=['burning-status','stun-stars','frozen-status','shield-buff-aura'];
const supremeEffects=['meteor-impact','emp-blast','blizzard-vortex','force-field-dome'];
const atlasRoot=new URL(location.pathname.split('/').includes('previa')?'../assets/vfx/':'assets/vfx/',document.baseURI);
const atlases=new Map();
let bursts=[];
function atlas(name){
  if(atlases.has(name)){
    const img=atlases.get(name);
    atlases.delete(name);atlases.set(name,img);
    return img;
  }
  const image=new Image();
  image.src=new URL(name+'.webp',atlasRoot).href;
  atlases.set(name,image);
  if(atlases.size>20)atlases.delete(atlases.keys().next().value);
  return image;
}
function spriteFrame(context,name,frame,cx,cy,size,opacity){
  const image=atlas(name);
  if(!image.naturalWidth)return;
  context.save();context.imageSmoothingEnabled=false;context.globalAlpha=opacity;
  context.drawImage(image,(frame%8)*80,Math.floor(frame/8)*80,80,80,Math.round(cx-size/2),Math.round(cy-size/2),size,size);
  context.restore();
}
function burst(name,at,scale=1.45,life=720,delay=0){
  if(reducedMotion.matches)return;
  const image=atlas(name);
  const pending={name,x:at.x,y:at.y,scale,life,start:performance.now()+delay};
  if(!image.complete){
    const scene=state.grid;
    image.addEventListener('load',()=>{
      if(state?.grid!==scene || reducedMotion.matches || !bursts.includes(pending))return;
      pending.start=Math.max(pending.start,performance.now());
      scheduleAmbient();
    },{once:true});
  }
  bursts.push(pending);
  if(bursts.length>12)bursts.shift();
  scheduleAmbient();
}
function drawBursts(now){
  bursts=bursts.filter(b=>now-b.start<b.life || (!atlas(b.name).complete && now-b.start<3500));
  for(const b of bursts){
    const elapsed=now-b.start;
    if(elapsed<0)continue;
    const frame=Math.min(fxLengths[b.name]-1,Math.floor(elapsed/b.life*fxLengths[b.name]));
    spriteFrame(ctx,b.name,frame,ox+(b.x+.5)*tile,oy+(b.y+.50)*tile,tile*b.scale,.88);
  }
}
function drawBiome(now){
  if(reducedMotion.matches || main.inert || fight)return;
  const name=biomeEffects[worldIndex()][0];
  const frame=Math.floor(now*.03)%fxLengths[name];
  let emitted=0;
  for(const key of state.visible){
    const x=key%cols,y=Math.floor(key/cols);
    if(state.grid[y][x] && (key+state.floor)%9===0){
      spriteFrame(ctx,name,frame,ox+(x+.5)*tile,oy+(y+.4)*tile,tile*1.5,.37);
      if(++emitted===2)break;
    }
  }
}

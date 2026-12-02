// Run against a locally served copy or pass GAME_URL. Requires Playwright and Chromium.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function verify(page) {
  await page.goto(process.env.GAME_URL || 'http://localhost:8741/');
  await page.locator('#start[open]').waitFor();
  await page.evaluate(() => {
    close($('start'));
    audio = false;
  });
  const counts = await page.evaluate(() => {
    function check(condition, message) { if (!condition) throw Error(message); }
    let rooms = 0, encounters = 0;
    startStage({floor:1, level:1, difficulty:0, bag:[1,1,1,1], gems:[0,0,0,0], potions:1, scrolls:1});
    for (let floor = 1; floor <= lastStage; floor++) {
      for (const depth of [-1,0,1]) {
        Object.assign(state,{floor,depth,difficulty:2});
        newFloor();
        const cells = state.entities.map(e => id(e.x,e.y));
        check(new Set(cells).size === cells.length, 'Objetos sobrepostos em '+floor+'/'+depth);
        const gate = state.doors.find(d=>d.locked);
        check(gate && state.doors.some(d=>!d.locked), 'Falta uma porta em '+floor+'/'+depth);
        const source = state.entities.find(e=>e.hasKey || e.type==='keyCache');
        check(source && pathTo(source), 'Chave inacessível em '+floor+'/'+depth);
        const vault = state.entities.find(e=>e.x===0 || e.y===0 || e.x===cols-1 || e.y===rows-1);
        check(vault && !pathTo(vault), 'É possível contornar o cadeado em '+floor+'/'+depth);
        state.keys=1;
        for (const ent of state.entities) {
          check(state.grid[ent.y][ent.x] && pathTo(ent), 'Entidade inacessível em '+floor+'/'+depth);
        }
        rooms++;
      }
    }
    for (let w = 0; w < worlds.length; w++) {
      for (const phase of [1,11,22]) {
        for (const level of [1,2,3]) {
          for (const difficulty of [0,1,2]) {
            startStage({floor:w*22+phase,level,difficulty,bag:[1,1,1,1],gems:[0,0,0,0],potions:1,scrolls:1});
            const boss=isBoss(), foe=boss?state.entities[0]:guardians()[0];
            guardians().filter(e=>e!==foe).forEach(e=>e.done=true);
            state.hero={x:3,y:3};
            Object.assign(foe,{alerted:true,x:4,y:3,hp:4,round:2,burn:1});
            state.seals=[-1,1];revealNearby();encounter(foe);
            const hp=state.health;
            retreatTo({x:3,y:4});
            check(!fight && same(state.hero,{x:3,y:4}), 'Recuo bloqueado '+[w,phase,level,difficulty]);
            check(foe.hp===4 && !foe.done && foe.round===3, 'Estado do oponente perdido');
            check(state.health<=hp && state.health>0 && state.retreating,'Turno de fuga incorreto');
            encounter(foe);
            check(fight.hp===4 && fight.turn===3 && fight.burn===1,'Retomada de combate incorreta');
            leave();encounters++;
          }
        }
      }
    }
    return {rooms,encounters};
  });
  assert.deepEqual(counts,{rooms:726,encounters:297});
  // A real touch crosses the canvas event handler before an early reader answers.
  await page.evaluate(() => {
    startStage({floor:1,level:1,difficulty:1,bag:[1,0,0,0],gems:[0,0,0,0],potions:1,scrolls:1});
    state.hero={x:3,y:4};
    const foe=guardians()[0];
    Object.assign(foe,{alerted:true,x:4,y:4,hp:3});
    guardians().filter(e=>e!==foe).forEach(e=>e.done=true);
    revealNearby();encounter(foe);draw();
  });
  async function tapTile(x,y) {
    const pos=await page.evaluate(([x,y])=>{
      const r=canvas.getBoundingClientRect();
      return [r.x+ox+(x+.5)*tile,r.y+oy+(y+.5)*tile];
    },[x,y]);
    await page.touchscreen.tap(...pos);
  }
  await tapTile(2,4);
  assert.deepEqual(await page.evaluate(()=>[state.hero.x,state.hero.y,!!fight,state.health,guardians()[0].hp]),[2,4,false,16,3]);
  await page.reload();
  await page.locator('#resume').tap();
  assert.equal(await page.evaluate(()=>state.retreating),true);
  await page.evaluate(()=>encounter(guardians()[0]));
  await page.locator('#escape').tap();
  assert.equal(await page.evaluate(()=>!!fight),false);
  await page.evaluate(() => {
    if (fight) leave();
    startStage({floor:1, level:2, difficulty:2, bag:[2,1,1,1], gems:[0,0,0,0], potions:0, scrolls:1});
    const [foe,other,...rest]=guardians();rest.forEach(e=>e.done=true);
    Object.assign(foe,{alerted:true,x:3,y:3,hp:4,round:1});
    Object.assign(other,{alerted:true,x:5,y:3,hp:5,round:1});
    state.hero={x:4,y:3};revealNearby();encounter(foe);
    const before=JSON.stringify(state.hero);
    retreatTo({x:0,y:0});
    if(!fight || JSON.stringify(state.hero)!==before)throw Error('Uma parede permitiu fuga');
    retreatTo(other);
    if(!fight)throw Error('Passo para cima de outro inimigo');
    fight.locked=true;
    disengage();retreatTo({x:4,y:4});
    if(!fight || JSON.stringify(state.hero)!==before)throw Error('Ataque interrompido no meio do turno');
    fight.locked=false;
    const cooldown=state.cooldowns[0]=2;
    const hp=state.health;
    retreatTo({x:4,y:4});
    if(fight || state.health!==hp-8 || state.cooldowns[0]!==cooldown-1)throw Error('Resolução incorreta de dois oponentes');
    state.health=1;other.done=true;state.hero={x:4,y:3};revealNearby();encounter(foe);
    retreatTo({x:4,y:4});
    if(fight || state.retreating || state.health!==16 || !same(state.hero,{x:2,y:2}))throw Error('Derrota durante retirada');
  });
  // Pan during reading, then retreat by touch and return by the same stairs.
  await page.evaluate(()=>{
    startStage({floor:1,level:1,difficulty:0,bag:[1,0,0,0],gems:[0,0,0,0],potions:1,scrolls:1});
    const foe=guardians()[0];Object.assign(foe,{alerted:true,x:4,y:4,hp:3});
    state.hero={x:3,y:4};revealNearby();encounter(foe);draw();
  });
  const rect=await page.locator('#map').boundingBox();
  const cx=rect.x+rect.width/2, cy=rect.y+rect.height/2;
  const input=await page.context().newCDPSession(page);
  for(const [type,points] of [['touchStart',[{x:cx,y:cy}]],['touchMove',[{x:cx-46,y:cy}]],['touchEnd',[]]]){
    await input.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  }
  assert.deepEqual(await page.evaluate(()=>[state.hero.x,state.hero.y,!!fight,!!cameraCenter]),[3,4,true,true]);
  await page.locator('#centerHero').tap();
  await tapTile(2,4);
  assert.deepEqual(await page.evaluate(()=>[state.hero.x,state.hero.y,!!fight]),[2,4,false]);
  await tapTile(1,3);
  await page.waitForFunction(()=>state.depth===-1 && !travelling);
  await tapTile(1,2);
  await page.waitForFunction(()=>state.depth===0 && !travelling);
  assert.deepEqual(await page.evaluate(()=>[guardians()[0].hp,!!state.retreating]),[3,false]);
  return counts;
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox']});
  try {
    const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    console.log(await verify(page));
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});

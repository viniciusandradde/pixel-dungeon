// GAME_URL pode apontar para a campanha local, a prévia ou o GitHub Pages.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
      window.placeNear=point=>{
        const next=directions.slice(0,4).map(([dx,dy])=>({x:point.x+dx,y:point.y+dy}))
          .find(p=>p.x>0 && p.x<cols-1 && p.y>0 && p.y<rows-1 && state.grid[p.y][p.x] && !doorAt(p.x,p.y) && !state.entities.some(e=>!e.done&&same(e,p)));
        state.hero=next||pathTo(point).at(-2);cameraCenter=null;revealNearby();draw();
      };
      window.gate=()=>state.doors.find(d=>d.locked||d.unlocked);
      window.snapshot=()=>[state.hero.x,state.hero.y,state.health,state.keys,provisoes().saciedade,state.seen.size];
    });
    await page.goto(process.env.GAME_URL||'http://localhost:8741/');
    await page.locator('#start[open]').waitFor();
    await page.evaluate(()=>{
      close($('start'));audio=false;
      startStage({floor:1,level:2,difficulty:1,bag:[2,0,0,0],gems:[0,0,0,0],potions:1,scrolls:1});
      guardians().forEach(foe=>foe.done=true);
      placeNear(gate());
    });
    async function tap(point) {
      const xy=await page.evaluate(({x,y})=>{
        const r=canvas.getBoundingClientRect();return [r.left+ox+(x+.5)*tile,r.top+oy+(y+.5)*tile];
      },point);
      await page.touchscreen.tap(...xy);
    }
    const gate=await page.evaluate(()=>gate());
    const vaultSight=await page.evaluate(()=>{
      const vault=state.entities.find(e=>e.x===0 || e.y===0 || e.x===cols-1 || e.y===rows-1);
      const d=gate();state.hero={x:2*d.x-vault.x,y:2*d.y-vault.y};
      revealNearby();draw();return {visible:clearLine(vault.x,vault.y),vault};
    });
    assert.equal(vaultSight.visible,false);
    const before=await page.evaluate(()=>snapshot());
    await tap(gate);
    assert.deepEqual(await page.evaluate(()=>snapshot()),before);
    assert.match(await page.locator('#status').innerText(),/chave/);
    const cache=await page.evaluate(()=>{
      const c=state.entities.find(e=>e.type==='keyCache');placeNear(c);return c;
    });
    await tap(cache);
    assert.deepEqual(await page.evaluate(()=>[state.keys,state.entities.find(e=>e.type==='keyCache').done]),[1,true]);
    await page.locator('#bag').tap();assert.match(await page.locator('#lootList').innerText(),/Chave de ferro/);
    await page.locator('#closeBag').tap();
    await page.evaluate(()=>{const p=state.entities.find(e=>e.type==='landing'&&e.delta===-1);placeNear(p);});
    await tap(await page.evaluate(()=>state.entities.find(e=>e.type==='landing'&&e.delta===-1)));
    await page.waitForFunction(()=>state.depth===-1&&!travelling);
    assert.equal(await page.evaluate(()=>state.keys),0);
    await tap(await page.evaluate(()=>state.hero));
    await page.waitForFunction(()=>state.depth===0&&!travelling);
    assert.equal(await page.evaluate(()=>state.keys),1);
    await page.evaluate(()=>placeNear(gate()));
    const position=await page.evaluate(()=>snapshot().slice(0,2));
    await tap(gate);
    assert.deepEqual(await page.evaluate(()=>[state.keys,gate().open,gate().locked,...snapshot().slice(0,2)]),[0,true,false,...position]);
    await tap(gate);assert.deepEqual(await page.evaluate(()=>snapshot().slice(0,2)),[gate.x,gate.y]);
    await page.reload();await page.locator('#resume').tap();
    assert.deepEqual(await page.evaluate(()=>[state.keys,state.doors.filter(d=>d.unlocked && d.open).length]),[0,1]);
    const normal=await page.evaluate(()=>{const d=state.doors.find(d=>!d.unlocked);placeNear(d);return d;});
    const previous=await page.evaluate(()=>state.hero);
    await tap(normal);
    assert.deepEqual(await page.evaluate(p=>[state.hero.x,state.hero.y,doorAt(p.x,p.y).open],normal),[normal.x,normal.y,true]);
    await tap(previous);assert.equal(await page.evaluate(p=>doorAt(p.x,p.y).open,normal),false);
    // Um golpe real termina o encontro e entrega a chave exatamente uma vez.
    await page.evaluate(()=>{
      startStage({floor:2,level:2,difficulty:1,bag:[2,0,0,0],gems:[0,0,0,0],potions:1,scrolls:1});
      const carrier=guardians().find(f=>f.hasKey);Object.assign(carrier,{x:4,y:3,hp:1});
      state.hero={x:3,y:3};revealNearby();encounter(carrier);
    });
    await page.locator('#attacks button').first().tap();
    await page.waitForFunction(()=>!fight && state.keys===1);
    await page.reload();await page.locator('#resume').tap();
    assert.equal(await page.evaluate(()=>state.entities.some(e=>e.hasKey)),false);
    const rect=await page.locator('#map').boundingBox(),x=rect.x+rect.width*.7,y=rect.y+rect.height*.5;
    const input=await page.context().newCDPSession(page);
    const snap=await page.evaluate(()=>[snapshot(),ox]);
    for(const [type,touchPoints] of [['touchStart',[{x,y}]],['touchMove',[{x:x-75,y}]],['touchMove',[{x:x-125,y}]],['touchEnd',[]]]){
      await input.send('Input.dispatchTouchEvent',{type,touchPoints});
    }
    assert.deepEqual(await page.evaluate(()=>snapshot()),snap[0]);
    assert.ok(await page.evaluate(previous=>ox<previous-90,snap[1]));
    await page.locator('#centerHero').tap();
    assert.equal(await page.evaluate(()=>ox),snap[1]);
    // Retomar um salvamento anterior às portas mantém a fase, a mochila e as descobertas.
    const legacy=await page.evaluate(()=>{
      const saved=JSON.parse(localStorage.getItem(saveKey)), scene=saved.scene;
      delete scene.doors;delete scene.keys;
      scene.entities=scene.entities.filter(e=>e.type!=='keyCache' && e.x>0 && e.x<cols-1 && e.y>0 && e.y<rows-1);
      scene.grid[0].fill(0);scene.grid[rows-1].fill(0);
      for(const row of scene.grid){row[0]=0;row[cols-1]=0;}
      for(const ent of scene.entities)delete ent.hasKey;
      localStorage.setItem(saveKey,JSON.stringify(saved));return [saved.floor,scene.bag,scene.hero];
    });
    await page.reload();await page.locator('#resume').tap();
    assert.deepEqual(await page.evaluate(()=>[state.floor,state.bag,state.hero]),legacy);
    assert.equal(await page.evaluate(()=>state.doors.some(d=>d.locked) && state.entities.some(e=>e.hasKey || e.type==='keyCache')),true);
    assert.deepEqual(errors,[]);
    console.log('Porta comum, cadeado, esconderijo, batalha, baú, escadas, retomada e câmera por toque passaram.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

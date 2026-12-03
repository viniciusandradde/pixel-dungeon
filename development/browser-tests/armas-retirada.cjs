const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const p=await b.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.goto(process.env.GAME_URL || 'http://localhost:8741/');
    await p.locator('#start[open]').waitFor();await p.evaluate(()=>{close($('start'));audio=false;});
    for(let lv=1;lv<=10;lv++)for(let k=0;k<4;k++){
      await p.evaluate(([lv,k])=>{
        const floor=1+22*((lv+k)%worlds.length);
        startStage({floor,level:1,difficulty:(lv+k)%3,bag:Array(4).fill(lv),gems:[0,0,0,0],potions:1,scrolls:1});
        const [foe,...others]=guardians();others.forEach(e=>e.done=true);
        state.hero={x:3,y:3};Object.assign(foe,{x:4,y:3,hp:40,maxHP:40});
        revealNearby();encounter(foe);
      },[lv,k]);
      const right=await p.evaluate(()=>fight.answer);
      await p.locator('#letters button').getByText(right,{exact:true}).tap();
      await p.locator('#attacks .item').nth(k).tap();
      await p.waitForFunction(()=>fight && !fight.locked && fight.turn===2);
      const hp=await p.evaluate(()=>[$('foeHP').value,active.hp]);
      const damage=[5,3,4,2][k]+(lv-1)*[2,1,2,1][k];
      assert.deepEqual(hp,[40-damage,40-damage]);
      await p.locator('#escape').tap();
      await p.evaluate(()=>{step({x:3,y:4});encounter(guardians()[0]);});
      assert.deepEqual(await p.evaluate(()=>[fight.hp,$('foeHP').value]),hp);
      await p.locator('#escape').tap();
      if(k===3)console.log('Equipamentos no nível',lv,'validados.');
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

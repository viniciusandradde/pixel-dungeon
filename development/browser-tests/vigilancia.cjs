// A sala controlada usa os comandos de toque, a visão e os turnos da campanha.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];p.on('pageerror',err=>errors.push(err.message));
    await p.goto(process.env.GAME_URL||'http://localhost:8741/');
    await p.locator('#start[open]').waitFor();
    await p.evaluate(()=>{close($('start'));audio=false;});
    async function room(floor=1,level=1){
      await p.evaluate(([floor,level])=>{
        if(fight)leave();
        startStage({floor,level,difficulty:0,bag:[1,1,1,1],gems:[0,0,0,0],scrolls:0,potions:0});
        const foe=isBoss()?state.entities[0]:guardians()[0];
        Object.assign(foe,{x:4,y:3,look:1,alerted:false,maxHP:20,hp:20,round:1});
        state.grid=Array.from({length:rows},(_,y)=>Array.from({length:cols},(_,x)=>Number(y>0&&x>0&&y<rows-1&&x<cols-1)));
        state.entities=isBoss()?[foe]:[state.entities[0],foe];state.doors=[];
        state.hero={x:4,y:4};cameraCenter=null;revealNearby();hud();draw();saveProgress();
      },[floor,level]);
    }
    async function tap(x,y){
      const pos=await p.evaluate(([x,y])=>{
        const r=canvas.getBoundingClientRect();return [r.x+ox+(x+.5)*tile,r.y+oy+(y+.5)*tile];
      },[x,y]);
      await p.touchscreen.tap(...pos);
    }
    const snapshot=()=>p.evaluate(()=>[sentries()[0].alerted,state.health,!!fight,sentries()[0].x,sentries()[0].y]);
    const markers=()=>p.evaluate(()=>{
      const original=ctx.fillText,seen=[];
      ctx.fillText=function(text,...args){
        if(text==='?' || text==='!')seen.push(text);
        return original.call(this,text,...args);
      };
      try{draw();return seen;}finally{ctx.fillText=original;}
    });
    const wait=()=>p.locator('#waitTurn').tap();
    await room();
    await wait();await wait();
    assert.deepEqual(await snapshot(),[false,16,false,4,3]);
    await tap(3,3);
    assert.deepEqual(await snapshot(),[false,16,false,4,3]);
    assert.deepEqual(await markers(),['?']);
    await p.locator('#inspect').tap();await tap(4,3);assert.match(await p.locator('#status').innerText(),/\? Passivo.*oeste/);
    await p.waitForTimeout(900);await p.locator('#zoom').tap();
    await tap(4,4);await wait();
    assert.deepEqual(await snapshot(),[false,16,false,4,3]);
    await tap(3,3);
    await p.reload();await p.locator('#resume').tap();
    assert.deepEqual(await snapshot(),[false,16,false,4,3]);
    await wait();
    assert.deepEqual(await snapshot(),[true,14,true,4,3]);
    assert.match(await p.evaluate(()=>examine(4,3)),/! Modo abusivo/);
    assert.deepEqual(await markers(),['!']);
    await p.waitForTimeout(900);
    assert.deepEqual(await snapshot(),[true,14,true,4,3]);
    await p.reload();await p.locator('#resume').tap();
    assert.deepEqual(await snapshot(),[true,14,true,4,3]);
    // Cada orientação distingue a frente das costas e respeita parede, porta e canto.
    await room();
    await p.evaluate(()=>{
      const foe=guardians()[0];foe.x=8;foe.y=6;
      for(let look=0;look<4;look++){
        foe.look=look;const [dx,dy]=directions[look],wall={x:foe.x+dx,y:foe.y+dy};
        state.hero={x:foe.x-dx,y:foe.y-dy};if(watchingHero().length)throw Error('Detectou pelas costas');
        state.hero={x:foe.x+2*dx,y:foe.y+2*dy};if(!watchingHero().includes(foe))throw Error('Frente invisível');
        state.grid[wall.y][wall.x]=0;if(watchingHero().length)throw Error('Enxergou pela parede');
        state.grid[wall.y][wall.x]=1;state.doors=[{...wall,open:false}];if(watchingHero().length)throw Error('Enxergou pela porta');
        state.doors=[];state.hero={x:foe.x+dx+dy,y:foe.y+dy-dx};state.grid[wall.y][wall.x]=0;
        if(watchingHero().length)throw Error('Enxergou pelo canto');state.grid[wall.y][wall.x]=1;
      }
    });
    // Mirar e responder errado não são ataques. O golpe acertado denuncia o herói.
    await room();
    await tap(4,3);
    const answer=await p.evaluate(()=>fight.answer),letters=p.locator('#letters button');
    await letters.filter({hasNotText:answer}).first().tap();
    assert.deepEqual(await snapshot(),[false,16,true,4,3]);
    await p.getByRole('button',{name:answer,exact:true}).tap();await p.locator('#attacks button').first().tap();
    await p.waitForFunction(()=>fight && !fight.locked);
    assert.deepEqual(await snapshot(),[true,14,true,4,3]);
    for(const floor of [11,22,242]){
      await room(floor,2);
      await tap(3,3);assert.deepEqual(await snapshot(),[false,16,false,4,3]);
      await wait();assert.equal((await snapshot())[0],true);
      assert.equal(await p.evaluate(()=>fight.boss),true);
    }
    await room();
    await p.evaluate(()=>{
      const f=guardians()[0];f.look=3;state.hero={x:7,y:3};
      const other={...f,look:1,y:4};state.entities.push(other);revealNearby();hud();
    });
    await wait();
    assert.deepEqual(await p.evaluate(()=>guardians().map(f=>[f.alerted,f.x])),[[true,5],[false,4]]);
    assert.deepEqual(errors,[]);
    console.log('Vigilância por turno, quatro orientações, obstáculos, fuga antes do alerta, leitura, ataque, perseguição, chefes e retomada passaram.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

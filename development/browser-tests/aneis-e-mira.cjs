const {chromium}=require('playwright');
const assert=require('node:assert/strict');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.GAME_URL||'http://localhost:8741/');
    await page.locator('#start[open]').waitFor();
    await page.evaluate(()=>{
      close($('start'));audio=false;
      startStage({floor:2,level:1,difficulty:0,bag:[1,3,1,1],gems:[0,0,0,0],potions:0,scrolls:0});
      guardians().forEach(e=>e.done=true);
      const ring=state.entities.find(e=>e.type==='anel');
      for(const tipo of Object.keys(tiposDeAnel)){
        const ent={...ring,tipoAnel:tipo,x:3,y:3,done:false};
        state.entities.unshift(ent);state.hero={x:2,y:3};revealNearby();
        if(!examine(3,3).startsWith('Anel desconhecido'))throw Error('Identidade exposta no piso');
        step({x:3,y:3});state.entities.shift();
      }
      saveProgress();
    });
    async function bag(){await page.locator('#bag').tap();}
    async function resume(){await page.reload();await page.locator('#resume').tap();}
    await resume();await bag();
    const unknown=page.locator('#lootList .relic-card').filter({hasText:'Anel desconhecido'});
    assert.equal(await unknown.count(),4);
    assert.doesNotMatch(await unknown.allTextContents().then(x=>x.join(' ')),/força|guarda|fraqueza|fragilidade|dano/i);
    for(const [i,nome,atk,hit] of [[0,'força',1,3],[1,'guarda',0,2],[2,'fraqueza',-1,3],[3,'fragilidade',0,4]]){
      await unknown.first().getByRole('button',{name:'Equipar'}).tap();
      assert.match(await page.locator('#status').innerText(),new RegExp('identificou o anel de '+nome));
      assert.deepEqual(await page.evaluate(()=>[modificadorAtaque(),danoRecebido(3),danoRecebido(0)]),[atk,hit,0]);
      await resume();await bag();
      assert.equal(await unknown.count(),3-i);
      assert.match(await page.locator('#lootList').innerText(),new RegExp('Anel de '+nome+' · Em uso'));
    }
    await page.getByRole('button',{name:'Retirar',exact:true}).tap();
    assert.deepEqual(await page.evaluate(()=>[modificadorAtaque(),danoRecebido(3),provisoes().aneis.every(a=>a.identificado)]),[0,3,true]);
    await page.evaluate(()=>{
      state.provisoes={anel:1,forca:true,protecao:false,armadura:0,comida:0,saciedade:60};
      saveProgress();
    });
    await resume();
    assert.deepEqual(await page.evaluate(()=>[provisoes().aneis,modificadorAtaque()]),[[{tipo:'forca',identificado:true}],1]);
    const input=await page.context().newCDPSession(page);
    async function touch(type,x,y){
      await input.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y}]});
    }
    async function arena(level){
      await page.evaluate(level=>{
        audio=false;
        startStage({floor:1,level,difficulty:0,bag:[1,3,1,1],gems:[0,0,0,0],potions:0,scrolls:0});
        const [foe,...others]=guardians();others.forEach(f=>f.done=true);
        state.hero={x:3,y:3};Object.assign(foe,{x:4,y:3,maxHP:20,hp:20});
        revealNearby();hud();draw();
      },level);
    }
    async function hold(k,mode){
      const b=page.locator('#belt button[data-arma="'+k+'"]');
      const {x,y,width,height}=await b.boundingBox();
      const cx=x+width/2,cy=y+height/2;
      await touch('touchStart',cx,cy);
      if(mode==='cancel'){await touch('touchCancel');return;}
      if(mode==='move')await touch('touchMove',cx+20,cy);
      if(mode!=='tap'){
        await page.waitForTimeout(3550);
        assert.equal(await b.evaluate(el=>el.classList.contains('arma-azul')),false);
        await page.waitForTimeout(600);
        assert.equal(await b.evaluate(el=>el.classList.contains('arma-azul')),mode!=='move');
      }
      await touch('touchEnd');
    }
    async function tapFoe(){
      const [x,y]=await page.evaluate(()=>{
        const f=guardians()[0],r=canvas.getBoundingClientRect();return [r.left+ox+(f.x+.5)*tile,r.top+oy+(f.y+.5)*tile];
      });
      await page.touchscreen.tap(x,y);
    }
    await arena(2);
    await hold(2,'cancel');await hold(2,'move');await hold(0,'tap');
    assert.equal(await page.locator('#belt .arma-azul').count(),0);
    await hold(1,'full');await tapFoe();
    assert.deepEqual(await page.evaluate(()=>[active.hp,state.equipped,state.cooldowns[1]>0]),[15,1,true]);
    await page.waitForFunction(()=>fight && !fight.locked);
    await tapFoe();assert.equal(await page.evaluate(()=>active.hp),15);
    await hold(2,'full');await tapFoe();
    assert.deepEqual(await page.evaluate(()=>[active.hp,state.equipped]),[12,2]);
    await page.waitForFunction(()=>fight && !fight.locked);await page.locator('#escape').tap();
    await arena(1);await hold(1,'full');await tapFoe();
    assert.deepEqual(await page.evaluate(()=>[active.hp,fight.ready,fight.armaPendente]),[20,false,1]);
    await resume();
    const correct=await page.evaluate(()=>fight.answer);
    const letters=page.locator('#letters button');
    await letters.filter({hasNotText:correct}).first().tap();
    assert.equal(await page.evaluate(()=>active.hp),20);
    await page.getByRole('button',{name:correct,exact:true}).tap();
    assert.deepEqual(await page.evaluate(()=>[active.hp,state.cooldowns[1]>0]),[15,true]);
    assert.deepEqual(errors,[]);
    console.log('Quatro anéis, identificação individual, troca, retirada, migração, mira de quatro segundos, cancelamento, recarga e letra por toque passaram.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

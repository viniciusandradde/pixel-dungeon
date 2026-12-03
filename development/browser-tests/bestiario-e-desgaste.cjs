const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.GAME_URL||'http://localhost:8741/');
    await page.locator('#start[open]').waitFor();
    await page.waitForFunction(()=>atlasFauna.naturalWidth>0);
    const inventory=await page.evaluate(()=>{
      close($('start'));audio=false;
      startStage({floor:1,level:2,difficulty:0,bag:[0,0,0,0],gems:[0,0,0,0],potions:1,scrolls:1});
      const primeira=guardians().map(e=>e.especie);
      const inicial=state.entities.filter(e=>e.type==='relic' && e.x===2 && e.y===3).length;
      const vistos=new Set(), drops={relic:0,gem:0,anel:0};
      const random=Math.random;
      let seed=3819;
      Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
      let nichos=0;
      for(let floor=1;floor<=lastStage;floor++){
        for(const depth of [-1,0,1]){
          Object.assign(state,{floor,depth});
          newFloor();
          const grupo=guardians().map(e=>e.especie);
          if(new Set(grupo).size!==grupo.length)throw Error('Espécie repetida no encontro');
          grupo.forEach(id=>vistos.add(id));
          for(const e of state.entities){
            if(!Object.hasOwn(drops,e.type))continue;
            if(floor===1 && depth===0 && e.x===2 && e.y===3)continue;
            if(!state.doors.some(d=>d.locked && Math.abs(d.x-e.x)+Math.abs(d.y-e.y)===1))
              throw Error('Tesouro raro fora do nicho');
            drops[e.type]++;
          }
          nichos+=state.doors.filter(d=>d.locked).length;
        }
      }
      Math.random=random;
      return {primeira,inicial,especies:[...vistos].sort(),drops,nichos};
    });
    assert.deepEqual(inventory.primeira,['Rat','Snake','Gnoll']);
    assert.equal(inventory.inicial,1);
    assert.equal(inventory.especies.length,104);
    assert.equal(inventory.nichos,726);
    for(const [tipo,total] of Object.entries(inventory.drops))assert.ok(total>0 && total<inventory.nichos*.25,tipo);
    await page.evaluate(()=>{
      startStage({floor:1,level:2,difficulty:0,bag:[1,1,1,1],gems:[0,0,0,0],potions:1,scrolls:1});
      const [alvo,...outros]=guardians();outros.forEach(e=>e.done=true);
      state.hero={x:3,y:3};Object.assign(alvo,{x:4,y:3,maxHP:40,hp:40});
      state.usos=[1,20,18,25];state.armaAzul=0;state.equipped=0;oficina().estoque.ferro=2;
      revealNearby();encounter(alvo);saveProgress();
    });
    // Um alvo fora de alcance e uma arma em recarga não consomem usos.
    assert.deepEqual(await page.evaluate(()=>{
      active.x=6;attack(0);active.x=4;state.cooldowns[0]=2;attack(0);state.cooldowns[0]=0;
      return [usos(0),active.hp];
    }),[1,40]);
    await page.locator('#attacks button[data-arma="0"]').tap();
    await page.waitForFunction(()=>fight?.turn===2 && !fight.locked);
    assert.deepEqual(await page.evaluate(()=>[active.hp,usos(0),state.armaAzul]),[35,0,null]);
    assert.equal(await page.locator('#attacks button[data-arma="0"]').isDisabled(),true);
    await page.locator('#escape').tap();
    await page.reload();await page.locator('#resume').tap();
    await page.locator('#bag').tap();
    const espada=page.locator('.weapon-card').filter({hasText:'Espada'});
    assert.match(await espada.innerText(),/Dano base 5 · Durabilidade 0\/16.*Quebrada/);
    assert.equal(await espada.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
    await espada.getByRole('button',{name:'Reparar · 2 Ferro'}).tap();
    assert.deepEqual(await page.evaluate(()=>[usos(0),oficina().estoque.ferro]),[16,0]);
    await page.reload();await page.locator('#resume').tap();
    assert.equal(await page.evaluate(()=>usos(0)),16);
    // Atualizar uma partida antiga mantém o HP do alvo e não reabre salas concluídas.
    assert.deepEqual(await page.evaluate(()=>{
      const fo=guardians()[0];state.entities=state.entities.filter(e=>e.type!=='guardian'||e===fo);
      delete fo.especie;delete state.usos;fo.hp=3;
      positionSentries(fo);const total=guardians().length;positionSentries(fo);
      const vida=fo.hp;state.entities=state.entities.filter(e=>e.type!=='guardian'||e===fo);
      delete fo.especie;fo.done=true;positionSentries();
      return [total,vida,guardians().length,usos(0)];
    }),[3,3,0,16]);
    assert.deepEqual(errors,[]);
    console.log('104 espécies, 726 nichos, raridade, dano, quebra, recarga, reparo e migração passaram.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

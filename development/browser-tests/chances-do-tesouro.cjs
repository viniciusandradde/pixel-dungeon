const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  try{
    const url=process.env.GAME_URL||'http://localhost:8741/';
    const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);await page.locator('#start[open]').waitFor();
    await page.evaluate(()=>{close($('start'));audio=false;});
    const chances=page.locator('#chancesItem');
    async function iniciar(nivel){
      await page.evaluate(n=>{
        rememberProfile(n);
        startStage({floor:1,level:n,difficulty:0,bag:[0,0,0,0],gems:[0,0,0,0],potions:0,scrolls:0});
        guardians().forEach(e=>e.done=true);
        step({x:2,y:3});
      },nivel);
      assert.match(await chances.innerText(),/♥♥/);
    }
    async function retomar(){await page.reload();await page.locator('#resume').tap();}
    async function alternativa(i){
      const nome=await page.evaluate(i=>disciplinas[active.pergunta.area][active.pergunta.indice][i],i);
      return page.getByRole('button',{name:nome,exact:true});
    }
    async function confirmar(palavra){
      await page.locator('#entry').fill(palavra);await page.getByRole('button',{name:'Confirmar',exact:true}).tap();
    }
    for(const nivel of [2,3]){
      for(const ganhar of [false,true]){
        await iniciar(nivel);
        if(nivel===2)await (await alternativa(2)).tap();else await confirmar('SOL');
        assert.match(await chances.innerText(),/♥♡/);
        await page.locator('#escape').tap();
        await page.evaluate(()=>encounter(state.entities.find(e=>e.type==='potion'),true));
        assert.match(await chances.innerText(),/♥♥/);
        await page.locator('#escape').tap();
        await page.evaluate(()=>{interact();saveProgress();});
        await retomar();
        assert.match(await chances.innerText(),/♥♡/);
        if(nivel===2){
          assert.ok(await (await alternativa(2)).isDisabled());
          await (await alternativa(ganhar?1:3)).tap();
          if(ganhar){
            await retomar();
            await page.getByRole('button',{name:'Recolher tesouro'}).tap();
          }
        }else await confirmar(ganhar?'espada':'LUA');
        if(!ganhar)assert.match(await page.locator('#status').innerText(),/item desapareceu/);
        assert.deepEqual(await page.evaluate(()=>[!!fight,state.entities.find(e=>e.type==='relic' && e.x===2 && e.y===3).done,state.bag[0],state.health]),[false,true,Number(ganhar),16]);
        await retomar();
        assert.deepEqual(await page.evaluate(()=>{interact();return [!!fight,state.bag[0]];}),[false,Number(ganhar)]);
      }
    }
    await page.evaluate(()=>{
      startStage({level:1,floor:1,bag:[1,0,0,0],gems:[0,0,0,0],potions:1,scrolls:1});
      encounter(guardians()[0]);
    });
    assert.ok(await chances.isHidden());
    // Exercita o painel do motor clássico com a mesma interface de persistência do Heap.
    const classic=new URL(url);
    classic.pathname=classic.pathname.replace(/(?:previa\/)?$/,'classico/');
    await page.goto(classic.href);
    await page.waitForFunction(()=>document.querySelector('#loading')?.hidden,{},{timeout:90000});
    async function abrir(){
      await page.evaluate(()=>{
        window.resultado=null;
        window.desafioDoBau(sessionStorage.getItem('teste-prova'),v=>sessionStorage.setItem('teste-prova',v),r=>window.resultado=r);
      });
    }
    async function opcaoClassica(i){
      const nome=await page.evaluate(i=>{const {area,indice}=JSON.parse(sessionStorage.getItem('teste-prova')).pergunta;return disciplinas[area][indice][i];},i);
      await page.getByRole('button',{name:nome,exact:true}).tap();
    }
    await abrir();await opcaoClassica(2);
    await page.locator('#cancelQuiz').tap();assert.equal(await page.evaluate(()=>window.resultado),0);
    await abrir();assert.match(await chances.innerText(),/♥♡/);
    await opcaoClassica(3);assert.equal(await page.evaluate(()=>window.resultado),2);
    await page.evaluate(()=>sessionStorage.removeItem('teste-prova'));
    await abrir();await opcaoClassica(1);await page.getByRole('button',{name:'Abrir baú',exact:true}).tap();
    assert.equal(await page.evaluate(()=>window.resultado),1);
    assert.deepEqual(errors,[]);
    console.log('Duas chances por item, perda, coleta, retomada, escrita, alternativas, combate infantil e painel clássico verificados.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

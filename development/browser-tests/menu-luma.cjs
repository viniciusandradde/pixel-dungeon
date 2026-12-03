const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const p=await browser.newPage({hasTouch:true,viewport:{width:360,height:800},reducedMotion:'reduce'});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.clock.install();await p.goto(process.env.GAME_URL||'http://localhost:8741/');
    const fact=()=>p.locator('#curiosidade').innerText();
    const first=await fact();assert.ok(first.length>20);
    const facts=new Set([first]);
    for(let i=0;i<13;i++){await p.clock.fastForward(12000);facts.add(await fact());}
    assert.equal(facts.size,14);
    const last=await fact();await p.reload();assert.notEqual(await fact(),last);
    await p.getByRole('button',{name:'Pausar curiosidades'}).tap();
    const paused=await fact();await p.clock.fastForward(35000);assert.equal(await fact(),paused);
    await p.getByRole('button',{name:'Continuar curiosidades'}).tap();
    await p.clock.fastForward(12000);assert.notEqual(await fact(),paused);
    assert.ok(!(await p.locator('#start').innerText()).includes('Shattered'));
    assert.ok((await p.locator('#classicLink').getAttribute('href')).endsWith('classico/'));
    await p.locator('#wardrobe summary').tap();
    for(const name of ['Íris · Guardiã do Bosque','Nilo · Caçador de Runas','Astra · Mestra das Brasas','Ravi · Mago da Tinta']){
      const button=p.getByRole('button',{name,exact:true});await button.tap();
      assert.equal(await button.getAttribute('aria-pressed'),'true');
      assert.equal(await p.locator('#looks [aria-pressed=true]').count(),1);
      const bb=await button.boundingBox();assert.ok(bb.x>=0 && bb.x+bb.width<=360);
    }
    await p.reload();await p.locator('#wardrobe summary').tap();
    assert.equal(await p.locator('#looks [aria-pressed=true]').getAttribute('aria-label'),'Ravi · Mago da Tinta');
    await p.evaluate(()=>{close($('start'));});const stopped=await fact();
    await p.clock.fastForward(60000);assert.equal(await fact(),stopped);
    await p.evaluate(()=>menu());assert.notEqual(await fact(),stopped);
    assert.deepEqual(errors,[]);console.log('14 curiosidades, pausa, retorno, celular, quatro avatares e aparência salva passaram.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

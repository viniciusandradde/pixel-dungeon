const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(process.env.GAME_URL||'http://localhost:8741/');
    const choices=page.locator('#profiles');
    const visible=async(sel)=>assert.ok(await page.locator(sel).isVisible(),sel);
    await visible('#profiles');
    await page.locator('[data-level="3"]').tap();
    await visible('#opening[open]');
    // Interromper a abertura já deve preservar o perfil, mesmo sem campanha salva.
    await page.reload();assert.equal(await choices.isVisible(),false);
    await visible('#newAdventure');assert.match(await page.locator('#profileLabel').innerText(),/Leitor/);
    await page.locator('#newAdventure').tap();
    await page.waitForFunction(()=>state?.level===3);
    await page.evaluate(()=>{
      state.health=11;state.potions=4;state.bag[1]=3;saveProgress();
    });
    const progress=()=>page.evaluate(()=>[state.floor,state.depth,state.hero,state.health,state.potions,state.bag]);
    const snapshot=await progress();
    await page.locator('#menu').tap();await page.locator('#changeProfile').tap();
    await visible('#profiles');await page.locator('#cancelProfile').tap();assert.equal(await choices.isVisible(),false);
    page.once('dialog',dialog=>dialog.dismiss());
    await page.locator('#newAdventure').tap();await page.locator('#resume').tap();
    assert.deepEqual(await progress(),snapshot);
    await page.locator('#menu').tap();await page.locator('#changeProfile').tap();await page.locator('[data-level="2"]').tap();
    await page.reload();assert.equal(await choices.isVisible(),false);await page.locator('#resume').tap();
    assert.deepEqual(await progress(),snapshot);assert.equal(await page.evaluate(()=>state.level),2);
    // Troca na tela inicial com o desafio de um tesouro salvo.
    await page.evaluate(()=>{encounter(state.entities.find(e=>e.type==='potion'),true);saveProgress();});
    await page.reload();await page.locator('#changeProfile').tap();await page.locator('[data-level="1"]').tap();
    await page.locator('#resume').tap();
    assert.deepEqual(await page.evaluate(()=>[state.level,state.potions,!!fight]),[1,5,false]);
    await page.evaluate(()=>{localStorage.removeItem(profileKey);});await page.reload();
    assert.equal(await choices.isVisible(),false);assert.match(await page.locator('#profileLabel').innerText(),/Aprendiz/);
    // A preferência também sobrevive ao fim de uma campanha.
    await page.evaluate(()=>localStorage.removeItem(saveKey));await page.reload();
    assert.equal(await choices.isVisible(),false);await page.locator('#newAdventure').tap();
    assert.deepEqual(await page.evaluate(()=>[state.level,state.floor]),[1,1]);
    assert.deepEqual(errors,[]);
    console.log('Perfil salvo na escolha, retorno sem seleção, troca e cancelamento, progresso preservado, migração e nova campanha passaram.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

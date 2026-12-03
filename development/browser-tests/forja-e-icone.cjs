const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
  try{
    const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];p.on('pageerror',err=>errors.push(err.message));
    await p.goto(process.env.GAME_URL||'http://localhost:8741/');
    const cdp=await p.context().newCDPSession(p);
    const manifest=await cdp.send('Page.getAppManifest');
    assert.deepEqual(manifest.errors,[]);
    const app=JSON.parse(manifest.data);assert.equal(app.display,'standalone');
    assert.equal(new URL(app.start_url,manifest.url).pathname,new URL('./',p.url()).pathname);
    const sizes=await p.evaluate(async()=>{
      const url=document.querySelector('link[rel=manifest]').href;
      const m=await fetch(url).then(r=>r.json());
      const icons=m.icons.map(i=>[new URL(i.src,url).href,Number(i.sizes.split('x')[0])]);
      icons.push([document.querySelector('link[rel=apple-touch-icon]').href,180]);
      return Promise.all(icons.map(async ([src,size])=>{
        const img=new Image();img.src=src;await img.decode();return img.naturalHeight===size && img.naturalWidth===size;
      }));
    });
    assert.deepEqual(sizes,[true,true,true,true]);
    await p.locator('#salvarApp summary').tap();assert.match(await p.locator('#salvarApp').innerText(),/Safari/);
    await p.evaluate(()=>{
      close($('start'));audio=false;
      startStage({floor:1,level:1,difficulty:0,bag:[0,0,0,0],gems:[0,0,0,0],potions:0,scrolls:0});
      guardians().forEach(e=>e.done=true);step({x:2,y:3});
    });
    assert.equal(await p.evaluate(()=>oficina().estoque.couro),3);
    const forge=p.locator('#forja');
    async function openForge(){await p.locator('#bag').tap();if(!await forge.evaluate(e=>e.open))await forge.locator('summary').tap();}
    await openForge();
    assert.equal(await p.getByRole('button',{name:'Fabricar peitoral de couro'}).isDisabled(),true);
    await p.getByRole('button',{name:'Fabricar botas de couro'}).tap();
    assert.equal(await p.evaluate(()=>oficina().estoque.couro),1);
    await p.getByRole('button',{name:'Equipar botas de couro'}).tap();
    assert.deepEqual(await p.evaluate(()=>[oficina().vestido.pes,defesaArmadura(),heldKind()]),['couro',1,0]);
    await p.reload();await p.locator('#resume').tap();
    assert.deepEqual(await p.evaluate(()=>[oficina().estoque.couro,oficina().vestido.pes]),[1,'couro']);
    await openForge();
    const count=await p.evaluate(()=>{
      let n=0;
      for(const [id,m] of Object.entries(materiais)){
        const f=oficina();f.estoque[id]=14;f.pecas[id]=[];$('materialForja').value=id;mostrarForja();
        for(const slot of Object.keys(moldes)){
          const row=[...$('receitas').children].find(r=>r.querySelector('div').firstChild.textContent===moldes[slot].nome);
          row.querySelector('button').click();n++;
        }
        if(f.estoque[id]!==0 || new Set(f.pecas[id]).size!==4)throw Error('Receita de '+m.nome);
      }
      return n;
    });assert.equal(count,32);
    await p.selectOption('#materialForja','diamante');
    await p.getByRole('button',{name:'Equipar capacete de diamante'}).tap();await openForge();
    await p.getByRole('button',{name:'Equipar peitoral de diamante'}).tap();
    assert.equal(await p.evaluate(()=>modificadorAtaque()),1);
    await openForge();await p.getByRole('button',{name:'Retirar peitoral de diamante'}).tap();
    assert.equal(await p.evaluate(()=>modificadorAtaque()),0);
    await p.evaluate(()=>{
      const f=oficina();f.vestido={cabeca:'ferro',tronco:'ferro',pernas:'malha',pes:'malha'};
      if(danoRecebido(6)!==2 || danoRecebido(2)!==0)throw Error('Defesa de conjuntos mistos');
      state.provisoes={comida:0,armadura:1,protecao:true,anel:0,saciedade:60};
      if(oficina().vestido.tronco!=='couro'||danoRecebido(2)!==1)throw Error('Migração do peitoral antigo');
    });
    assert.deepEqual(errors,[]);console.log('Ícones e manifesto válidos. Coleta, 32 receitas, equipamento, bônus, migração e retomada passaram.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

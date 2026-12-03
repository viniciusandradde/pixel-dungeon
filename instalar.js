(() => {
  const guide=document.getElementById('salvarApp');
  const install=document.getElementById('instalarApp');
  let invitation;
  guide.hidden=matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();invitation=event;install.hidden=false;
  });
  install.addEventListener('click',async()=>{
    if(!invitation)return;
    const prompt=invitation;
    invitation=null;install.hidden=true;
    try{await prompt.prompt();await prompt.userChoice;}catch{guide.open=true;}
  });
  window.addEventListener('appinstalled',()=>{invitation=null;guide.hidden=true;});
})();

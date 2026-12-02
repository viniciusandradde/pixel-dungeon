const painel=document.querySelector('#puzzle');
let concluir=null;
function terminarDesafio(abrir){
  if(!concluir)return;
  const callback=concluir;concluir=null;
  window.speechSynthesis?.cancel();painel.close();callback(abrir);
}
document.querySelector('#cancelQuiz').onclick=()=>terminarDesafio(false);
painel.addEventListener('cancel',e=>{e.preventDefault();terminarDesafio(false);});
window.desafioDoBau=done=>{
  if(concluir)return true;
  const key='expedicao-saberes-v1';
  let progresso={};
  try{progresso=JSON.parse(localStorage.getItem(key))||{};}catch{}
  const atual=progresso.pendente??=proximoDesafio(progresso);
  function guardar(){try{localStorage.setItem(key,JSON.stringify(progresso));}catch{}}
  guardar();
  concluir=aberto=>{
    if(aberto){delete progresso.pendente;guardar();}
    done(aberto);
  };
  montarDesafio(painel.querySelector('.quiz'),atual,()=>terminarDesafio(true),texto=>{
    if(!window.speechSynthesis)return;
    speechSynthesis.cancel();const voz=new SpeechSynthesisUtterance(texto);voz.lang='pt-BR';speechSynthesis.speak(voz);
  },'Abrir baú');
  painel.showModal();return true;
};
window.addEventListener('load',()=>{
  const loading=document.querySelector('#loading');
  try{
    if(!document.createElement('canvas').getContext('webgl2'))throw Error('WebGL');
    window.addEventListener('masmorra-pronta',()=>{loading.hidden=true;},{once:true});
    main();
  }catch{
    loading.querySelector('strong').textContent='A expedição precisa de um navegador com WebGL.';
    loading.querySelector('span').textContent='A campanha de Luma também funciona com gráficos 2D.';
  }
});

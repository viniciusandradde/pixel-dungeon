const painel=document.querySelector('#puzzle');
let concluir=null;
function terminarDesafio(resultado){
  if(!concluir)return;
  const callback=concluir;concluir=null;
  window.speechSynthesis?.cancel();painel.close();callback(resultado);
}
document.querySelector('#cancelQuiz').onclick=()=>terminarDesafio(0);
painel.addEventListener('cancel',e=>{e.preventDefault();terminarDesafio(0);});
window.desafioDoBau=(salvo,guardar,done)=>{
  if(concluir)return true;
  let prova=salvo?JSON.parse(salvo):null;
  if(!prova){
    const key='expedicao-saberes-v1';
    let progresso={};
    try{progresso=JSON.parse(localStorage.getItem(key))||{};}catch{}
    prova={pergunta:progresso.pendente??proximoDesafio(progresso),erros:[]};
    delete progresso.pendente;
    try{localStorage.setItem(key,JSON.stringify(progresso));}catch{}
    guardar(JSON.stringify(prova));
  }
  concluir=done;
  function atualizar(){
    mostrarChances(document.getElementById('chancesItem'),prova);
    guardar(JSON.stringify(prova));
    if(prova.erros.length>=2)terminarDesafio(2);
  }
  if(prova.erros.length>=2){terminarDesafio(2);return true;}
  mostrarChances(document.getElementById('chancesItem'),prova);
  montarDesafio(painel.querySelector('.quiz'),prova.pergunta,prova,{
    atualizar,receber:()=>terminarDesafio(1),acao:'Abrir baú',
    narrar:texto=>{
      if(!window.speechSynthesis)return;
      speechSynthesis.cancel();const voz=new SpeechSynthesisUtterance(texto);voz.lang='pt-BR';speechSynthesis.speak(voz);
    }
  });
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

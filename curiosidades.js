(() => {
  const frases=[
    'Luma é a coruja que acompanha você pelos onze mundos.',
    'A seta junto ao ponto de interrogação mostra para onde o monstro está olhando.',
    'Duas peças de armadura do mesmo material já despertam um poder.',
    'Uma laje rachada que brilha pode esconder a chave de uma porta.',
    'Arrastar o mapa move a câmera e deixa o turno do herói intacto.',
    'Cada um dos onze mundos tem 22 fases.',
    'O nome de um anel só aparece quando você o equipa pela primeira vez.',
    'Um guardião pode deixar uma chave de ferro ao ser derrotado.',
    'Duas peças de obsidiana ajudam o herói a passar despercebido.',
    'Segurar uma arma por quatro segundos prepara a mira azul.',
    'A forja tem oito materiais para combinar em capacetes, peitorais, calças e botas.',
    'Você pode explorar o subsolo e voltar pela mesma escada.',
    'Com duas peças de ouro, vencer um inimigo devolve dois pontos de vida.',
    'O brilho de um anel desconhecido esconde tanto poderes quanto fraquezas.'
  ];
  const menu=document.getElementById('start');
  const frase=document.getElementById('curiosidade');
  const controle=document.getElementById('pausarCuriosidades');
  const chave='pixel-luma-ultima-curiosidade-v1';
  let indice=Math.floor(Math.random()*frases.length),timer,pausado=false;
  try{
    const ultima=localStorage.getItem(chave);
    if(ultima!==null && /^\d+$/.test(ultima))indice=(Number(ultima)+1)%frases.length;
  }catch{}
  function proxima(){
    frase.textContent=frases[indice];
    try{localStorage.setItem(chave,String(indice));}catch{}
    indice=(indice+1)%frases.length;
  }
  function agendar(){
    clearInterval(timer);
    if(menu.open && !document.hidden && !pausado)timer=setInterval(proxima,12000);
  }
  controle.onclick=()=>{
    pausado=!pausado;
    controle.textContent=pausado?'▷':'Ⅱ';
    controle.setAttribute('aria-label',pausado?'Continuar curiosidades':'Pausar curiosidades');
    agendar();
  };
  new MutationObserver(()=>{
    if(menu.open && (!pausado || !frase.textContent))proxima();
    agendar();
  }).observe(menu,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',agendar);
})();

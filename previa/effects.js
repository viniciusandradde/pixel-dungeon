// All distances in this file are measured in map tiles. Effects are decorative.
const worldMotes = [
  ['pollen','#dfdc89'], ['bubble','#93d5e9'], ['dust','#ffe19d'],
  ['snow','#d2f6ff'], ['spark','#d6abfa'], ['ember','#ff9763'],
  ['wind','#e2f6ef'], ['spark','#f1bd77'], ['bubble','#8ee9dc'],
  ['star','#f4e5a8'], ['page','#dcc9f0']
];
function diamond(c,x,y,w,h){
  c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.lineTo(x-w,y);c.closePath();c.fill();
}
function gleam(c,x,y,r){
  c.fillRect(x-r,y-r/4,2*r,r/2);
  c.fillRect(x-r/4,y-r,r/2,2*r);
}
function paintMote(c,world,x,y,size,time,seed){
  const [kind,color]=worldMotes[world], p=(time*.23+seed*.37)%1;
  const drift=Math.sin(time+seed)*.14;
  const altitude=(kind==='snow'||kind==='page') ? .14+.68*p : .83-.68*p;
  c.save();c.translate(x+size*(.53+drift),y+size*altitude);
  c.scale(size,size);c.globalAlpha=.6*Math.sin(Math.PI*p);c.fillStyle=c.strokeStyle=color;c.lineWidth=.025;
  if(kind==='bubble'){c.beginPath();c.arc(0,0,.045,0,Math.PI*2);c.stroke();}
  else if(kind==='star'||kind==='spark'||kind==='snow')gleam(c,0,0,.062);
  else if(kind==='page'){c.rotate(drift*4);c.fillRect(-.04,-.055,.08,.11);}
  else if(kind==='wind'||kind==='dust')c.fillRect(-.08,0,.16,.023);
  else{c.fillRect(-.045,-.025,.09,.05);c.fillStyle='#fff5c3';c.fillRect(-.018,-.03,.036,.04);}
  c.restore();
}
function paintElement(c,kind,sx,sy,x,y,size,t,color){
  c.save();c.translate(x,y);c.scale(size,size);
  const dx=(sx-x)/size,dy=(sy-y)/size, reach=Math.min(1,t*3);
  c.strokeStyle=c.fillStyle=color;c.lineWidth=.052;c.globalAlpha=1-t*.72;
  switch(kind){
    case 0: // Embers rise at the target while the blade leaves a curved sweep.
      c.beginPath();c.moveTo(dx,dy);c.quadraticCurveTo(dx*.55+.18,dy*.55-.55,dx*(1-reach),dy*(1-reach));c.stroke();
      for(let i=0;i<7;i++){
        const f=(t+i/7)%1, side=Math.sin(i*5.2)*.26;
        c.fillStyle=i%2?color:'#ffe293';diamond(c,side*(1+f),.15-f*.67,.10*(1-f)+.025,.18*(1-f)+.03);
      }break;
    case 1: { // A forked bolt connects both cells, even across a corridor.
      const len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
      c.beginPath();c.moveTo(dx,dy);
      for(let i=1;i<=7;i++){
        const u=i/7*reach,side=i===7?0:(i%2?1:-1)*.14;
        c.lineTo(dx*(1-u)+nx*side,dy*(1-u)+ny*side);
      }c.stroke();c.lineWidth=.03;c.beginPath();c.moveTo(dx*.43,dy*.43);c.lineTo(dx*.31+nx*.28,dy*.31+ny*.28);c.stroke();
      c.fillStyle='#fffcdf';gleam(c,0,0,.21*(1-t));break;}
    case 2: // A line of frost leads to growing crystal facets.
      c.beginPath();c.moveTo(dx,dy);c.lineTo(dx*(1-reach),dy*(1-reach));c.stroke();
      for(let i=0;i<6;i++){
        c.save();c.rotate(i*Math.PI/3);c.fillStyle=i%2?color:'#e7fcff';
        diamond(c,0,-.15-t*.25,.065,.16*(1-t)+.05);c.restore();
      }break;
    case 3: // The barrier originates on the hero; stones rise at the opponent.
      c.beginPath();c.arc(dx,dy,.27+.26*t,-Math.PI*.9,Math.PI*1.1);c.stroke();
      for(let i=0;i<5;i++){const h=.10+Math.sin(Math.PI*t)*(.12+i%2*.16);c.fillRect((i-2)*.15,.22-h,.12,h);}
      break;
    default:
      if(kind===-2 || (kind===-3 && color==='#aee3cf')){
        c.beginPath();c.arc(0,0,.27+.20*t,0,Math.PI*2);c.stroke();
      }else{
        c.beginPath();c.moveTo(dx,dy);c.lineTo(dx*(1-reach),dy*(1-reach));c.stroke();
        for(let i=0;i<6;i++){const a=i*Math.PI/3,r=.10+t*.32;c.fillRect(Math.cos(a)*r,Math.sin(a)*r,.045,.045);}
      }
  }
  c.restore();
}
function paintReward(c,event,x,y,size,t){
  c.save();c.translate(x,y);c.scale(size,size);c.strokeStyle=c.fillStyle=event.color;c.globalAlpha=1-t;
  if(event.type==='reveal'||event.type==='heal'){
    if(event.type==='reveal'){c.lineWidth=.044;c.beginPath();c.arc(0,0,.25+t*4.3,0,Math.PI*2);c.stroke();}
    else for(let i=0;i<4;i++)gleam(c,Math.sin(i*3.4)*.45,.15-t*.8-i*.10,.095);
  }else{
    if(event.type==='upgrade'||event.type==='release'){
      c.lineWidth=.035;c.beginPath();c.arc(0,0,.2+.65*t,0,Math.PI*2);c.stroke();
    }
    for(let i=0;i<9;i++){
      const a=i*2.4,r=.09+t*(i%2?.63:.43);
      const px=Math.cos(a)*r,py=Math.sin(a)*r-t*.32;
      if(event.type==='letter' && i===0)continue;
      diamond(c,px,py,.045+.024*(1-t),.065);
    }
    if(event.type==='letter'){
      c.font='bold .44px system-ui';c.textAlign='center';c.fillText(event.letter,0,-.45-t*.3);
    }
  }
  c.restore();
}

import { cells } from './pieces';
import { COLORS } from './types';
import type { GameState, PieceType } from './types';

export function renderBoard(canvas:HTMLCanvasElement,state:GameState,ghostY:number,light:boolean) {
 const width=300, height=600;
 const ratio=Math.min(window.devicePixelRatio||1,3);
 if(canvas.width!==width*ratio||canvas.height!==height*ratio){canvas.width=width*ratio;canvas.height=height*ratio;}
 const ctx=canvas.getContext('2d'); if(!ctx)return;
 ctx.setTransform(ratio,0,0,ratio,0,0);
 ctx.fillStyle=light?'#e9eaf3':'#11121c';ctx.fillRect(0,0,width,height);
 ctx.strokeStyle=light?'#dbdce7':'#1d1e2b';ctx.lineWidth=.6;
 for(let x=0;x<=10;x++){ctx.beginPath();ctx.moveTo(x*30,0);ctx.lineTo(x*30,height);ctx.stroke();}
 for(let y=0;y<=20;y++){ctx.beginPath();ctx.moveTo(0,y*30);ctx.lineTo(width,y*30);ctx.stroke();}
 const block=(x:number,y:number,type:PieceType,ghost=false)=>{
  if(y<2)return;const px=x*30,py=(y-2)*30;
  if(ghost){ctx.fillStyle=COLORS[type]+'0c';ctx.fillRect(px+2,py+2,26,26);ctx.strokeStyle=COLORS[type]+'70';ctx.lineWidth=1;ctx.strokeRect(px+2.5,py+2.5,25,25);return;}
  ctx.fillStyle=COLORS[type];ctx.beginPath();ctx.roundRect(px+1.5,py+1.5,27,27,3);ctx.fill();
  ctx.fillStyle='#ffffff30';ctx.fillRect(px+4,py+3,22,2);ctx.fillStyle='#00000012';ctx.fillRect(px+3,py+24,24,3);
 }
 state.board.forEach((row,y)=>row.forEach((cell,x)=>{if(cell)block(x,y,cell);}));
 if(state.active && state.status!=='over'){
  for(const [x,y] of cells({...state.active,y:ghostY}))block(x,y,state.active.type,true);
  for(const [x,y] of cells(state.active))block(x,y,state.active.type);
 }
 if(state.dropTrail&&state.dropTimer>0){const t=state.dropTrail;ctx.globalAlpha=Math.min(.35,state.dropTimer/500);ctx.fillStyle=COLORS[t.type];for(const [x,y]of cells({type:t.type,x:t.x,y:t.y,rotation:t.rotation})){const top=Math.max(0,(y-2)*30);ctx.fillRect(x*30+4,top,22,Math.max(0,(y-2+t.distance)*30-top));}ctx.globalAlpha=1;}
 if(state.clearTimer>0){ctx.fillStyle=`rgba(210,200,255,${Math.min(.85,state.clearTimer/200)})`;for(const row of state.clearRows)ctx.fillRect(0,(row-2)*30,width,30);}
}

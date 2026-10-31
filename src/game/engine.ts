import type { Action, Cell, GameEvent, GameState, Piece, PieceType } from './types';
import { cells, kicks, SevenBag } from './pieces';
export const WIDTH=10, HEIGHT=22, HIDDEN_ROWS=2, LOCK_DELAY=500, MAX_LOCK_RESETS=15;
export const gravityInterval = (level:number) => Math.max(60,1000*Math.pow(0.8,level-1));
const emptyBoard=():Cell[][]=>Array.from({length:HEIGHT},()=>Array<Cell>(WIDTH).fill(null));
function initial():GameState{return {board:emptyBoard(),active:null,queue:[],hold:null,holdUsed:false,status:'ready',score:0,level:1,lines:0,elapsed:0,pieces:0,combo:-1,clearRows:[],clearTimer:0,dropTrail:null,dropTimer:0};}
export class Game {
 state:GameState=initial();
 private bag:SevenBag;
 private events:GameEvent[]=[];
 private fallTime=0;
 private lockTime=0;
 private resets=0;
 constructor(private random:()=>number=Math.random){this.bag=new SevenBag(random); this.fillQueue();}
 start(){this.state=initial();this.bag=new SevenBag(this.random);this.events=[];this.fillQueue();this.state.status='playing';this.spawn();}
 pause(){if(this.state.status==='playing')this.state.status='paused';else if(this.state.status==='paused')this.state.status='playing';}
 drainEvents(){const events=this.events;this.events=[];return events;}
 private fillQueue(){while(this.state.queue.length<5)this.state.queue.push(this.bag.next());}
 private spawn(type?:PieceType){
  const next=type??this.state.queue.shift()!; this.fillQueue();
  this.state.active={type:next,x:3,y:1,rotation:0};this.fallTime=0;this.lockTime=0;this.resets=0;
  if(!this.fits(this.state.active)){this.state.status='over';this.events.push('over');}
 }
 fits(piece:Piece):boolean{return cells(piece).every(([x,y])=>x>=0&&x<WIDTH&&y>=0&&y<HEIGHT&&!this.state.board[y][x]);}
 ghostY():number {const p=this.state.active;if(!p)return 0;let y=p.y;while(this.fits({...p,y:y+1}))y++;return y;}
 private grounded(){const p=this.state.active;return !!p&&!this.fits({...p,y:p.y+1});}
 private adjustGrounded(wasGrounded:boolean){if(wasGrounded&&this.resets<MAX_LOCK_RESETS){this.lockTime=0;this.resets++;}}
 act(action:Action){
  const s=this.state,p=s.active;if(s.status!=='playing'||!p||s.clearTimer>0)return;
  if(action==='hold'){
   if(s.holdUsed)return;
   const stored=s.hold;s.hold=p.type;s.holdUsed=true;this.events.push('hold');this.spawn(stored??undefined);return;
  }
  if(action==='drop'){
   const target=this.ghostY(),distance=target-p.y;
   s.dropTrail={...p,distance};s.dropTimer=180;s.score+=distance*2;p.y=target;this.events.push('drop');this.lock();return;
  }
  if(action==='rotateCW'||action==='rotateCCW'){
   const to=(p.rotation+(action==='rotateCW'?1:3))%4;
   const wasGrounded=this.grounded();
   for(const [dx,dy] of kicks(p.type,p.rotation,to)){
    const candidate={...p,rotation:to,x:p.x+dx,y:p.y+dy};
    if(this.fits(candidate)){s.active=candidate;this.adjustGrounded(wasGrounded);this.events.push('rotate');break;}
   }
   return;
  }
  const dx=action==='left'?-1:action==='right'?1:0,dy=action==='down'?1:0;
  const candidate={...p,x:p.x+dx,y:p.y+dy};
  const wasGrounded=this.grounded();
  if(this.fits(candidate)){s.active=candidate;if(dy){s.score++;this.fallTime=0;}else this.adjustGrounded(wasGrounded);this.events.push('move');}
 }
 private lock(){
  const s=this.state,p=s.active;if(!p)return;
  const blocks=cells(p);for(const [x,y] of blocks)s.board[y][x]=p.type;
  s.pieces++;s.holdUsed=false;s.active=null;this.events.push('lock');
  s.clearRows=s.board.flatMap((row,y)=>row.every(Boolean)?[y]:[]);
  if(s.clearRows.length){
   const n=s.clearRows.length,oldLevel=s.level;s.combo++;
   s.score+=([0,100,300,500,800][n]+50*Math.max(0,s.combo))*oldLevel;
   s.lines+=n;s.level=1+Math.floor(s.lines/10);s.clearTimer=160;
   this.events.push(n===4?'tetris':'clear');if(s.level>oldLevel)this.events.push('level');
  }else {s.combo=-1;this.finishLock();}
 }
 private finishLock(){
  const s=this.state;
  if(s.board.slice(0,HIDDEN_ROWS).some(row=>row.some(Boolean))){s.status='over';s.active=null;this.events.push('over');return;}
  this.spawn();
 }
 update(deltaMs:number){
  const s=this.state;if(s.status!=='playing'||!Number.isFinite(deltaMs)||deltaMs<=0)return;
  s.dropTimer=Math.max(0,s.dropTimer-deltaMs);if(!s.dropTimer)s.dropTrail=null;
  let remaining=deltaMs;
  while(remaining>0&&s.status==='playing'){
   if(s.clearTimer>0){const dt=Math.min(remaining,s.clearTimer);s.clearTimer-=dt;remaining-=dt;s.elapsed+=dt;
    if(s.clearTimer===0){s.board=s.board.filter((_,y)=>!s.clearRows.includes(y));while(s.board.length<HEIGHT)s.board.unshift(Array<Cell>(WIDTH).fill(null));s.clearRows=[];this.finishLock();}continue;}
   const p=s.active;if(!p)break;
   const grounded=this.grounded();const gravity=gravityInterval(s.level);
   const dt=Math.min(remaining,Math.max(0,gravity-this.fallTime),grounded?Math.max(0,LOCK_DELAY-this.lockTime):Infinity);
   remaining-=dt;s.elapsed+=dt;this.fallTime+=dt;if(grounded)this.lockTime+=dt;
   if(grounded&&this.lockTime>=LOCK_DELAY){this.lock();continue;}
   if(this.fallTime>=gravity){this.fallTime=0;if(this.fits({...p,y:p.y+1}))p.y++;}
  }
 }
}

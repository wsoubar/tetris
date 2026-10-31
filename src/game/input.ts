import type { Action } from './types';

/** Own repeat clock: native key repeat never affects gameplay. */
export class InputController {
 private held = new Map<Action, {elapsed:number; next:number;order:number}>();
 private order = 0;
 constructor(private dispatch:(action:Action)=>void, private das=150, private arr=40) {}
 press(action:Action) {
  if(this.held.has(action)) return;
  this.dispatch(action);
  if(action==='left'||action==='right'||action==='down') this.held.set(action,{elapsed:0,next:action==='down'?35:this.das,order:++this.order});
 }
 release(action:Action) { this.held.delete(action); }
 clear() {this.held.clear();}
 update(ms:number) {
  const left=this.held.get('left'), right=this.held.get('right');
  for(const [action, clock] of this.held) {
   if(action==='left'&&right&&right.order>clock.order || action==='right'&&left&&left.order>clock.order) continue;
   clock.elapsed+=ms;
   let count=0;
   while(clock.elapsed>=clock.next&&count++<32) {this.dispatch(action);clock.next+=action==='down'?35:Math.max(10,this.arr);}
  }
 }
}
export const KEY_ACTIONS:Record<string,Action> = {ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'rotateCW',KeyX:'rotateCW',KeyZ:'rotateCCW',Space:'drop',KeyC:'hold',ShiftLeft:'hold',ShiftRight:'hold'};

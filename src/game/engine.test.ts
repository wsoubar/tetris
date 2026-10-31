import {describe,it,expect} from 'vitest';
import {Game,gravityInterval} from './engine';
import {cells,SevenBag,TYPES} from './pieces';
import type {Piece,PieceType} from './types';
const game=()=>{const g=new Game(()=>0.5);g.start();return g;};
function active(g:Game,type:PieceType,x=3,y=5,rotation=0){g.state.active={type,x,y,rotation};}
function row(g:Game,y:number,holes:number[]){g.state.board[y]=Array.from({length:10},(_,x)=>holes.includes(x)?null:'J');}
describe('7-bag',()=>{
 it('contains all seven pieces exactly once in each bag',()=>{const bag=new SevenBag(()=>0.37);for(let b=0;b<100;b++)expect(Array.from({length:7},()=>bag.next()).sort()).toEqual([...TYPES].sort());});
 it('is deterministic with an injected source',()=>{const a=new SevenBag(()=>0.1),b=new SevenBag(()=>0.1);expect(Array.from({length:70},()=>a.next())).toEqual(Array.from({length:70},()=>b.next()));});
});
describe('movement and collisions',()=>{
 it('starts with a piece and five previews',()=>{const g=game();expect(g.state.status).toBe('playing');expect(g.state.active).not.toBeNull();expect(g.state.queue).toHaveLength(5);});
 it('respects both walls and the floor',()=>{const g=game();active(g,'O');for(let i=0;i<30;i++)g.act('left');expect(Math.min(...cells(g.state.active!).map(([x])=>x))).toBe(0);for(let i=0;i<30;i++)g.act('right');expect(Math.max(...cells(g.state.active!).map(([x])=>x))).toBe(9);for(let i=0;i<50;i++)g.act('down');expect(Math.max(...cells(g.state.active!).map(([,y])=>y))).toBe(21);});
 it('blocks motion against settled cells',()=>{const g=game();active(g,'O',3,5);g.state.board[5][6]='J';g.act('right');expect(g.state.active!.x).toBe(3);expect(g.fits({...g.state.active!,y:22})).toBe(false);});
 it('ignores input before start, while paused and after game over',()=>{const g=new Game();g.act('drop');expect(g.state.pieces).toBe(0);g.start();g.pause();const p={...g.state.active!};g.act('left');g.update(5000);expect(g.state.active).toEqual(p);expect(g.state.elapsed).toBe(0);g.state.status='over';g.act('drop');expect(g.state.pieces).toBe(0);});
});
describe('SRS',()=>{
 it('four clockwise rotations restore every shape',()=>{for(const type of TYPES){const g=game();active(g,type);const original=cells(g.state.active!).sort();for(let i=0;i<4;i++)g.act('rotateCW');expect(cells(g.state.active!).sort()).toEqual(original);}});
 it('clockwise and anticlockwise are inverse',()=>{const g=game();active(g,'T');const original={...g.state.active!};g.act('rotateCW');g.act('rotateCCW');expect(g.state.active).toEqual(original);});
 it('kicks T away from the left wall',()=>{const g=game();active(g,'T',-1,5,1);expect(g.fits(g.state.active!)).toBe(true);g.act('rotateCCW');expect(g.state.active!.rotation).toBe(0);expect(g.state.active!.x).toBe(0);});
 it('uses the I-specific two-cell kick',()=>{const g=game();active(g,'I',-2,5,1);g.act('rotateCCW');expect(g.state.active!.rotation).toBe(0);expect(g.state.active!.x).toBe(0);});
 it('kicks a piece above the floor',()=>{const g=game();active(g,'T',3,20,0);g.act('rotateCW');expect(g.state.active!.rotation).toBe(1);expect(g.state.active!.y).toBe(19);expect(g.fits(g.state.active!)).toBe(true);});
 it('rejects a rotation when all kick destinations collide',()=>{const g=game();active(g,'T',3,5);const original={...g.state.active!};for(let y=2;y<10;y++)g.state.board[y].fill('J');for(const [x,y] of cells(original))g.state.board[y][x]=null;g.act('rotateCW');expect(g.state.active).toEqual(original);});
});
describe('gravity and lock delay',()=>{
 it('drops according to elapsed time independently of frame size',()=>{const a=game(),b=game();a.update(3500);for(let i=0;i<350;i++)b.update(10);expect(a.state.active).toEqual(b.state.active);expect(a.state.elapsed).toBe(b.state.elapsed);});
 it('keeps identical state across delta partitions, including the instant of game over',()=>{const a=game(),b=game();a.update(500000);for(let i=0;i<500;i++)b.update(1000);expect(a.state.status).toBe('over');expect(a.state).toEqual(b.state);});
 it('waits 500 ms on the ground before locking',()=>{const g=game();active(g,'O',3,20);g.update(499);expect(g.state.pieces).toBe(0);g.update(1);expect(g.state.pieces).toBe(1);expect(g.state.board[21][4]).toBe('O');});
 it('caps move resets to prevent infinite lock delay',()=>{const g=game();active(g,'O',3,20);for(let i=0;i<15;i++){g.update(100);g.act(i%2?'left':'right');}g.update(400);g.act('left');g.update(100);expect(g.state.pieces).toBe(1);});
 it('hard drop locks immediately and awards two points per row',()=>{const g=game();active(g,'O',3,5);g.act('drop');expect(g.state.score).toBe(30);expect(g.state.pieces).toBe(1);expect(g.state.board[21][4]).toBe('O');expect(g.state.dropTrail?.distance).toBe(15);expect(g.state.dropTimer).toBe(180);});
 it('awards one point per successful soft drop only',()=>{const g=game();active(g,'O',3,19);g.act('down');g.act('down');expect(g.state.score).toBe(1);});
 it('speeds up with a bounded minimum interval',()=>{expect(gravityInterval(2)).toBeLessThan(gravityInterval(1));expect(gravityInterval(100)).toBe(60);});
});
describe('hold and ghost',()=>{
 it('allows hold once per locked piece and resets swapped rotation',()=>{const g=game();active(g,'T',2,5,2);g.act('hold');expect(g.state.hold).toBe('T');const next={...g.state.active!};g.act('hold');expect(g.state.active).toEqual(next);g.act('drop');g.act('hold');expect(g.state.active!.type).toBe('T');expect(g.state.active!.rotation).toBe(0);expect(g.state.holdUsed).toBe(true);});
 it('finds the first landing without mutating the active piece',()=>{const g=game();active(g,'O',3,5);g.state.board[16][4]='J';const before={...g.state.active!};expect(g.ghostY()).toBe(14);expect(g.state.active).toEqual(before);});
});
describe('clears, scoring and progression',()=>{
 it('clears one row after the animation and preserves other cells',()=>{const g=game();row(g,21,[4,5]);active(g,'O',3,20);g.act('drop');expect(g.state.lines).toBe(1);expect(g.state.score).toBe(100);expect(g.state.clearRows).toEqual([21]);expect(g.state.active).toBeNull();g.update(160);expect(g.state.board).toHaveLength(22);expect(g.state.board[21][4]).toBe('O');expect(g.state.clearRows).toEqual([]);expect(g.state.active).not.toBeNull();});
 it.each([[1,100],[2,300],[3,500],[4,800]])('scores %i cleared rows', (n,score)=>{const g=game();for(let y=22-n;y<22;y++)row(g,y,[5]);active(g,'I',3,18,1);g.act('drop');expect(g.state.lines).toBe(n);expect(g.state.score).toBe(score);});
 it('awards a consecutive clear combo and resets it after an empty lock',()=>{const g=game();row(g,21,[4,5]);active(g,'O',3,20);g.act('drop');g.update(160);g.state.board.forEach(r=>r.fill(null));row(g,21,[4,5]);active(g,'O',3,20);g.act('drop');expect(g.state.score).toBe(250);expect(g.state.combo).toBe(1);g.update(160);active(g,'O',0,20);g.act('drop');expect(g.state.combo).toBe(-1);});
 it('increments level every ten lines and uses the old level for the crossing clear',()=>{const g=game();g.state.lines=9;row(g,21,[4,5]);active(g,'O',3,20);g.act('drop');expect(g.state.level).toBe(2);expect(g.state.score).toBe(100);expect(g.drainEvents()).toContain('level');});
 it('emits the special four-line event',()=>{const g=game();for(let y=18;y<22;y++)row(g,y,[5]);active(g,'I',3,18,1);g.act('drop');expect(g.drainEvents()).toContain('tetris');});
});
describe('game over and restart',()=>{
 it('ends when a piece locks in the hidden rows',()=>{const g=game();active(g,'O',3,0);g.state.board[2][4]='J';g.act('drop');expect(g.state.status).toBe('over');expect(g.drainEvents()).toContain('over');});
 it('ends on a blocked spawn after hold',()=>{const g=game();active(g,'O',0,10);g.state.board[2].fill('J');g.act('hold');expect(g.state.status).toBe('over');});
 it('restart resets board, score, time, hold, counters and timers',()=>{const g=game();g.act('hold');g.act('drop');g.update(100);g.start();expect(g.state.score).toBe(0);expect(g.state.elapsed).toBe(0);expect(g.state.pieces).toBe(0);expect(g.state.hold).toBeNull();expect(g.state.board.flat().every(c=>c===null)).toBe(true);expect(g.state.status).toBe('playing');});
 it('maintains valid dimensions and collision-free active pieces through many inputs',()=>{const g=game();let seed=1;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);for(let i=0;i<3000;i++){if(g.state.status==='over')g.start();const actions=['left','right','rotateCW','rotateCCW','down','drop','hold'] as const;g.act(actions[Math.floor(rnd()*actions.length)]);g.update(rnd()*200);expect(g.state.board).toHaveLength(22);expect(g.state.board.every(r=>r.length===10)).toBe(true);if(g.state.active&&g.state.status==='playing')expect(g.fits(g.state.active)).toBe(true);}});
});

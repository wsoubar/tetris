import type { Piece, PieceType } from './types';
export const TYPES: PieceType[] = ['I','O','T','S','Z','J','L'];
const BASE: Record<PieceType, [number,number][]> = {
 I:[[0,1],[1,1],[2,1],[3,1]], O:[[1,0],[2,0],[1,1],[2,1]],
 T:[[1,0],[0,1],[1,1],[2,1]], S:[[1,0],[2,0],[0,1],[1,1]],
 Z:[[0,0],[1,0],[1,1],[2,1]], J:[[0,0],[0,1],[1,1],[2,1]], L:[[2,0],[0,1],[1,1],[2,1]],
};
export function cells(piece: Piece): [number,number][] {
 const pivot = piece.type === 'I' ? 1.5 : 1;
 return BASE[piece.type].map(([baseX,baseY]) => {
  let x=baseX, y=baseY;
  if(piece.type !== 'O') for(let i=0;i<((piece.rotation%4)+4)%4;i++) [x,y]=[pivot-(y-pivot),pivot+(x-pivot)];
  return [x+piece.x,y+piece.y];
 });
}
// SRS offsets use screen coordinates: positive y points down.
const JLSTZ: Record<string,[number,number][]> = {
 '0>1':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]], '1>0':[[0,0],[1,0],[1,1],[0,-2],[1,-2]],
 '1>2':[[0,0],[1,0],[1,1],[0,-2],[1,-2]], '2>1':[[0,0],[-1,0],[-1,-1],[0,2],[-1,2]],
 '2>3':[[0,0],[1,0],[1,-1],[0,2],[1,2]], '3>2':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]],
 '3>0':[[0,0],[-1,0],[-1,1],[0,-2],[-1,-2]], '0>3':[[0,0],[1,0],[1,-1],[0,2],[1,2]],
};
const I: Record<string,[number,number][]> = {
 '0>1':[[0,0],[-2,0],[1,0],[-2,1],[1,-2]], '1>0':[[0,0],[2,0],[-1,0],[2,-1],[-1,2]],
 '1>2':[[0,0],[-1,0],[2,0],[-1,-2],[2,1]], '2>1':[[0,0],[1,0],[-2,0],[1,2],[-2,-1]],
 '2>3':[[0,0],[2,0],[-1,0],[2,-1],[-1,2]], '3>2':[[0,0],[-2,0],[1,0],[-2,1],[1,-2]],
 '3>0':[[0,0],[1,0],[-2,0],[1,2],[-2,-1]], '0>3':[[0,0],[-1,0],[2,0],[-1,-2],[2,1]],
};
export function kicks(type:PieceType, from:number,to:number):[number,number][] { return type==='O'?[[0,0]]:(type==='I'?I:JLSTZ)[`${from}>${to}`]; }
export class SevenBag {
 private bag:PieceType[]=[];
 constructor(private random:()=>number=Math.random){}
 next():PieceType {
  if(!this.bag.length) {
   this.bag=[...TYPES];
   for(let i=6;i>0;i--) {const j=Math.min(i,Math.max(0,Math.floor(this.random()*(i+1)))); [this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]];}
  }
  return this.bag.pop()!;
 }
}

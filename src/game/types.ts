export type PieceType = 'I'|'O'|'T'|'S'|'Z'|'J'|'L';
export type Cell = PieceType | null;
export type Status = 'ready'|'playing'|'paused'|'over';
export type Action = 'left'|'right'|'down'|'rotateCW'|'rotateCCW'|'drop'|'hold';
export interface Piece { type: PieceType; x: number; y: number; rotation: number }
export type GameEvent = 'move'|'rotate'|'lock'|'clear'|'tetris'|'level'|'over'|'drop'|'hold';
export interface GameState {
 board: Cell[][]; active: Piece|null; queue: PieceType[]; hold: PieceType|null; holdUsed: boolean;
 status: Status; score: number; level: number; lines: number; elapsed: number; pieces: number; combo: number;
 clearRows: number[]; clearTimer: number; dropTrail: {x:number;y:number;distance:number;type:PieceType;rotation:number}|null; dropTimer: number;
}
export const COLORS: Record<PieceType,string> = {I:'#56d9ed',O:'#f3ca62',T:'#a38aff',S:'#73dfb0',Z:'#f47a92',J:'#6d9cff',L:'#efa56b'};

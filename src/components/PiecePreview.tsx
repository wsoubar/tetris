import type { CSSProperties } from 'react';
import { COLORS, type PieceType } from '../game/types';

const shapes: Record<PieceType, number[][]> = {
  I: [[1, 1, 1, 1]], O: [[1, 1], [1, 1]], T: [[0, 1, 0], [1, 1, 1]],
  S: [[0, 1, 1], [1, 1, 0]], Z: [[1, 1, 0], [0, 1, 1]],
  J: [[1, 0, 0], [1, 1, 1]], L: [[0, 0, 1], [1, 1, 1]],
};
export function PiecePreview({ type, muted = false }: { type: PieceType | null; muted?: boolean }) {
  if (!type) return <span className="empty-piece" aria-label="Nenhuma peça reservada">—</span>;
  const shape = shapes[type];
  return <div className={`piece-preview ${muted ? 'muted' : ''}`} role="img" aria-label={`Peça ${type}`} style={{ gridTemplateColumns: `repeat(${shape[0].length}, var(--mini-cell))`, '--piece-color': COLORS[type] } as CSSProperties}>
    {shape.flat().map((cell, index) => <i key={index} className={cell ? 'mini-cell' : 'mini-space'} />)}
  </div>;
}

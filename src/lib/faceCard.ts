import type {EditPlan} from '../types';

export type FaceCardRect = {x: number; y: number; w: number; h: number; /** px of the hair line inside the window (median over the face track) */ hair: number};

/**
 * Geometry of `plan.faceCard`: the framed window the talking head lives in (shorts only).
 * The window is a `cover` crop of the source, so for a 16:9 source it always shows the full source height,
 * and the normalised face rows from analyze_faces.py map straight onto it.
 */
export const faceCardRect = (plan: EditPlan, W: number, H: number): FaceCardRect | null => {
  const fc = plan.faceCard;
  if (!fc || plan.format !== 'short') return null;
  const w = W * (fc.w ?? 0.88);
  const h = H * (fc.h ?? 0.44);
  const y = H * (fc.bottom ?? 0.622) - h;
  const hairs = (plan.layout?.faces ?? []).map(([, , fy, , fh]) => fy - 0.16 * fh).sort((a, b) => a - b);
  const hn = hairs.length ? hairs[Math.floor(hairs.length / 2)] : 0.22;
  return {x: (W - w) / 2, y, w, h, hair: y + hn * h};
};

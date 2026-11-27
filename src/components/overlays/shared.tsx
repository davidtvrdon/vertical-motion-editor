import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useExit, useSpringIn} from '../../lib/anim';
import {useSafe} from '../../lib/safe';

export type Base = {durationInFrames: number};
export type Pos = 'top' | 'upper' | 'center' | 'lower' | 'seam';
/** 'seam' boxes hang above the split-screen seam: shift up by their own height. */
export const seamShift = (p: Pos) => (p === 'seam' ? 'translateY(-100%)' : p === 'center' ? 'translateY(-50%)' : undefined);

/** Box that drops in from above, lands, then extrudes. */
export const DropIn: React.FC<{durationInFrames: number; delay?: number; children: (extrude: number) => React.ReactNode; style?: React.CSSProperties}> = ({
  durationInFrames,
  delay = 0,
  children,
  style,
}) => {
  const s = useSpringIn(delay);
  const ex = useSpringIn(delay + 5, {damping: 12});
  const exit = useExit(durationInFrames);
  return (
    <div
      style={{
        transform: `translateY(${(1 - s) * -60}px) scale(${0.9 + 0.1 * s})`,
        opacity: Math.min(1, s * 2) * exit,
        ...style,
      }}
    >
      {children(ex)}
    </div>
  );
};


/** Horizontal band at a vertical anchor (top / upper / center / lower / seam) inside the safe area; stack boxes in it. */
export const Anchor: React.FC<{position: Pos; children: React.ReactNode; align?: 'flex-start' | 'center' | 'flex-end'; gap?: number}> = ({position, children, align = 'center', gap = 16}) => {
  const safe = useSafe();
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: safe.anchorY(position), left: safe.x, width: safe.w, transform: seamShift(position), display: 'flex', flexDirection: 'column', alignItems: align, gap: gap * safe.u}}>{children}</div>
    </AbsoluteFill>
  );
};

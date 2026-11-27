/**
 * Drawing kit for the space / moon / rocket scenes: everything is vector art drawn in code in the brand
 * look (flat fills, heavy black outlines, hard shadows, no blue). Art is drawn in a local box (vw × vh)
 * and fitted into the safe area; labels are BrandBoxes placed in art coordinates.
 */
import React from 'react';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, glue} from '../../brand';
import {clamp} from '../../lib/anim';
import {useSafe} from '../../lib/safe';
import {BrandBox} from '../BrandBox';
import type {BoxColor} from '../BrandBox';

export const EXTREME = Easing.bezier(0.85, 0, 0.15, 1);
export const OUT = Easing.out(Easing.cubic);
export const INOUT = Easing.inOut(Easing.cubic);

export const INK = '#111111';
export const MOON_LIT = '#E4DFD6';
export const MOON_MID = '#C9C3B8';
export const MOON_DARK = '#232323';
export const SUN = '#F2C14E';
export const FIRE = '#F08A2B';

/** A 0→1 ramp between two fractions of the scene, with easing. */
export const useRamp = (dur: number) => {
  const frame = useCurrentFrame();
  return (a: number, b: number, easing: (t: number) => number = OUT) => interpolate(frame, [a * dur, b * dur], [0, 1], {...clamp, easing});
};

/** Fit a vw × vh drawing into the safe area; gives the scale and a mapper from art to screen px. */
export const useArt = (vw: number, vh: number) => {
  const safe = useSafe();
  const s = Math.min(safe.w / vw, safe.h / vh);
  const ox = safe.x + (safe.w - vw * s) / 2;
  const oy = safe.y + (safe.h - vh * s) / 2;
  return {s, ox, oy, u: safe.u, P: (x: number, y: number) => ({left: ox + x * s, top: oy + y * s})};
};

export const Art: React.FC<{vw: number; vh: number; children: React.ReactNode}> = ({vw, vh, children}) => {
  const {s, ox, oy} = useArt(vw, vh);
  const {width, height} = useVideoConfig();
  return (
    <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${ox} ${oy}) scale(${s})`}>{children}</g>
    </svg>
  );
};

export const T: React.FC<{size: number; weight?: number; color?: string; children: React.ReactNode}> = ({size, weight = 900, color, children}) => (
  <span style={{fontFamily: fonts.display, fontSize: size, fontWeight: weight, color, lineHeight: 1.1, letterSpacing: '-0.01em', whiteSpace: 'nowrap'}}>{children}</span>
);

/** A BrandBox label centred on an art point; `k` (0–1) scales it in. */
export const Tag: React.FC<{vw: number; vh: number; x: number; y: number; k?: number; color?: BoxColor; size?: number; children: React.ReactNode; sub?: string; tilt?: number}> = ({
  vw,
  vh,
  x,
  y,
  k = 1,
  color = 'white',
  size = 64,
  children,
  sub,
  tilt = 0,
}) => {
  const {P, u} = useArt(vw, vh);
  if (k <= 0.01) return null;
  const fg = color === 'dark' ? colors.white : colors.line;
  return (
    <div style={{position: 'absolute', ...P(x, y), transform: `translate(-50%, -50%) rotate(${tilt}deg) scale(${k})`, opacity: Math.min(1, k * 2.2)}}>
      <BrandBox color={color} depth={9 * u} stroke={5 * u} padding="0.12em 0.34em">
        <div style={{textAlign: 'center'}}>
          <T size={size * u} color={fg}>{glue(String(children))}</T>
          {sub ? (
            <div>
              <T size={size * 0.56 * u} weight={800} color={fg}>{glue(sub)}</T>
            </div>
          ) : null}
        </div>
      </BrandBox>
    </div>
  );
};

/** Starfield, drifting left (parallax layers). */
export const Stars: React.FC<{count?: number; speed?: number}> = ({count = 70, speed = 1}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return (
    <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: count}, (_, i) => {
        const layer = i % 3;
        const sp = [0.5, 1.2, 2.4][layer] * speed;
        const x = (((random(`sx${i}`) * width - frame * sp) % width) + width) % width;
        const y = random(`sy${i}`) * height;
        const r = [1.4, 2.2, 3.2][layer] * (0.7 + random(`sr${i}`) * 0.6) * (width / 1080);
        const tw = 0.6 + 0.4 * Math.sin(frame / 7 + i * 1.9);
        return <circle key={i} cx={x} cy={y} r={r} fill={colors.paper} opacity={[0.45, 0.7, 1][layer] * tw} />;
      })}
    </svg>
  );
};

/** Dark space backdrop with stars. */
export const SpaceBg: React.FC<{children?: React.ReactNode; stars?: number; speed?: number; bg?: string}> = ({children, stars = 70, speed = 1, bg = INK}) => (
  <div style={{position: 'absolute', inset: 0, background: bg, overflow: 'hidden'}}>
    <Stars count={stars} speed={speed} />
    {children}
  </div>
);

/** Crater positions on the unit disc (x, y, r) — shared by every moon drawing. */
const CRATERS: [number, number, number][] = [
  [-0.42, -0.35, 0.16], [0.18, -0.52, 0.11], [0.5, -0.12, 0.2], [-0.15, 0.1, 0.13], [-0.55, 0.28, 0.1], [0.1, 0.45, 0.18], [0.55, 0.52, 0.09], [-0.28, 0.62, 0.08], [0.0, -0.1, 0.06],
];

/** The Moon: a disc with craters; `lit` = fraction of the disc facing the sun from the left (0–1). `spin` shifts the craters. */
export const MoonDisc: React.FC<{cx: number; cy: number; r: number; lit?: number; spin?: number; outline?: number; dark?: string}> = ({cx, cy, r, lit = 0.5, spin = 0, outline = 8, dark = MOON_DARK}) => {
  const id = React.useId().replace(/:/g, '');
  const edge = cx - r + 2 * r * lit; // terminator x
  return (
    <g>
      <clipPath id={`m${id}`}>
        <circle cx={cx} cy={cy} r={r} />
      </clipPath>
      <circle cx={cx} cy={cy} r={r} fill={dark} />
      <g clipPath={`url(#m${id})`}>
        <rect x={cx - r} y={cy - r} width={Math.max(0, edge - (cx - r))} height={2 * r} fill={MOON_LIT} />
        {CRATERS.map(([x, y, rr], i) => {
          const wrap = ((((x + spin + 1) % 2) + 2) % 2) - 1;
          const px = cx + wrap * r;
          const lit1 = px < edge;
          return (
            <g key={i}>
              <circle cx={px} cy={cy + y * r} r={rr * r} fill={lit1 ? MOON_MID : '#2e2e2e'} stroke={lit1 ? '#9C968B' : '#3a3a3a'} strokeWidth={r * 0.015} />
              <circle cx={px + rr * r * 0.18} cy={cy + y * r + rr * r * 0.18} r={rr * r * 0.72} fill={lit1 ? '#B8B2A6' : '#272727'} />
            </g>
          );
        })}
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={colors.line} strokeWidth={outline} />
    </g>
  );
};

/** Lunar ground: a black-outlined regolith band with craters; y = surface line. */
export const Ground: React.FC<{x0: number; x1: number; y: number; depth?: number; seed?: number}> = ({x0, x1, y, depth = 260, seed = 1}) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={depth} fill={MOON_MID} stroke={colors.line} strokeWidth={8} />
    {Array.from({length: 7}, (_, i) => {
      const cx = x0 + (x1 - x0) * (0.08 + 0.85 * random(`gx${seed}${i}`));
      const cy = y + 40 + (depth - 90) * random(`gy${seed}${i}`);
      const rx = 30 + 55 * random(`gr${seed}${i}`);
      return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={rx * 0.28} fill="#A9A397" stroke="#8B857A" strokeWidth={4} />;
    })}
  </g>
);

/**
 * A lunar fission reactor in the brand look: reactor vessel with a glowing core and a big umbrella radiator on a mast.
 * (x, y) = centre of the vessel's base; `open` (0–1) unfolds the umbrella; `glow` pulses the core.
 */
export const Reactor: React.FC<{x: number; y: number; scale?: number; open?: number; glow?: number}> = ({x, y, scale = 1, open = 1, glow = 1}) => {
  const frame = useCurrentFrame();
  const pulse = 0.75 + 0.25 * Math.sin(frame / 5);
  const w = 170 * open;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={colors.line} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
      {/* mast + umbrella radiator */}
      <line x1={0} y1={-60} x2={0} y2={-250} fill="none" />
      <path d={`M${-w} -190 Q0 ${-330 - 60 * open} ${w} -190 Z`} fill={colors.paper} />
      {[-0.66, -0.33, 0, 0.33, 0.66].map((k, i) => (
        <line key={i} x1={0} y1={-262 * open + (1 - open) * -250} x2={w * k * 1.35} y2={-190} fill="none" strokeWidth={4} />
      ))}
      <ellipse cx={0} cy={-190} rx={w} ry={22 * open} fill="#CFC9BE" />
      {/* vessel */}
      <rect x={-92} y={-80} width={184} height={118} rx={16} fill={colors.paper} />
      <rect x={-92} y={-80} width={184} height={30} rx={14} fill="#CFC9BE" />
      <circle cx={0} cy={-16} r={36} fill={colors.primary} opacity={0.55 + 0.45 * pulse * glow} />
      <circle cx={0} cy={-16} r={36 + 12 * pulse * glow} fill="none" stroke={FIRE} strokeWidth={5} opacity={0.5 * glow} />
      {/* radiation trefoil */}
      <g transform="translate(0 -16)" strokeWidth={0}>
        {[0, 120, 240].map((a) => (
          <path key={a} d="M0 0 L-9 -22 A24 24 0 0 1 9 -22 Z" fill={colors.line} transform={`rotate(${a}) translate(0 -5)`} />
        ))}
        <circle r={5} fill={colors.line} />
      </g>
      <rect x={-110} y={38} width={220} height={16} rx={6} fill={colors.line} />
    </g>
  );
};

/** A planted flag: pole + waving pennant. (x, y) = foot of the pole. */
export const Flag: React.FC<{x: number; y: number; h?: number; grow?: number; color?: string; wave?: number}> = ({x, y, h = 190, grow = 1, color = colors.primary, wave = 1}) => {
  const frame = useCurrentFrame();
  const hh = h * grow;
  const w1 = 6 * Math.sin(frame / 4) * wave;
  return (
    <g stroke={colors.line} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
      <line x1={x} y1={y} x2={x} y2={y - hh} />
      <path d={`M${x} ${y - hh} Q${x + 40} ${y - hh - 10 + w1} ${x + 90} ${y - hh + 4} L${x + 86} ${y - hh + 36 - w1} Q${x + 40} ${y - hh + 28} ${x} ${y - hh + 44} Z`} fill={color} />
    </g>
  );
};

/** A rocket in the brand look, nose up. (x, y) = centre of the body. `flame` 0–1. */
export const RocketShape: React.FC<{x: number; y: number; scale?: number; rot?: number; flame?: number; payload?: boolean}> = ({x, y, scale = 1, rot = 0, flame = 1, payload = true}) => {
  const frame = useCurrentFrame();
  const fl = flame * (0.8 + 0.2 * Math.sin(frame * 1.7));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} stroke={colors.line} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
      {fl > 0.02 ? (
        <>
          <path d={`M-38 150 Q0 ${150 + 190 * fl} 38 150 Z`} fill={FIRE} />
          <path d={`M-22 150 Q0 ${150 + 120 * fl} 22 150 Z`} fill={SUN} />
        </>
      ) : null}
      {/* fins */}
      <path d="M-56 70 L-110 160 L-56 150 Z" fill={colors.primary} />
      <path d="M56 70 L110 160 L56 150 Z" fill={colors.primary} />
      {/* body */}
      <path d="M-56 150 L-56 -40 Q-56 -150 0 -190 Q56 -150 56 -40 L56 150 Z" fill={colors.paper} />
      <path d="M-56 -40 Q-56 -150 0 -190 Q56 -150 56 -40 Z" fill={colors.primary} />
      <circle cx={0} cy={0} r={26} fill={colors.line} />
      <circle cx={0} cy={0} r={15} fill="#CFC9BE" strokeWidth={0} />
      <rect x={-56} y={70} width={112} height={14} fill={colors.line} />
      {/* reactor capsule on the very tip */}
      {payload ? (
        <g>
          <rect x={-30} y={-258} width={60} height={70} rx={8} fill={colors.primary} />
          <rect x={-30} y={-258} width={60} height={20} rx={8} fill={colors.paper} />
          <g transform="translate(0 -216)" strokeWidth={0}>
            {[0, 120, 240].map((a) => (
              <path key={a} d="M0 0 L-6 -15 A16 16 0 0 1 6 -15 Z" fill={colors.line} transform={`rotate(${a}) translate(0 -3)`} />
            ))}
            <circle r={3.5} fill={colors.line} />
          </g>
        </g>
      ) : null}
    </g>
  );
};

/** A jagged explosion burst (alternating long/short spikes). */
export const Burst: React.FC<{cx: number; cy: number; r: number; spikes?: number; fill?: string; rot?: number}> = ({cx, cy, r, spikes = 14, fill = FIRE, rot = 0}) => {
  const pts = Array.from({length: spikes * 2}, (_, i) => {
    const a = (i / (spikes * 2)) * Math.PI * 2 + rot;
    const rr = i % 2 === 0 ? r : r * (0.55 + 0.1 * random(`b${i}`));
    return `${cx + Math.cos(a) * rr},${cy + Math.sin(a) * rr}`;
  }).join(' ');
  return <polygon points={pts} fill={fill} stroke={colors.line} strokeWidth={7} strokeLinejoin="round" />;
};

export const Earth: React.FC<{cx: number; cy: number; r: number}> = ({cx, cy, r}) => (
  <g stroke={colors.line} strokeWidth={r * 0.1}>
    <circle cx={cx} cy={cy} r={r} fill="#CBD7C5" />
    <path d={`M${cx - r * 0.5} ${cy - r * 0.3} q${r * 0.3} ${-r * 0.4} ${r * 0.6} ${-r * 0.1} q${r * 0.2} ${r * 0.4} ${-r * 0.2} ${r * 0.5} q${-r * 0.3} ${r * 0.2} ${-r * 0.4} ${-r * 0.4} Z`} fill={colors.paper} strokeWidth={0} />
    <path d={`M${cx + r * 0.1} ${cy + r * 0.2} q${r * 0.3} ${-r * 0.1} ${r * 0.45} ${r * 0.15} q${-r * 0.1} ${r * 0.4} ${-r * 0.4} ${r * 0.35} Z`} fill={colors.paper} strokeWidth={0} />
    <circle cx={cx} cy={cy} r={r} fill="none" />
  </g>
);

/** Simple radiation trefoil badge. */
export const Trefoil: React.FC<{cx: number; cy: number; r: number; color?: string}> = ({cx, cy, r, color = colors.line}) => (
  <g transform={`translate(${cx} ${cy})`}>
    <circle r={r} fill={SUN} stroke={colors.line} strokeWidth={r * 0.1} />
    {[0, 120, 240].map((a) => (
      <path key={a} d={`M0 0 L${-r * 0.2} ${-r * 0.55} A${r * 0.58} ${r * 0.58} 0 0 1 ${r * 0.2} ${-r * 0.55} Z`} fill={color} transform={`rotate(${a}) translate(0 ${-r * 0.08})`} />
    ))}
    <circle r={r * 0.12} fill={color} />
  </g>
);

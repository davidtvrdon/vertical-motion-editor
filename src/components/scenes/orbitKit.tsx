/**
 * Drawing kit for the orbit / satellite / launch scenes (data centres in space). Same brand look as spaceKit:
 * flat fills, heavy black outlines, hard shapes, red accents, no blue. All shapes are drawn in art units
 * (see `Art` / `useArt` in spaceKit) and are generic: no real logos, liveries or brand styling.
 */
import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {colors} from '../../brand';
import {FIRE, SUN} from './spaceKit';

export const STEEL = '#C9C6C0';
export const STEEL_DARK = '#9E9A93';
export const PANEL = '#2B2B2B';
export const SEA = '#3A3A3A';

/** Solar wing: a dark panel with a grid; (x, y) = inner edge centre; `dir` = -1 left / 1 right; `open` 0–1 unfolds it. */
const Wing: React.FC<{dir: 1 | -1; open: number; w: number; h: number; dead?: boolean}> = ({dir, open, w, h, dead}) => {
  const ww = w * open;
  const x0 = dir === 1 ? 0 : -ww;
  const cells = 4;
  return (
    <g>
      <line x1={0} y1={0} x2={dir * 14} y2={0} strokeWidth={6} />
      <rect x={x0 + dir * 14} y={-h / 2} width={ww} height={h} fill={dead ? '#555' : PANEL} />
      {ww > 10
        ? Array.from({length: cells - 1}, (_, i) => (
            <line key={i} x1={x0 + dir * 14 + (ww * (i + 1)) / cells} y1={-h / 2} x2={x0 + dir * 14 + (ww * (i + 1)) / cells} y2={h / 2} stroke={dead ? '#777' : '#6B6B6B'} strokeWidth={3} />
          ))
        : null}
      {ww > 10 ? <line x1={x0 + dir * 14} y1={0} x2={x0 + dir * 14 + ww} y2={0} stroke="#6B6B6B" strokeWidth={3} /> : null}
    </g>
  );
};

/**
 * A small compute satellite: a box body with a red band, two solar wings, a dish and a laser port.
 * `state`: ok (paper body, port glows), dead (grey, red X-eyes, smoke), new (bright, white halo).
 */
export const Sat: React.FC<{x: number; y: number; scale?: number; rot?: number; open?: number; state?: 'ok' | 'dead' | 'new'; blink?: number; seed?: number}> = ({
  x,
  y,
  scale = 1,
  rot = 0,
  open = 1,
  state = 'ok',
  blink = 1,
  seed = 0,
}) => {
  const frame = useCurrentFrame();
  const dead = state === 'dead';
  const led = 0.5 + 0.5 * Math.sin(frame / 4 + seed * 1.7);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} stroke={colors.line} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
      {state === 'new' ? <circle r={92} fill="none" stroke={colors.white} strokeWidth={5} opacity={0.5 + 0.4 * led} /> : null}
      <g transform="translate(-40 0)">
        <Wing dir={-1} open={open} w={92} h={50} dead={dead} />
      </g>
      <g transform="translate(40 0)">
        <Wing dir={1} open={open} w={92} h={50} dead={dead} />
      </g>
      <rect x={-40} y={-36} width={80} height={72} rx={6} fill={dead ? STEEL_DARK : colors.paper} />
      <rect x={-40} y={-6} width={80} height={14} fill={dead ? '#6d6d6d' : colors.primary} />
      {/* dish */}
      <path d="M-14 -36 L-22 -58 Q0 -72 22 -58 L14 -36" fill={dead ? STEEL_DARK : STEEL} />
      <line x1={0} y1={-60} x2={0} y2={-74} strokeWidth={4} />
      {/* status light */}
      {dead ? (
        <g strokeWidth={5}>
          <path d="M-22 18 l10 10 m0 -10 l-10 10 M12 18 l10 10 m0 -10 l-10 10" />
        </g>
      ) : (
        <circle cx={0} cy={22} r={8} fill={SUN} opacity={0.35 + 0.65 * led * blink} />
      )}
      {dead
        ? [0, 1, 2].map((i) => {
            const t = ((frame / 30 + i / 3 + random(`sm${seed}${i}`)) % 1 + 1) % 1;
            return <circle key={i} cx={10 + 18 * t + i * 6} cy={-40 - 70 * t} r={10 + 16 * t} fill="#777" opacity={0.7 * (1 - t)} strokeWidth={3} />;
          })
        : null}
    </g>
  );
};

/** A big ground data centre: a long hall with server-rack windows, roof fans and blinking LEDs. (x, y) = centre of the floor line. */
export const DataHall: React.FC<{x: number; y: number; w?: number; h?: number; scale?: number}> = ({x, y, w = 520, h = 260, scale = 1}) => {
  const frame = useCurrentFrame();
  const racks = Math.max(3, Math.round(w / 90));
  const rw = (w - 60) / racks;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={colors.line} strokeWidth={8} strokeLinejoin="round">
      {/* roof fans */}
      {Array.from({length: Math.max(2, racks - 2)}, (_, i) => {
        const fx = -w / 2 + 70 + (i * (w - 140)) / Math.max(1, racks - 3);
        return (
          <g key={i} transform={`translate(${fx} ${-h - 22})`}>
            <rect x={-38} y={-14} width={76} height={36} fill={STEEL} />
            <g transform={`rotate(${frame * 14 + i * 40})`} strokeWidth={5}>
              <line x1={-26} y1={0} x2={26} y2={0} />
              <line x1={0} y1={-12} x2={0} y2={12} />
            </g>
          </g>
        );
      })}
      <rect x={-w / 2} y={-h} width={w} height={h} fill={colors.paper} />
      <rect x={-w / 2} y={-h} width={w} height={34} fill={colors.dark} />
      {Array.from({length: racks}, (_, i) => {
        const rx = -w / 2 + 30 + i * rw;
        return (
          <g key={i}>
            <rect x={rx + 6} y={-h + 60} width={rw - 12} height={h - 90} fill={colors.dark} strokeWidth={5} />
            {[0, 1, 2, 3].map((j) => (
              <circle key={j} cx={rx + rw / 2 + (j % 2 ? 12 : -12)} cy={-h + 90 + j * ((h - 140) / 4)} r={6} fill={(Math.floor(frame / 5) + i + j) % 3 ? colors.primary : SUN} strokeWidth={0} />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** A red laser link between two points; `k` 0–1 draws it in; dashes travel along it. */
export const Laser: React.FC<{x1: number; y1: number; x2: number; y2: number; k?: number; color?: string; width?: number}> = ({x1, y1, x2, y2, k = 1, color = colors.primary, width = 5}) => {
  const frame = useCurrentFrame();
  if (k <= 0.01) return null;
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x1 + (x2 - x1) * k}
      y2={y1 + (y2 - y1) * k}
      stroke={color}
      strokeWidth={width}
      strokeDasharray="14 10"
      strokeDashoffset={-frame * 2}
      strokeLinecap="round"
    />
  );
};

/** A generic reusable booster (white body, black interstage, grid fins, landing legs). (x, y) = centre of the body; `legs` 0–1 deploys them. */
export const Booster: React.FC<{x: number; y: number; scale?: number; rot?: number; flame?: number; legs?: number; down?: boolean}> = ({x, y, scale = 1, rot = 0, flame = 0, legs = 0, down = false}) => {
  const frame = useCurrentFrame();
  const fl = flame * (0.8 + 0.2 * Math.sin(frame * 1.9));
  const a = 12 + 48 * legs; // leg angle from the body
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`} stroke={colors.line} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
      {fl > 0.02 ? (
        <>
          <path d={`M-30 230 Q0 ${230 + (down ? 120 : 200) * fl} 30 230 Z`} fill={FIRE} />
          <path d={`M-16 230 Q0 ${230 + (down ? 70 : 130) * fl} 16 230 Z`} fill={SUN} />
        </>
      ) : null}
      {/* legs */}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 40} 150) rotate(${d * a})`}>
          <line x1={0} y1={0} x2={0} y2={110} strokeWidth={12} />
          <line x1={-14 * d} y1={110} x2={14 * d} y2={110} strokeWidth={10} />
        </g>
      ))}
      <rect x={-40} y={-230} width={80} height={440} rx={8} fill={colors.white} />
      <rect x={-40} y={-230} width={80} height={46} fill={colors.dark} />
      <rect x={-40} y={150} width={80} height={60} fill={STEEL} />
      <rect x={-40} y={40} width={80} height={14} fill={colors.primary} />
      {/* grid fins */}
      {[-1, 1].map((d) => (
        <rect key={d} x={d === 1 ? 40 : -70} y={-200} width={30} height={34} fill={STEEL} strokeWidth={5} />
      ))}
      <path d="M-30 210 L-36 232 L36 232 L30 210 Z" fill={colors.dark} />
    </g>
  );
};

/** A tall stainless super-heavy launcher (generic): steel body, flaps, flame. (x, y) = centre. */
export const HeavyRocket: React.FC<{x: number; y: number; scale?: number; flame?: number}> = ({x, y, scale = 1, flame = 0}) => {
  const frame = useCurrentFrame();
  const fl = flame * (0.8 + 0.2 * Math.sin(frame * 1.6));
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={colors.line} strokeWidth={7} strokeLinejoin="round">
      {fl > 0.02 ? (
        <>
          <path d={`M-50 300 Q0 ${300 + 230 * fl} 50 300 Z`} fill={FIRE} />
          <path d={`M-28 300 Q0 ${300 + 150 * fl} 28 300 Z`} fill={SUN} />
        </>
      ) : null}
      <path d="M-50 300 L-50 -180 Q-50 -290 0 -320 Q50 -290 50 -180 L50 300 Z" fill={STEEL} />
      <line x1={-50} y1={30} x2={50} y2={30} />
      <path d="M-50 -170 L-82 -120 L-50 -110 Z M50 -170 L82 -120 L50 -110 Z" fill={STEEL_DARK} />
      <path d="M-50 230 L-86 300 L-50 300 Z M50 230 L86 300 L50 300 Z" fill={STEEL_DARK} />
      <rect x={-50} y={-30} width={100} height={14} fill={colors.primary} />
    </g>
  );
};

/** A large Earth limb at the bottom of the frame: a curved horizon with atmosphere band. */
export const EarthLimb: React.FC<{y: number; r?: number; glow?: number}> = ({y, r = 1400, glow = 0}) => (
  <g>
    <circle cx={500} cy={y + r} r={r + 26} fill={glow > 0 ? FIRE : colors.paper} opacity={glow > 0 ? 0.35 + 0.4 * glow : 0.18} />
    <circle cx={500} cy={y + r} r={r} fill="#CBD7C5" stroke={colors.line} strokeWidth={9} />
    <path d={`M120 ${y + 70} q120 -40 230 0 q60 40 -40 70 q-130 20 -190 -70 Z`} fill={colors.paper} />
    <path d={`M620 ${y + 40} q140 -20 220 30 q-30 60 -150 40 Z`} fill={colors.paper} />
  </g>
);

/** Deterministic swarm positions in an ellipse (cx, cy, rx, ry) for n satellites. */
export const swarmPoints = (n: number, cx: number, cy: number, rx: number, ry: number, seed = 'sw') =>
  Array.from({length: n}, (_, i) => {
    const a = i * 2.39996 + random(`${seed}a${i}`) * 0.4; // golden-angle spread
    const rr = Math.sqrt((i + 0.5) / n);
    return {x: cx + Math.cos(a) * rx * rr, y: cy + Math.sin(a) * ry * rr};
  });

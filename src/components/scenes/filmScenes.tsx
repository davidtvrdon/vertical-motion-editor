/**
 * AI-filmmaking scenes (drawn in code, brand look): the mistakes and the workflow behind an AI film.
 * Built for the "How AI films are made" shorts; reusable for any photo / video / generator topic.
 */
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../brand';
import {clamp} from '../../lib/anim';
import type {Base} from './common';
import {SceneBg} from './common';
import {Art, INK, OUT, Tag, useRamp} from './spaceKit';

const SW = 12; // outline width in art units
const SHADOW = 'rgba(0,0,0,0.92)';

/** A hand-drawn loop that draws itself in (p 0→1), with a little edge boil. */
const Loop: React.FC<{cx: number; cy: number; rx: number; ry: number; p: number; color?: string; width?: number}> = ({cx, cy, rx, ry, p, color = colors.primary, width = 14}) => {
  const frame = useCurrentFrame();
  const boil = Math.floor(frame / 3);
  const pts = Array.from({length: 44}, (_, i) => {
    const a = (i / 40) * Math.PI * 2 - Math.PI / 2;
    const wob = 1 + 0.035 * Math.sin(i * 2.3 + boil) + i * 0.002;
    return `${cx + Math.cos(a) * rx * wob},${cy + Math.sin(a) * ry * wob}`;
  });
  const d = `M${pts.join(' L')}`;
  const len = 2 * Math.PI * Math.max(rx, ry) * 1.15;
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />;
};

/** A simple standing person (head, red shirt, trousers, shoes), feet at y = top + 820. */
const Person: React.FC<{x: number; top: number; ghost?: boolean}> = ({x, top, ghost}) => {
  const st = ghost ? {fill: 'none', stroke: colors.line, strokeWidth: 7, strokeDasharray: '18 14'} : {stroke: colors.line, strokeWidth: 9};
  const f = (c: string) => (ghost ? 'none' : c);
  return (
    <g>
      {/* legs + shoes */}
      <path d={`M${x - 78},${top + 470} L${x - 92},${top + 790} L${x - 22},${top + 790} L${x - 8},${top + 520} L${x + 8},${top + 520} L${x + 22},${top + 790} L${x + 92},${top + 790} L${x + 78},${top + 470} Z`} {...st} fill={f(INK)} />
      <path d={`M${x - 104},${top + 790} h88 v34 h-110 Z M${x + 16},${top + 790} h88 l22 34 h-110 Z`} {...st} fill={f(colors.white)} />
      {ghost ? null : (
        <>
          {/* torso + arms */}
          <path d={`M${x - 112},${top + 210} Q${x},${top + 180} ${x + 112},${top + 210} L${x + 96},${top + 480} L${x - 96},${top + 480} Z`} {...st} fill={colors.primary} />
          <path d={`M${x - 110},${top + 220} L${x - 150},${top + 440} M${x + 110},${top + 220} L${x + 150},${top + 440}`} stroke={colors.line} strokeWidth={34} strokeLinecap="round" />
          <path d={`M${x - 110},${top + 220} L${x - 150},${top + 440} M${x + 110},${top + 220} L${x + 150},${top + 440}`} stroke={colors.primary} strokeWidth={18} strokeLinecap="round" />
          {/* head */}
          <circle cx={x} cy={top + 110} r={80} {...st} fill="#E9C9A8" />
          <path d={`M${x - 82},${top + 100} Q${x - 70},${top + 18} ${x},${top + 26} Q${x + 74},${top + 20} ${x + 82},${top + 96} Q${x + 30},${top + 60} ${x - 82},${top + 100} Z`} fill={INK} />
          <circle cx={x - 28} cy={top + 120} r={8} fill={INK} />
          <circle cx={x + 28} cy={top + 120} r={8} fill={INK} />
          <path d={`M${x - 26},${top + 156} Q${x},${top + 176} ${x + 26},${top + 156}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/**
 * CroppedPhoto: a phone takes a "nice photo" of a person (shutter flash), but the frame cuts them at the shins.
 * The missing legs appear as a dashed ghost below the phone, a red loop circles the cut and the verdict lands.
 * "Everyone can take a nice photo, but not everyone sees what is missing" → the eye for the craft.
 */
export const CroppedPhoto: React.FC<Base & {title?: string; label?: string}> = ({title = 'Nice photo', label = 'feet cut off', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const VW = 820;
  const VH = 1260;
  const cx = VW / 2;
  const enter = r(0, 0.14);
  const flash = interpolate(frame, [dur * 0.16, dur * 0.19, dur * 0.3], [0, 1, 0], clamp);
  const ghost = r(0.36, 0.5);
  const loop = r(0.48, 0.64);
  const verdict = r(0.62, 0.72);
  const titleK = r(0.2, 0.3);
  const ph = {x: cx - 230, y: 120, w: 460, h: 780};
  const sc = {x: ph.x + 24, y: ph.y + 54, w: ph.w - 48, h: ph.h - 110};
  const personTop = sc.y + 60;
  const below = ph.y + ph.h; // the ghost legs continue under the phone
  const dy = (1 - enter) * 160;
  return (
    <SceneBg tone="paper">
      <Art vw={VW} vh={VH}>
        <defs>
          <clipPath id="cp-screen">
            <rect x={sc.x} y={sc.y} width={sc.w} height={sc.h} rx={18} />
          </clipPath>
          <clipPath id="cp-below">
            <rect x={0} y={below + 4} width={VW} height={VH} />
          </clipPath>
        </defs>
        <g transform={`translate(0 ${dy})`} opacity={Math.min(1, enter * 2)}>
          {/* phone body with hard shadow */}
          <rect x={ph.x + 22} y={ph.y + 22} width={ph.w} height={ph.h} rx={60} fill={SHADOW} />
          <rect x={ph.x} y={ph.y} width={ph.w} height={ph.h} rx={60} fill={INK} stroke={colors.line} strokeWidth={SW} />
          <rect x={sc.x} y={sc.y} width={sc.w} height={sc.h} rx={18} fill="#EFE7DA" />
          <g clipPath="url(#cp-screen)">
            <rect x={sc.x} y={sc.y + sc.h * 0.7} width={sc.w} height={sc.h} fill="#D9CDBB" />
            <Person x={cx} top={personTop} />
            <rect x={sc.x} y={sc.y} width={sc.w} height={sc.h} fill={colors.white} opacity={flash} />
          </g>
          {/* camera notch + shutter button */}
          <rect x={cx - 40} y={ph.y + 20} width={80} height={16} rx={8} fill="#333" />
          <circle cx={cx} cy={ph.y + ph.h - 28} r={17} fill={colors.white} stroke={colors.line} strokeWidth={6} />
          {/* the part of the person the frame cut off */}
          <g opacity={ghost} clipPath="url(#cp-below)">
            <g transform={`translate(0 ${(1 - ghost) * -40})`}>
              <Person x={cx} top={personTop} ghost />
            </g>
          </g>
          <Loop cx={cx} cy={below + 40} rx={220} ry={150} p={loop} />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={cx} y={52} k={titleK} color="white" size={70}>
        {title}
      </Tag>
      <Tag vw={VW} vh={VH} x={cx + 40} y={1190} k={verdict} color="primary" size={80} tilt={-3}>
        {label}
      </Tag>
    </SceneBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/**
 * CarGlitch: a car drives in (side view), the driver sits in the window — and their legs poke straight out
 * through the door, the classic AI-video physics error. The legs jitter (RGB glitch), a red loop circles them
 * and the verdict lands. "His legs stuck out of the window through the car body."
 */
export const CarGlitch: React.FC<Base & {title?: string; label?: string}> = ({title = 'AI video', label = 'legs through the car', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const VW = 880;
  const VH = 1000;
  const drive = r(0, 0.22);
  const legs = r(0.24, 0.36);
  const loop = r(0.42, 0.58);
  const verdict = r(0.56, 0.66);
  const titleK = r(0.12, 0.22);
  const x0 = (1 - drive) * -900;
  const bob = Math.sin(frame / 3) * 3;
  const glitch = legs > 0.5 && Math.floor(frame / 2) % 4 === 0 ? 1 : 0;
  const spin = frame * 14;
  const cy = 470; // car body centre line
  const Wheel: React.FC<{x: number}> = ({x}) => (
    <g transform={`translate(${x} ${cy + 120}) rotate(${spin})`}>
      <circle r={78} fill={INK} stroke={colors.line} strokeWidth={SW} />
      <circle r={36} fill={colors.paper} stroke={colors.line} strokeWidth={8} />
      <path d="M-36,0 L36,0 M0,-36 L0,36" stroke={colors.line} strokeWidth={8} />
    </g>
  );
  const Legs: React.FC<{dx?: number; color?: string; op?: number}> = ({dx = 0, color = INK, op = 1}) => (
    <g opacity={op} transform={`translate(${dx} 0)`}>
      {/* two legs go straight down through the closed door and the floor and dangle under the car */}
      <path d={`M372,${cy - 40} L436,${cy - 40} L428,${cy + 214} L364,${cy + 214} Z`} fill={color} stroke={colors.line} strokeWidth={9} />
      <path d={`M452,${cy - 40} L516,${cy - 40} L540,${cy + 214} L476,${cy + 214} Z`} fill={color} stroke={colors.line} strokeWidth={9} />
      <path d={`M352,${cy + 210} h86 v36 h-104 Z M470,${cy + 210} h86 l20 36 h-106 Z`} fill={colors.white} stroke={colors.line} strokeWidth={8} />
    </g>
  );
  const legOut = interpolate(legs, [0, 1], [-140, 0]);
  return (
    <SceneBg tone="paper">
      <Art vw={VW} vh={VH}>
        <defs>
          <clipPath id="cg-out">
            <rect x={0} y={0} width={VW} height={VH} />
          </clipPath>
        </defs>
        {/* road */}
        <rect x={-200} y={cy + 196} width={VW + 400} height={16} fill={colors.line} />
        {Array.from({length: 7}, (_, i) => (
          <rect key={i} x={((i * 170 - frame * 9 * (1 - drive * 0.85)) % 1190) - 140} y={cy + 240} width={90} height={12} fill={colors.line} opacity={0.5} />
        ))}
        <g transform={`translate(${x0} ${bob})`}>
          {/* shadow + body */}
          <path d={`M90,${cy + 130} L90,${cy - 20} Q100,${cy - 70} 170,${cy - 80} L250,${cy - 90} L330,${cy - 220} Q350,${cy - 240} 390,${cy - 240} L600,${cy - 240} Q640,${cy - 240} 660,${cy - 210} L740,${cy - 90} L800,${cy - 80} Q840,${cy - 70} 840,${cy - 20} L840,${cy + 130} Z`} fill={SHADOW} transform="translate(20 20)" />
          <path d={`M90,${cy + 130} L90,${cy - 20} Q100,${cy - 70} 170,${cy - 80} L250,${cy - 90} L330,${cy - 220} Q350,${cy - 240} 390,${cy - 240} L600,${cy - 240} Q640,${cy - 240} 660,${cy - 210} L740,${cy - 90} L800,${cy - 80} Q840,${cy - 70} 840,${cy - 20} L840,${cy + 130} Z`} fill={colors.primary} stroke={colors.line} strokeWidth={SW} />
          {/* windows */}
          <path d={`M300,${cy - 92} L362,${cy - 205} L470,${cy - 205} L470,${cy - 92} Z`} fill="#EFE7DA" stroke={colors.line} strokeWidth={9} />
          <path d={`M500,${cy - 92} L500,${cy - 205} L610,${cy - 205} L690,${cy - 92} Z`} fill="#EFE7DA" stroke={colors.line} strokeWidth={9} />
          {/* driver: head + shoulders in the front window */}
          <g clipPath="url(#cg-out)">
            <path d={`M372,${cy - 92} Q380,${cy - 140} 420,${cy - 140} Q458,${cy - 140} 464,${cy - 92} Z`} fill={colors.white} stroke={colors.line} strokeWidth={7} />
            <circle cx={418} cy={cy - 165} r={30} fill="#E9C9A8" stroke={colors.line} strokeWidth={7} />
            <path d={`M388,${cy - 170} Q392,${cy - 200} 418,${cy - 198} Q446,${cy - 200} 448,${cy - 172} Q420,${cy - 186} 388,${cy - 170} Z`} fill={INK} />
          </g>
          {/* door seam + handle */}
          <path d={`M480,${cy - 92} L480,${cy + 120} M300,${cy - 92} L300,${cy + 120}`} stroke={colors.line} strokeWidth={7} />
          <rect x={410} y={cy - 50} width={50} height={14} rx={7} fill={colors.line} />
          {/* the impossible legs */}
          <g transform={`translate(0 ${legOut})`} opacity={legs}>
            {glitch ? <Legs dx={-10} color="#2ECCFA" op={0.7} /> : null}
            {glitch ? <Legs dx={10} color={colors.primary} op={0.7} /> : null}
            <Legs />
          </g>
          <Wheel x={230} />
          <Wheel x={700} />
          <Loop cx={455} cy={cy + 120} rx={190} ry={160} p={loop} />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={VW / 2} y={70} k={titleK} color="white" size={70}>
        {title}
      </Tag>
      <Tag vw={VW} vh={VH} x={VW / 2} y={cy + 400} k={verdict} color="primary" size={76} tilt={-3}>
        {label}
      </Tag>
    </SceneBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
const RefIcon: React.FC<{kind: number}> = ({kind}) => {
  if (kind === 0)
    // a street with shops: three facades with striped awnings
    return (
      <g>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${-96 + i * 64} 0)`}>
            <rect x={0} y={-58} width={60} height={110} fill={i === 1 ? colors.white : '#E7DCCB'} stroke={colors.line} strokeWidth={6} />
            <path d="M-4,-20 h68 l-6,18 h-56 Z" fill={colors.primary} stroke={colors.line} strokeWidth={5} />
            <rect x={14} y={10} width={32} height={42} fill={INK} />
          </g>
        ))}
      </g>
    );
  if (kind === 1)
    // characters: two figures
    return (
      <g>
        {[-36, 36].map((x, i) => (
          <g key={i} transform={`translate(${x} 0)`}>
            <circle cy={-34} r={22} fill="#E9C9A8" stroke={colors.line} strokeWidth={6} />
            <path d="M-30,52 L-26,-6 Q0,-16 26,-6 L30,52 Z" fill={i ? colors.primary : INK} stroke={colors.line} strokeWidth={6} />
          </g>
        ))}
      </g>
    );
  // a guitar
  return (
    <g transform="rotate(-35)">
      <rect x={-8} y={-88} width={16} height={84} fill={INK} stroke={colors.line} strokeWidth={5} />
      <circle cy={10} r={30} fill={colors.primary} stroke={colors.line} strokeWidth={6} />
      <circle cy={52} r={38} fill={colors.primary} stroke={colors.line} strokeWidth={6} />
      <circle cy={22} r={10} fill={INK} />
    </g>
  );
};

/**
 * RefsToScene: reference images (a street, the characters, a prop) drop in as cards, slide down into the
 * generator, a progress bar fills, and a film strip of several shots rolls out with the scene length.
 * "You give it reference images … and write the whole 30 seconds."
 */
export const RefsToScene: React.FC<Base & {refs?: string[]; engine?: string; result?: string}> = ({refs = ['Ulica', 'Postavy', 'Gitara'], engine = 'Video model', result = '30 s · several shots', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const VW = 800;
  const VH = 980;
  const box = {x: 130, y: 400, w: 540, h: 190};
  const fill = r(0.42, 0.66);
  const strip = r(0.64, 0.8);
  const resK = r(0.76, 0.86);
  const engK = r(0.18, 0.3);
  return (
    <SceneBg tone="paper">
      <Art vw={VW} vh={VH}>
        {/* generator box */}
        <g opacity={Math.min(1, engK * 2)} transform={`translate(0 ${(1 - engK) * 40})`}>
          <rect x={box.x + 18} y={box.y + 18} width={box.w} height={box.h} rx={26} fill={SHADOW} />
          <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={26} fill={INK} stroke={colors.line} strokeWidth={SW} />
          <rect x={box.x + 40} y={box.y + box.h - 52} width={box.w - 80} height={22} rx={11} fill="#333" />
          <rect x={box.x + 40} y={box.y + box.h - 52} width={(box.w - 80) * fill} height={22} rx={11} fill={colors.primary} />
        </g>
        {refs.slice(0, 3).map((_, i) => {
          const k = r(0.02 + i * 0.07, 0.14 + i * 0.07);
          const into = r(0.36 + i * 0.03, 0.5 + i * 0.03);
          const cx = 140 + i * 260;
          const x = interpolate(into, [0, 1], [cx, VW / 2]);
          const y = interpolate(into, [0, 1], [170, box.y + 60]);
          const s = interpolate(into, [0, 1], [1, 0.25]) * (0.6 + 0.4 * k);
          return (
            <g key={i} opacity={k * (1 - into * 0.95)} transform={`translate(${x} ${y + (1 - k) * -120}) rotate(${(i - 1) * 5 * (1 - into)}) scale(${s})`}>
              <rect x={-112} y={-112} width={240} height={240} rx={18} fill={SHADOW} />
              <rect x={-124} y={-124} width={240} height={240} rx={18} fill={colors.white} stroke={colors.line} strokeWidth={SW} />
              <g transform="translate(-4 -14)">
                <RefIcon kind={i} />
              </g>
            </g>
          );
        })}
        {/* film strip with shots coming out */}
        <g opacity={strip} transform={`translate(${(1 - strip) * -300} 0)`}>
          <rect x={0} y={650} width={800} height={220} fill={INK} stroke={colors.line} strokeWidth={SW} />
          {Array.from({length: 18}, (_, i) => (
            <g key={i}>
              <rect x={12 + i * 44} y={662} width={24} height={16} rx={3} fill={colors.paper} />
              <rect x={12 + i * 44} y={842} width={24} height={16} rx={3} fill={colors.paper} />
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${22 + i * 192} 692)`}>
              <rect width={180} height={138} fill={i % 2 ? '#E7DCCB' : '#EFE7DA'} />
              <g transform={`translate(90 ${i === 3 ? 74 : 80}) scale(${[0.55, 0.8, 0.5, 1.15][i]})`}>
                <RefIcon kind={[0, 1, 2, 1][i]} />
              </g>
            </g>
          ))}
        </g>
      </Art>
      {refs.slice(0, 3).map((t, i) => {
        const k = r(0.06 + i * 0.07, 0.16 + i * 0.07);
        const gone = r(0.36 + i * 0.03, 0.44 + i * 0.03);
        return (
          <Tag key={i} vw={VW} vh={VH} x={140 + i * 260} y={320} k={k * (1 - gone)} color="white" size={50}>
            {t}
          </Tag>
        );
      })}
      <Tag vw={VW} vh={VH} x={VW / 2} y={box.y + 70} k={engK} color="primary" size={66}>
        {engine}
      </Tag>
      <Tag vw={VW} vh={VH} x={VW / 2} y={935} k={resK} color="dark" size={64}>
        {result}
      </Tag>
    </SceneBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** Flame tongue shape, flickering with the frame. */
const Flame: React.FC<{x: number; y: number; h: number; k: number; seed: number}> = ({x, y, h, k, seed}) => {
  const frame = useCurrentFrame();
  const f = 1 + 0.18 * Math.sin(frame * 0.9 + seed * 2.1) + 0.08 * Math.sin(frame * 1.7 + seed);
  const H = h * k * f;
  const W = h * 0.42 * k;
  const sway = Math.sin(frame * 0.5 + seed) * W * 0.25;
  return (
    <g>
      <path d={`M${x - W},${y} Q${x - W * 1.1},${y - H * 0.5} ${x + sway},${y - H} Q${x + W * 1.1},${y - H * 0.5} ${x + W},${y} Z`} fill="#F08A2B" stroke={colors.line} strokeWidth={7} />
      <path d={`M${x - W * 0.5},${y} Q${x - W * 0.5},${y - H * 0.35} ${x + sway * 0.6},${y - H * 0.62} Q${x + W * 0.5},${y - H * 0.35} ${x + W * 0.5},${y} Z`} fill="#F2C14E" />
    </g>
  );
};

/**
 * BurningCash: a banknote with the amount lands, catches fire at the bottom edge, the flames eat it up
 * while a counter drops to zero, then a stamp lands ("better given to charity"). For "burning money".
 */
export const BurningCash: React.FC<Base & {amount?: string; label?: string; stamp?: string}> = ({amount = '$1,000', label = 'credits', stamp = 'burning money', durationInFrames: dur}) => {
  const r = useRamp(dur);
  const VW = 820;
  const VH = 900;
  const enter = r(0, 0.14);
  const fire = r(0.26, 0.38);
  const burn = r(0.32, 0.82);
  const stampK = r(0.62, 0.72);
  const note = {x: 50, y: 210, w: 720, h: 400};
  const top = note.y + note.h - note.h * burn * 0.94; // burnt line moving up from the bottom
  const visibleH = Math.max(0, top - note.y);
  return (
    <SceneBg tone="paper">
      <Art vw={VW} vh={VH}>
        <defs>
          <clipPath id="bc-note">
            <rect x={-200} y={-200} width={VW + 400} height={top + 200} />
          </clipPath>
        </defs>
        <g transform={`translate(0 ${(1 - enter) * -260}) rotate(${-4 + (1 - enter) * 10} ${VW / 2} ${note.y + note.h / 2})`} opacity={Math.min(1, enter * 2)}>
          <g clipPath="url(#bc-note)">
            <rect x={note.x + 20} y={note.y + 20} width={note.w} height={note.h} rx={18} fill={SHADOW} />
            <rect x={note.x} y={note.y} width={note.w} height={note.h} rx={18} fill="#CFE3C4" stroke={colors.line} strokeWidth={SW} />
            <rect x={note.x + 26} y={note.y + 26} width={note.w - 52} height={note.h - 52} rx={10} fill="none" stroke={colors.line} strokeWidth={5} strokeDasharray="14 10" />
            <circle cx={note.x + note.w / 2} cy={note.y + note.h / 2} r={98} fill={colors.white} stroke={colors.line} strokeWidth={8} />
            <text x={note.x + note.w / 2} y={note.y + note.h / 2 + 34} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={100} fill={colors.line}>€</text>
            <text x={note.x + 50} y={note.y + 90} fontFamily="Inter, sans-serif" fontWeight={900} fontSize={60} fill={colors.line}>{amount}</text>
          </g>
          {/* charred edge + flames along the burning line */}
          {visibleH > 4 && fire > 0 ? (
            <g>
              <rect x={note.x} y={top - 10} width={note.w} height={20} fill={INK} opacity={Math.min(1, burn * 4)} />
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Flame key={i} x={note.x + 50 + i * 108} y={top + 6} h={110 + (i % 3) * 30} k={fire * (1 - r(0.8, 0.9))} seed={i} />
              ))}
            </g>
          ) : null}
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={VW / 2} y={70} k={enter} color="white" size={64}>
        {label}
      </Tag>
      <Tag vw={VW} vh={VH} x={VW / 2} y={720} k={stampK} color="primary" size={80} tilt={-4}>
        {stamp}
      </Tag>
    </SceneBg>
  );
};

export const FILM_SCENES = {CroppedPhoto, CarGlitch, RefsToScene, BurningCash};
export {OUT};

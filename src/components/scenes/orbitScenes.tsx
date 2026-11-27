/**
 * Orbital data-centre scenes: drawn in code in the brand look (flat fills, heavy black outlines,
 * hard shadows). Satellites with solar wings, the Sun baking them, why vacuum doesn't cool, radiator areas, a football-pitch
 * radiator, a hatchback vs a sports car, a denied building permit, one big box breaking into a swarm, a growing satellite shell, a
 * booster landing on a ship, launch cadence, a low orbit with ground stations, and a latency race.
 */
import React from 'react';
import {Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {colors, LOCALE} from '../../brand';
import {clamp} from '../../lib/anim';
import type {Base} from './common';
import {Art, Burst, Earth, FIRE, INK, OUT, SpaceBg, SUN, Tag, useRamp} from './spaceKit';

const VW = 1000;
const VH = 1100;
const PAPER_BG = '#ECE7DD';
const BACK = (k = 1.8) => Easing.out(Easing.back(k));
const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const k = Math.max(0, Math.min(1, t));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',')})`;
};

const Paper: React.FC<{children?: React.ReactNode; bg?: string}> = ({children, bg = PAPER_BG}) => (
  <div style={{position: 'absolute', inset: 0, background: bg, overflow: 'hidden'}}>{children}</div>
);

/** A small satellite: body + two solar wings. (x, y) = centre. `heat` 0–1 turns the body red. */
export const Sat: React.FC<{x: number; y: number; s?: number; rot?: number; heat?: number; body?: string; glow?: number}> = ({x, y, s = 1, rot = 0, heat = 0, body = colors.paper, glow = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke={colors.line} strokeWidth={6} strokeLinejoin="round">
    <line x1={-120} y1={0} x2={120} y2={0} strokeWidth={6} />
    {[-1, 1].map((d) => (
      <g key={d}>
        <rect x={d < 0 ? -200 : 80} y={-34} width={120} height={68} fill={INK} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={(d < 0 ? -200 : 80) + 40 * (i + 1)} y1={-34} x2={(d < 0 ? -200 : 80) + 40 * (i + 1)} y2={34} stroke="#555" strokeWidth={3} />
        ))}
        <line x1={d < 0 ? -200 : 80} y1={0} x2={d < 0 ? -80 : 200} y2={0} stroke="#555" strokeWidth={3} />
      </g>
    ))}
    <rect x={-46} y={-52} width={92} height={104} rx={10} fill={heat > 0 ? mix('#F4F1EC', '#D3483D', heat) : body} />
    <rect x={-46} y={-52} width={92} height={22} rx={8} fill={colors.line} strokeWidth={0} opacity={0.85} />
    {glow > 0 ? <circle cx={0} cy={12} r={14} fill={colors.primary} opacity={glow} strokeWidth={0} /> : null}
  </g>
);

const Laptop: React.FC<{x: number; y: number; s?: number; hot?: number}> = ({x, y, s = 1, hot = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={colors.line} strokeWidth={7} strokeLinejoin="round">
    <rect x={-110} y={-150} width={220} height={140} rx={10} fill={INK} />
    <rect x={-92} y={-134} width={184} height={108} rx={4} fill={mix('#5A6B7A', '#D3483D', hot)} strokeWidth={0} />
    <path d="M-140 -6 L140 -6 L160 20 L-160 20 Z" fill={colors.paper} />
  </g>
);

const HeatWaves: React.FC<{x: number; y: number; k: number; n?: number; color?: string; up?: number}> = ({x, y, k, n = 3, color = FIRE, up = 1}) => {
  const frame = useCurrentFrame();
  if (k <= 0) return null;
  return (
    <g fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={k}>
      {Array.from({length: n}, (_, i) => {
        const ox = (i - (n - 1) / 2) * 46;
        const t = ((frame / 18 + i * 0.37) % 1) * up;
        return <path key={i} d={`M${x + ox} ${y - t * 90} q14 -22 0 -44 q-14 -22 0 -44`} opacity={1 - t * 0.7} />;
      })}
    </g>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** SunBake: the Sun on the left fires rays at a satellite; its body heats paper → red, heat waves rise, a temperature tag climbs. */
export const SunBake: React.FC<Base & {label?: string; temp?: number; unit?: string}> = ({label = 'The Sun bakes it', temp = 120, unit = ' °C', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const enter = r(0, 0.18);
  const rays = r(0.12, 0.4);
  const heat = r(0.25, 0.7);
  const t = Math.round(interpolate(heat, [0, 1], [20, temp]));
  return (
    <SpaceBg stars={60}>
      <Art vw={VW} vh={VH}>
        <g transform={`translate(${-80 + (1 - enter) * -200} 300)`}>
          <Burst cx={0} cy={0} r={250} spikes={16} fill={SUN} rot={frame / 60} />
          <circle cx={0} cy={0} r={150} fill={FIRE} stroke={colors.line} strokeWidth={8} />
        </g>
        {[0, 1, 2, 3, 4].map((i) => {
          const y0 = 180 + i * 60;
          const p = Math.max(0, Math.min(1, rays * 1.4 - i * 0.08));
          const x1 = 180 + p * 380;
          const y1 = y0 + p * (560 - y0) * 0.9;
          return <line key={i} x1={180} y1={y0} x2={x1} y2={y1} stroke={SUN} strokeWidth={14} strokeLinecap="round" strokeDasharray="40 26" strokeDashoffset={-frame * 6} opacity={p > 0 ? 1 : 0} />;
        })}
        <Sat x={600} y={640} s={2.1} rot={-12} heat={heat} />
        <HeatWaves x={600} y={470} k={heat} n={3} />
      </Art>
      <Tag vw={VW} vh={VH} x={600} y={930} k={r(0.3, 0.45, BACK())} color="primary" size={140}>{`+${t}${unit}`}</Tag>
      <Tag vw={VW} vh={VH} x={620} y={110} k={r(0.55, 0.7, BACK())} color="white" size={78} tilt={-3}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/**
 * NoAirCooling: two panels. Top "On Earth": air molecules bounce off a hot pot and carry the heat away, the pot cools.
 * Bottom "In space": vacuum, no molecules, the chip stays red-hot although the tag says −270 °C outside.
 */
export const NoAirCooling: React.FC<Base & {top?: string; bottom?: string; outside?: string; verdict?: string}> = ({
  top = 'On Earth',
  bottom = 'In space',
  outside = '−270 °C',
  verdict = 'no cooling',
  durationInFrames: dur,
}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const enterTop = r(0, 0.15);
  const enterBot = r(0.3, 0.45);
  const cool = r(0.1, 0.55);
  const H = 520;
  return (
    <div style={{position: 'absolute', inset: 0, background: PAPER_BG, overflow: 'hidden'}}>
      <Art vw={VW} vh={VH}>
        {/* top: Earth, air */}
        <g opacity={enterTop}>
          <rect x={0} y={0} width={VW} height={H} rx={24} fill="#DCE4E8" stroke={colors.line} strokeWidth={8} />
          {Array.from({length: 26}, (_, i) => {
            const bx = 60 + random(`ax${i}`) * 880;
            const by = 40 + random(`ay${i}`) * 440;
            const vx = (random(`avx${i}`) - 0.5) * 9;
            const vy = (random(`avy${i}`) - 0.5) * 9;
            const x = 40 + ((((bx + vx * frame - 40) % 920) + 920) % 920);
            const y = 30 + ((((by + vy * frame - 30) % 460) + 460) % 460);
            const nearPot = Math.hypot(x - 500, y - 330) < 210;
            return <circle key={i} cx={x} cy={y} r={17} fill={nearPot ? FIRE : colors.paper} stroke={colors.line} strokeWidth={4} />;
          })}
          {/* pot */}
          <g stroke={colors.line} strokeWidth={8} strokeLinejoin="round">
            <path d="M380 290 L620 290 L600 440 L400 440 Z" fill={mix('#D3483D', '#9A9A9A', cool)} />
            <rect x={360} y={270} width={280} height={30} rx={10} fill={colors.line} />
            <line x1={340} y1={320} x2={380} y2={320} />
            <line x1={620} y1={320} x2={660} y2={320} />
          </g>
          <HeatWaves x={500} y={250} k={1 - cool} n={3} color={FIRE} />
        </g>
        {/* bottom: vacuum */}
        <g opacity={enterBot} transform={`translate(0 ${(1 - enterBot) * 40})`}>
          <rect x={0} y={H + 60} width={VW} height={H} rx={24} fill={INK} stroke={colors.line} strokeWidth={8} />
          {Array.from({length: 30}, (_, i) => (
            <circle key={i} cx={30 + random(`vs${i}`) * 940} cy={H + 80 + random(`vt${i}`) * 480} r={2 + random(`vr${i}`) * 3} fill={colors.paper} opacity={0.4 + 0.5 * Math.abs(Math.sin(frame / 9 + i))} />
          ))}
          {/* chip */}
          <g transform={`translate(500 ${H + 60 + 290})`} stroke={colors.line} strokeWidth={8}>
            {[-60, -20, 20, 60].map((o) => (
              <g key={o}>
                <line x1={o} y1={-120} x2={o} y2={-95} />
                <line x1={o} y1={95} x2={o} y2={120} />
                <line x1={-120} y1={o} x2={-95} y2={o} />
                <line x1={95} y1={o} x2={120} y2={o} />
              </g>
            ))}
            <rect x={-95} y={-95} width={190} height={190} rx={16} fill={colors.primary} opacity={0.8 + 0.2 * Math.sin(frame / 4)} />
            <rect x={-50} y={-50} width={100} height={100} rx={8} fill={FIRE} />
          </g>
          {[0, 1, 2, 3].map((i) => {
            const k = (frame / 22 + i / 4) % 1;
            return <circle key={i} cx={500} cy={H + 350} r={130 + k * 70} fill="none" stroke={FIRE} strokeWidth={6} opacity={(1 - k) * enterBot} />;
          })}
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={170} y={60} k={r(0.04, 0.16, BACK())} color="white" size={66}>{top}</Tag>
      <Tag vw={VW} vh={VH} x={810} y={460} k={r(0.35, 0.5, BACK())} color="white" size={60}>cool ✓</Tag>
      <Tag vw={VW} vh={VH} x={200} y={H + 120} k={r(0.36, 0.48, BACK())} color="white" size={66}>{bottom}</Tag>
      <Tag vw={VW} vh={VH} x={800} y={H + 130} k={r(0.5, 0.62, BACK())} color="dark" size={66}>{outside}</Tag>
      <Tag vw={VW} vh={VH} x={760} y={H + 500} k={r(0.66, 0.8, BACK(2.2))} color="primary" size={92} tilt={-4}>{verdict}</Tag>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** RadiatorPanel: "1 kW = 2 notebooky" → a radiator panel unfolds square by square to 2,5 m², an area counter runs. */
export const RadiatorPanel: React.FC<Base & {power?: string; area?: number; unit?: string}> = ({power = '1 kW', area = 2.5, unit = ' m²', durationInFrames: dur}) => {
  const r = useRamp(dur);
  const enter = r(0, 0.16);
  const grow = r(0.32, 0.8, Easing.inOut(Easing.cubic));
  const cells = 10;
  const shown = Math.floor(grow * cells + 0.001);
  const val = (area * Math.min(1, grow)).toFixed(1).replace('.', ',');
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        <g opacity={enter} transform={`translate(0 ${(1 - enter) * 40})`}>
          <Laptop x={270} y={360} s={1.3} hot={1 - grow * 0.6} />
          <Laptop x={730} y={360} s={1.3} hot={1 - grow * 0.6} />
          <HeatWaves x={270} y={150} k={1 - grow} n={2} />
          <HeatWaves x={730} y={150} k={1 - grow} n={2} />
        </g>
        {/* radiator grid 5 × 2 */}
        <g stroke={colors.line} strokeWidth={7}>
          <rect x={50} y={450} width={900} height={360} fill="none" strokeDasharray="20 16" opacity={0.35 * enter} />
          {Array.from({length: cells}, (_, i) => {
            const cx = 50 + (i % 5) * 180;
            const cy = 450 + Math.floor(i / 5) * 180;
            const k = Math.max(0, Math.min(1, grow * cells - i));
            if (k <= 0) return null;
            return (
              <g key={i} transform={`translate(${cx + 90} ${cy + 90}) scale(${0.3 + 0.7 * k})`} opacity={k}>
                <rect x={-90} y={-90} width={180} height={180} fill={i % 2 ? '#D9D4CA' : colors.paper} />
                {[-40, 0, 40].map((o) => (
                  <line key={o} x1={o} y1={-60} x2={o} y2={60} strokeWidth={4} stroke="#8B857A" />
                ))}
              </g>
            );
          })}
        </g>
        <path d="M270 390 L270 450 M730 390 L730 450" stroke={colors.primary} strokeWidth={10} strokeDasharray="18 14" opacity={grow > 0 ? 1 : 0} />
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={50} k={r(0.08, 0.22, BACK())} color="primary" size={80}>{`${power} = 2 notebooky`}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={930} k={r(0.36, 0.5, BACK())} color="dark" size={130}>{`${val}${unit}`}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={1065} k={r(0.82, 0.94, BACK())} color="white" size={56}>{shown >= cells ? 'a radiator to cool it' : ' '}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** PitchRadiator: a football pitch drawn from above becomes the radiator of a full data centre; a tiny satellite sits at its corner; tons counter. */
export const PitchRadiator: React.FC<Base & {label?: string; tons?: string}> = ({label = 'radiator = a football pitch', tons = '10 000 kg', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const draw = r(0.05, 0.45, Easing.inOut(Easing.cubic));
  const fill = r(0.4, 0.7);
  const zoom = 1.32 - 0.22 * r(0, 0.6);
  const L = 2 * (760 + 470);
  return (
    <SpaceBg stars={50}>
      <Art vw={VW} vh={VH}>
        <g transform={`translate(500 520) scale(${zoom}) translate(-500 -520)`}>
          <g transform="translate(500 520) rotate(-8) translate(-500 -520)">
            {/* pitch → radiator */}
            <rect x={120} y={285} width={760} height={470} fill={mix('#3F6E4E', '#C9C3B8', fill)} stroke={colors.paper} strokeWidth={8} strokeDasharray={L} strokeDashoffset={L * (1 - draw)} />
            <g stroke={colors.paper} strokeWidth={6} fill="none" opacity={draw * (1 - fill * 0.6)}>
              <line x1={500} y1={285} x2={500} y2={755} />
              <circle cx={500} cy={520} r={70} />
              <rect x={120} y={420} width={110} height={200} />
              <rect x={770} y={420} width={110} height={200} />
            </g>
            <g opacity={fill} stroke="#8B857A" strokeWidth={4}>
              {Array.from({length: 18}, (_, i) => (
                <line key={i} x1={140 + i * 42} y1={300} x2={140 + i * 42} y2={740} />
              ))}
            </g>
            <rect x={120} y={285} width={760} height={470} fill="none" stroke={colors.line} strokeWidth={10} opacity={fill} />
            {/* the tiny satellite at the corner */}
            <Sat x={120} y={255} s={0.3} rot={frame / 8} />
            <circle cx={120} cy={255} r={70} fill="none" stroke={colors.primary} strokeWidth={7} opacity={fill} />
          </g>
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={70} k={r(0.3, 0.45, BACK())} color="white" size={62}>{label}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={980} k={r(0.62, 0.78, BACK(2.2))} color="primary" size={130} tilt={-3}>{tons}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
const Car: React.FC<{x: number; y: number; kind: 'hatch' | 'sport'; color: string; s?: number; wheel?: number}> = ({x, y, kind, color, s = 1, wheel = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={colors.line} strokeWidth={8} strokeLinejoin="round">
    {kind === 'hatch' ? (
      <>
        <path d="M-170 30 L-170 -30 Q-160 -60 -120 -64 L-80 -130 Q-70 -142 -40 -142 L90 -142 Q120 -140 130 -110 L150 -64 Q175 -58 178 -20 L178 30 Z" fill={color} />
        <path d="M-66 -120 L-36 -126 L40 -126 L40 -70 L-96 -70 Z" fill="#CFE0EA" strokeWidth={6} />
        <path d="M56 -126 L88 -126 Q108 -124 116 -100 L130 -70 L56 -70 Z" fill="#CFE0EA" strokeWidth={6} />
      </>
    ) : (
      <>
        <path d="M-200 30 L-200 -10 Q-190 -40 -130 -50 Q-60 -110 20 -112 Q100 -110 150 -60 Q205 -50 210 -14 L210 30 Z" fill={color} />
        <path d="M-80 -60 Q-30 -98 20 -100 Q70 -98 104 -62 Z" fill="#CFE0EA" strokeWidth={6} />
        <rect x={150} y={-40} width={50} height={12} rx={4} fill={colors.line} strokeWidth={0} />
      </>
    )}
    {[kind === 'hatch' ? -100 : -120, kind === 'hatch' ? 110 : 130].map((wx) => (
      <g key={wx} transform={`translate(${wx} 34) rotate(${wheel})`}>
        <circle r={48} fill={INK} />
        <circle r={20} fill="#CFC9BE" />
        <line x1={-20} y1={0} x2={20} y2={0} strokeWidth={5} />
      </g>
    ))}
  </g>
);

/** CarAnalogy: an everyday hatchback and a sports car with price bars (1× vs 4–5×); then the labels flip to Earth / Space with 2.5–3×. */
export const CarAnalogy: React.FC<Base & {left?: string; right?: string; ratio?: string; leftAfter?: string; rightAfter?: string; ratioAfter?: string; flip?: number; instant?: boolean}> = ({
  left = 'Hatchback',
  right = 'Sports car',
  ratio = '4–5×',
  leftAfter = 'Earth',
  rightAfter = 'Space',
  ratioAfter = '2.5–3×',
  flip: flipAt = 0.62,
  instant = false,
  durationInFrames: dur,
}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const inL = instant ? 1 : r(0, 0.16, BACK(1.4));
  const inR = instant ? 1 : r(0.1, 0.26, BACK(1.4));
  const bars = instant ? 1 : r(0.25, 0.5);
  const flip = r(flipAt, flipAt + 0.12);
  const after = flip > 0.5;
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        <rect x={-100} y={820} width={1200} height={22} fill={colors.line} />
        <g transform={`translate(${(1 - inL) * -500} 0)`}>
          <Car x={240} y={738} kind="hatch" color="#CBD7C5" s={1.2} wheel={frame * 6} />
        </g>
        <g transform={`translate(${(1 - inR) * 600} 0)`}>
          <Car x={745} y={738} kind="sport" color={colors.primary} s={1.15} wheel={frame * 9} />
        </g>
        {/* price bars */}
        <g stroke={colors.line} strokeWidth={8}>
          <rect x={180} y={540 - 110 * bars} width={120} height={110 * bars} fill={colors.paper} />
          <rect x={685} y={540 - 440 * bars} width={120} height={440 * bars} fill={colors.line} />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={240} y={940} k={inL} color={after ? 'dark' : 'white'} size={after ? 90 : 70}>{after ? leftAfter : left}</Tag>
      <Tag vw={VW} vh={VH} x={745} y={940} k={inR} color={after ? 'dark' : 'white'} size={after ? 90 : 70}>{after ? rightAfter : right}</Tag>
      <Tag vw={VW} vh={VH} x={240} y={350} k={instant ? 1 : r(0.4, 0.52, BACK())} color="white" size={80}>1×</Tag>
      <Tag vw={VW} vh={VH} x={480} y={120} k={instant && !after ? 1 : after && instant ? r(flipAt, flipAt + 0.14, BACK(2.2)) : r(0.48, 0.6, BACK(2.2))} color="primary" size={after ? 120 : 110} tilt={-4}>{after ? ratioAfter : ratio}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** PermitOrbit: a building-permit form gets a red REJECTED stamp, then a satellite lifts off the page up to an orbit arc. */
export const PermitOrbit: React.FC<Base & {doc?: string; stamp?: string; to?: string}> = ({doc = 'Building permit', stamp = 'REJECTED', to = 'so: to orbit', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const enter = r(0, 0.15, BACK(1.3));
  const st = r(0.22, 0.32, Easing.out(Easing.exp));
  const lift = r(0.5, 0.88, Easing.inOut(Easing.cubic));
  const arc = r(0.45, 0.6);
  const sx = 500 + lift * 260;
  const sy = 640 - lift * 470;
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        <path d="M-60 260 Q500 -60 1060 260" fill="none" stroke={colors.line} strokeWidth={8} strokeDasharray="26 20" strokeDashoffset={-frame * 2} opacity={arc} />
        <g transform={`translate(500 ${680 + (1 - enter) * 300}) rotate(${-4 + (1 - enter) * 10}) scale(1.25)`} stroke={colors.line} strokeWidth={8}>
          <rect x={-300} y={-300} width={600} height={560} rx={12} fill={colors.white} />
          <rect x={-300} y={-300} width={600} height={90} rx={12} fill={INK} />
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={-240} y1={-140 + i * 70} x2={i % 2 ? 180 : 240} y2={-140 + i * 70} stroke="#B9B3A8" strokeWidth={10} strokeLinecap="round" />
          ))}
          <g transform={`rotate(-14) scale(${2.2 - 1.2 * st})`} opacity={st}>
            <rect x={-250} y={-70} width={500} height={140} rx={14} fill="none" stroke={colors.primary} strokeWidth={14} />
          </g>
        </g>
        {lift > 0 ? (
          <g>
            <path d={`M500 640 Q${500 + lift * 60} ${640 - lift * 260} ${sx} ${sy}`} fill="none" stroke={FIRE} strokeWidth={10} strokeLinecap="round" strokeDasharray="22 16" />
            <Sat x={sx} y={sy} s={0.55 + 0.1 * lift} rot={-10 + lift * 20} />
          </g>
        ) : null}
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={350 + (1 - enter) * 300} k={enter} color="dark" size={62}>{doc}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={720} k={st} color="primary" size={100} tilt={-14}>{stamp}</Tag>
      <Tag vw={VW} vh={VH} x={330} y={90} k={r(0.75, 0.88, BACK())} color="white" size={72} tilt={-3}>{to}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** BoxToSwarm: one huge data-centre box (humming, hungry) breaks apart into dozens of small satellites that settle into a swarm grid linked by laser lines. */
export const BoxToSwarm: React.FC<Base & {before?: string; after?: string; stage?: 'all' | 'box' | 'swarm'}> = ({before = '1 big box', after = 'a swarm of small satellites', stage = 'all', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const enter = stage === 'swarm' ? 1 : r(0, 0.14, BACK(1.3));
  const crack = stage === 'box' ? 0 : r(0.3, 0.42);
  const fly = stage === 'box' ? 0 : r(0.38, 0.75, Easing.inOut(Easing.cubic));
  const links = stage === 'box' ? 0 : r(0.72, 0.9);
  const N = 36;
  const cols = 6;
  const hum = crack < 0.01 ? Math.sin(frame * 1.9) * 3 : 0;
  return (
    <SpaceBg stars={50} speed={0.6}>
      <Art vw={VW} vh={VH}>
        {fly < 1 ? (
          <g opacity={1 - fly} transform={`translate(${hum} ${(1 - enter) * 300})`} stroke={colors.line} strokeWidth={9} strokeLinejoin="round">
            <path d="M200 420 L800 420 L860 360 L260 360 Z" fill="#CFC9BE" />
            <path d="M800 420 L860 360 L860 760 L800 820 Z" fill="#9C968B" />
            <rect x={200} y={420} width={600} height={400} fill={colors.paper} />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={240 + i * 140} y={470} width={100} height={60} fill={INK} />
            ))}
            <rect x={440} y={680} width={120} height={140} fill={INK} />
            {/* cracks */}
            <path d={`M500 420 L470 ${420 + crack * 140} L530 ${420 + crack * 260} L490 ${420 + crack * 400}`} fill="none" stroke={colors.primary} strokeWidth={10} opacity={crack} />
          </g>
        ) : null}
        {fly > 0
          ? Array.from({length: N}, (_, i) => {
              const gx = 120 + (i % cols) * 152;
              const gy = 180 + Math.floor(i / cols) * 150 + ((i % cols) % 2) * 40;
              const sx0 = 220 + random(`bx${i}`) * 560;
              const sy0 = 430 + random(`by${i}`) * 380;
              const k = Math.max(0, Math.min(1, fly * 1.3 - random(`bd${i}`) * 0.3));
              const x = sx0 + (gx - sx0) * k;
              const y = sy0 + (gy - sy0) * k + Math.sin(frame / 14 + i) * 6 * k;
              return <Sat key={i} x={x} y={y} s={0.26 + 0.1 * k} rot={(1 - k) * 200 * (random(`br${i}`) - 0.5)} glow={links * (0.5 + 0.5 * Math.sin(frame / 5 + i))} />;
            })
          : null}
        {links > 0
          ? Array.from({length: N}, (_, i) => {
              const gx = 120 + (i % cols) * 152;
              const gy = 180 + Math.floor(i / cols) * 150 + ((i % cols) % 2) * 40;
              const right = i % cols < cols - 1;
              const down = i + cols < N;
              const nx = gx + 152;
              const ny = 180 + Math.floor(i / cols) * 150 + (((i + 1) % cols) % 2) * 40;
              return (
                <g key={i} stroke={colors.primary} strokeWidth={4} strokeDasharray="10 10" strokeDashoffset={-frame * 3} opacity={links}>
                  {right ? <line x1={gx + 30} y1={gy} x2={nx - 30} y2={ny} /> : null}
                  {down ? <line x1={gx} y1={gy + 30} x2={gx} y2={gy + 120} /> : null}
                </g>
              );
            })
          : null}
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={250} k={enter * (1 - fly)} color="white" size={76}>{before}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={1050} k={r(0.78, 0.92, BACK(2))} color="primary" size={74} tilt={-3}>{after}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** SatelliteShell: the Earth with a shell of satellites around it; a counter runs from `from` to `to` while the shell fills up. */
export const SatelliteShell: React.FC<Base & {from?: number; to?: number; label?: string; split?: number}> = ({from = 10000, to = 100000, label = 'satellites in orbit', split = 0.45, durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const enter = r(0, 0.15, BACK(1.3));
  const grow = r(split, 0.85, Easing.inOut(Easing.cubic));
  const value = Math.round(from + (to - from) * grow);
  const shown = 60 + Math.round(grow * 320);
  return (
    <SpaceBg stars={40} speed={0.4}>
      <Art vw={VW} vh={VH}>
        <g transform={`translate(500 560) scale(${enter}) translate(-500 -560)`}>
          {Array.from({length: 380}, (_, i) => {
            if (i >= shown) return null;
            const ring = 270 + random(`sr${i}`) * 220;
            const a = random(`sa${i}`) * Math.PI * 2 + frame / (120 + ring / 3) * (i % 2 ? 1 : -1) * 0.6;
            const tilt = random(`st${i}`) * 0.5 + 0.5;
            const x = 500 + Math.cos(a) * ring;
            const y = 560 + Math.sin(a) * ring * tilt;
            return <rect key={i} x={x - 5} y={y - 5} width={13} height={13} fill={i % 7 === 0 ? colors.primary : colors.paper} stroke={colors.line} strokeWidth={2} />;
          })}
          <Earth cx={500} cy={560} r={230} />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={60} k={r(0.08, 0.22, BACK())} color="primary" size={140}>{value.toLocaleString(LOCALE)}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={1060} k={r(0.18, 0.3, BACK())} color="white" size={64}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** BoosterLanding: a booster drops tail-first on its flame onto a ship in the sea, legs fold out, it touches down; "znovu" stamp. */
export const BoosterLanding: React.FC<Base & {label?: string; ship?: string}> = ({label = 'lands and flies again', ship = 'ship at sea', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const fall = r(0.02, 0.6, Easing.out(Easing.quad));
  const legs = r(0.4, 0.55);
  const touched = fall >= 0.999;
  const flame = touched ? Math.max(0, 1 - r(0.6, 0.7)) : 0.6 + 0.4 * Math.sin(frame * 1.8);
  const y = -200 + fall * 640;
  const sway = (1 - fall) * Math.sin(frame / 6) * 4;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#E9E3D8', overflow: 'hidden'}}>
      <Art vw={VW} vh={VH}>
        {/* sea */}
        <rect x={-200} y={720} width={1400} height={600} fill="#3F5E73" stroke={colors.line} strokeWidth={8} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${-200 + ((frame * 3 + i * 260) % 1400)} ${790 + i * 70} q30 -18 60 0 q30 18 60 0`} fill="none" stroke={colors.paper} strokeWidth={6} opacity={0.6} />
        ))}
        {/* ship */}
        <g stroke={colors.line} strokeWidth={8} strokeLinejoin="round">
          <path d="M240 700 L760 700 L720 760 L280 760 Z" fill={INK} />
          <rect x={240} y={688} width={520} height={16} fill={colors.paper} />
          <circle cx={500} cy={696} r={46} fill="none" stroke={colors.primary} strokeWidth={6} />
        </g>
        {/* booster */}
        <g transform={`translate(${500 + sway} ${y}) rotate(${sway})`} stroke={colors.line} strokeWidth={8} strokeLinejoin="round">
          {flame > 0.02 ? (
            <>
              <path d={`M-34 240 Q0 ${240 + 160 * flame} 34 240 Z`} fill={FIRE} />
              <path d={`M-18 240 Q0 ${240 + 100 * flame} 18 240 Z`} fill={SUN} />
            </>
          ) : null}
          {[-1, 1].map((d) => (
            <line key={d} x1={d * 40} y1={170} x2={d * (40 + 70 * legs)} y2={170 + 80 * legs} strokeWidth={10} strokeLinecap="round" />
          ))}
          <rect x={-42} y={-240} width={84} height={480} rx={10} fill={colors.paper} />
          <rect x={-42} y={-240} width={84} height={40} rx={10} fill={INK} />
          <rect x={-42} y={150} width={84} height={22} fill={colors.line} />
          <path d="M-42 -200 L-78 -230 M42 -200 L78 -230" strokeWidth={10} strokeLinecap="round" />
        </g>
        {touched ? <Burst cx={500} cy={690} r={60 + 40 * r(0.6, 0.72)} spikes={12} fill={colors.paper} rot={0} /> : null}
      </Art>
      <Tag vw={VW} vh={VH} x={760} y={880} k={r(0.1, 0.22, BACK())} color="white" size={58}>{ship}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={90} k={r(0.66, 0.8, BACK(2.2))} color="primary" size={82} tilt={-3}>{label}</Tag>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
const MiniRocket: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = colors.primary}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={colors.line} strokeWidth={5} strokeLinejoin="round">
    <path d="M-12 26 L-12 -14 Q-12 -34 0 -42 Q12 -34 12 -14 L12 26 Z" fill={colors.paper} />
    <path d="M-12 8 L-24 30 L-12 26 Z M12 8 L24 30 L12 26 Z" fill={c} />
    <path d="M-12 -14 Q-12 -34 0 -42 Q12 -34 12 -14 Z" fill={c} />
  </g>
);

/** LaunchCadence: a year strip with a few launches ("dnes") vs a strip packed with launches every day ("treba"); a flight counter runs to `flights`. */
export const LaunchCadence: React.FC<Base & {now?: string; need?: string; flights?: number; flightsLabel?: string}> = ({
  now = 'today: a few launches a year',
  need = 'needed: several a day',
  flights = 1800,
  flightsLabel = 'flights',
  durationInFrames: dur,
}) => {
  const r = useRamp(dur);
  const top = r(0.04, 0.25);
  const bot = r(0.35, 0.8, Easing.inOut(Easing.quad));
  const count = Math.round(flights * bot);
  const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const few = [1.5, 5.2, 9.4];
  const many = 64;
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        {[300, 720].map((yy) => (
          <g key={yy} stroke={colors.line} strokeWidth={6}>
            <rect x={40} y={yy} width={920} height={170} rx={14} fill={colors.white} />
            {months.map((m, i) => (
              <line key={i} x1={40 + (i + 1) * (920 / 12)} y1={yy} x2={40 + (i + 1) * (920 / 12)} y2={yy + 170} stroke="#D2CCC1" strokeWidth={3} />
            ))}
          </g>
        ))}
        {few.map((m, i) => {
          const k = Math.max(0, Math.min(1, top * 3 - i));
          return <MiniRocket key={i} x={40 + m * (920 / 12)} y={385 + (1 - k) * 60} s={1.9} c={colors.primary} />;
        })}
        {Array.from({length: many}, (_, i) => {
          const k = Math.max(0, Math.min(1, bot * many - i));
          if (k <= 0) return null;
          const col = i % 32;
          const row = Math.floor(i / 32);
          return <MiniRocket key={i} x={60 + col * 28.4} y={770 + row * 76 + (1 - k) * 40} s={0.9} c={i % 5 === 0 ? colors.primary : INK} />;
        })}
      </Art>
      <Tag vw={VW} vh={VH} x={420} y={220} k={r(0, 0.12, BACK())} color="white" size={60}>{now}</Tag>
      <Tag vw={VW} vh={VH} x={440} y={640} k={r(0.3, 0.42, BACK())} color="dark" size={60}>{need}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={1040} k={r(0.38, 0.5, BACK())} color="primary" size={120}>{`${count.toLocaleString(LOCALE)} ${flightsLabel}`}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** OrbitPass: the Earth with a low orbit ring; a satellite laps it ("90 min") and hands its link from one ground station to the next. */
export const OrbitPass: React.FC<Base & {period?: string; stations?: number; label?: string}> = ({period = '90 min', stations = 5, label = 'more ground stations', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const enter = r(0, 0.15, BACK(1.2));
  const lap = r(0.08, 0.95, Easing.linear);
  const a = -Math.PI / 2 + lap * Math.PI * 2 * 1.0;
  const R = 330;
  const ER = 230;
  const cx = 500;
  const cy = 560;
  const sx = cx + Math.cos(a) * R;
  const sy = cy + Math.sin(a) * R;
  const st = Array.from({length: stations}, (_, i) => -Math.PI / 2 + (i / stations) * Math.PI * 2 + 0.3);
  let best = 0;
  let bd = 9;
  st.forEach((b, i) => {
    const d = Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
    if (d < bd) {
      bd = d;
      best = i;
    }
  });
  const linked = bd < 0.75;
  return (
    <SpaceBg stars={55} speed={0.5}>
      <Art vw={VW} vh={VH}>
        <g transform={`translate(${cx} ${cy}) scale(${enter}) translate(${-cx} ${-cy})`}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={colors.paper} strokeWidth={5} strokeDasharray="18 16" opacity={0.6} />
          <Earth cx={cx} cy={cy} r={ER} />
          {/* night half */}
          <path d={`M${cx} ${cy - ER} A${ER} ${ER} 0 0 1 ${cx} ${cy + ER} Z`} fill={INK} opacity={0.35} transform={`rotate(${frame * 0.4} ${cx} ${cy})`} />
          {st.map((b, i) => {
            const x = cx + Math.cos(b) * ER;
            const y = cy + Math.sin(b) * ER;
            const on = linked && best === i;
            return (
              <g key={i} transform={`translate(${x} ${y}) rotate(${(b * 180) / Math.PI + 90})`} stroke={colors.line} strokeWidth={5}>
                <path d="M-22 0 L22 0 L0 -30 Z" fill={on ? colors.primary : colors.paper} />
                <circle cx={0} cy={-38} r={14} fill={on ? colors.primary : colors.paper} />
              </g>
            );
          })}
          {linked ? (
            <line x1={sx} y1={sy} x2={cx + Math.cos(st[best]) * (ER + 40)} y2={cy + Math.sin(st[best]) * (ER + 40)} stroke={colors.primary} strokeWidth={7} strokeDasharray="14 10" strokeDashoffset={-frame * 4} />
          ) : null}
          <Sat x={sx} y={sy} s={0.45} rot={(a * 180) / Math.PI + 90} />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={60} k={r(0.12, 0.26, BACK())} color="primary" size={110}>{`1 okruh = ${period}`}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={1065} k={r(0.45, 0.58, BACK())} color="white" size={62}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** LatencyRace: two routes from Berlin. A ground route to Frankfurt and back (20 ms) and an orbit route up to the satellite and back (80 ms); ms counters. */
export const LatencyRace: React.FC<Base & {city?: string; ground?: string; groundMs?: number; orbitMs?: number; verdict?: string}> = ({
  city = 'Berlin',
  ground = 'Frankfurt',
  groundMs = 20,
  orbitMs = 80,
  verdict = 'a decent result',
  durationInFrames: dur,
}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const enter = r(0, 0.14);
  const total = 0.62; // fraction of the cut the orbit trip takes
  const t0 = 0.12;
  const go = interpolate(frame, [t0 * dur, (t0 + total) * dur], [0, orbitMs], {...clamp});
  const gT = Math.min(go, groundMs);
  const oT = go;
  // ground: Berlin(250,820) → Frankfurt(750,820) → back
  const gp = gT / groundMs; // 0..1
  const gx = gp < 0.5 ? 250 + (gp / 0.5) * 500 : 750 - ((gp - 0.5) / 0.5) * 500;
  // orbit: Berlin → sat(500,230) → back
  const op = oT / orbitMs;
  const ox = op < 0.5 ? 250 + (op / 0.5) * 250 : 500 - ((op - 0.5) / 0.5) * 250;
  const oy = op < 0.5 ? 820 - (op / 0.5) * 560 : 260 + ((op - 0.5) / 0.5) * 560;
  return (
    <div style={{position: 'absolute', inset: 0, background: PAPER_BG, overflow: 'hidden'}}>
      <Art vw={VW} vh={VH}>
        <rect x={-100} y={0} width={1200} height={600} fill={INK} opacity={enter} />
        {Array.from({length: 26}, (_, i) => (
          <circle key={i} cx={random(`ls${i}`) * 1000} cy={random(`lt${i}`) * 560} r={2 + random(`lr${i}`) * 3} fill={colors.paper} opacity={0.6 * enter} />
        ))}
        <rect x={-100} y={600} width={1200} height={20} fill={colors.line} />
        <Sat x={500} y={230} s={0.7} rot={-6 + Math.sin(frame / 12) * 4} />
        <g stroke={colors.line} strokeWidth={6} fill="none" opacity={enter}>
          <path d="M250 820 L500 260 L250 820" strokeDasharray="16 14" stroke={colors.primary} />
          <line x1={250} y1={860} x2={750} y2={860} strokeDasharray="16 14" stroke="#8B857A" />
        </g>
        {[250, 750].map((x) => (
          <g key={x} stroke={colors.line} strokeWidth={6}>
            <rect x={x - 50} y={780} width={100} height={110} fill={colors.paper} />
            <rect x={x - 30} y={800} width={24} height={24} fill={INK} />
            <rect x={x + 6} y={800} width={24} height={24} fill={INK} />
          </g>
        ))}
        <circle cx={gx} cy={860} r={18} fill={SUN} stroke={colors.line} strokeWidth={5} opacity={go > 0 ? 1 : 0} />
        <circle cx={ox} cy={oy} r={18} fill={colors.primary} stroke={colors.line} strokeWidth={5} opacity={go > 0 ? 1 : 0} />
      </Art>
      <Tag vw={VW} vh={VH} x={250} y={970} k={r(0.02, 0.12, BACK())} color="white" size={62}>{city}</Tag>
      <Tag vw={VW} vh={VH} x={750} y={970} k={r(0.04, 0.14, BACK())} color="white" size={62}>{ground}</Tag>
      <Tag vw={VW} vh={VH} x={760} y={720} k={r(0.12, 0.2, BACK())} color={gT >= groundMs ? 'dark' : 'white'} size={90}>{`${Math.round(gT)} ms`}</Tag>
      <Tag vw={VW} vh={VH} x={770} y={330} k={r(0.12, 0.2, BACK())} color={oT >= orbitMs ? 'primary' : 'white'} size={110}>{`${Math.round(oT)} ms`}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={1070} k={r(0.82, 0.94, BACK(2.2))} color="primary" size={70} tilt={-3}>{verdict}</Tag>
    </div>
  );
};

/** FiberVsVacuum: two lanes, light in a glass fibre and light in vacuum; the vacuum pulse pulls ahead; "+47 %" lands. */
export const FiberVsVacuum: React.FC<Base & {top?: string; bottom?: string; gain?: string}> = ({top = 'fibre optic cable', bottom = 'vacuum', gain = '47 % faster', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const enter = r(0, 0.15);
  const run = r(0.12, 0.78, Easing.linear);
  const fast = Math.min(1, run * 1.47);
  const slow = run;
  const pulse = (x: number, y: number, c: string) => (
    <g>
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={x - i * 26} cy={y} r={30 - i * 5} fill={c} opacity={1 - i * 0.18} stroke={i === 0 ? colors.line : 'none'} strokeWidth={5} />
      ))}
    </g>
  );
  return (
    <div style={{position: 'absolute', inset: 0, background: PAPER_BG, overflow: 'hidden'}}>
      <Art vw={VW} vh={VH}>
        <g opacity={enter}>
          {/* fibre */}
          <rect x={40} y={230} width={920} height={170} rx={85} fill="#CFE0EA" stroke={colors.line} strokeWidth={8} />
          <rect x={40} y={295} width={920} height={40} rx={20} fill="#E8F1F6" stroke="#8FB0C2" strokeWidth={4} />
          {/* vacuum */}
          <rect x={40} y={610} width={920} height={170} rx={24} fill={INK} stroke={colors.line} strokeWidth={8} />
          {Array.from({length: 20}, (_, i) => (
            <circle key={i} cx={60 + random(`fv${i}`) * 880} cy={630 + random(`fw${i}`) * 130} r={2.5} fill={colors.paper} opacity={0.6} />
          ))}
          <line x1={940} y1={200} x2={940} y2={810} stroke={colors.primary} strokeWidth={8} strokeDasharray="20 14" />
        </g>
        {pulse(80 + slow * 860, 315, SUN)}
        {pulse(80 + fast * 860, 695, colors.primary)}
      </Art>
      <Tag vw={VW} vh={VH} x={300} y={150} k={r(0.04, 0.14, BACK())} color="white" size={66}>{top}</Tag>
      <Tag vw={VW} vh={VH} x={220} y={530} k={r(0.06, 0.16, BACK())} color="white" size={66}>{bottom}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={950} k={r(0.62, 0.76, BACK(2.2))} color="primary" size={92} tilt={-3}>{gain}</Tag>
    </div>
  );
};

export const ORBIT_SCENES = {
  SunBake,
  NoAirCooling,
  RadiatorPanel,
  PitchRadiator,
  CarAnalogy,
  PermitOrbit,
  BoxToSwarm,
  SatelliteShell,
  BoosterLanding,
  LaunchCadence,
  OrbitPass,
  LatencyRace,
  FiberVsVacuum,
};
export {OUT};

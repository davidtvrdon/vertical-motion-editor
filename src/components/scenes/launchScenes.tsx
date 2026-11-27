/**
 * Data centres in space, part 2 (drawn in code, brand look): throwaway rockets, a booster landing on a sea platform,
 * the gap after the Space Shuttle, the launch cadence calendar, the 1,800-flight tally; and servicing in orbit:
 * no pit stop, swap the broken satellite, deorbit and burn up, the junk orbit, a robotic arm on the radiator,
 * old and new chips speaking one standard.
 */
import React from 'react';
import {Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {colors, LOCALE} from '../../brand';
import {clamp} from '../../lib/anim';
import type {Base} from './common';
import {fmt} from './common';
import {Booster, EarthLimb, HeavyRocket, Laser, PANEL, SEA, Sat, STEEL, STEEL_DARK} from './orbitKit';
import {Art, Burst, Earth, FIRE, INK, RocketShape, SpaceBg, SUN, Tag, useRamp} from './spaceKit';

const VW = 1000;
const VH = 1100;
const PAPER_BG = '#ECE7DD';
const BACK = Easing.out(Easing.back(1.7));

const Paper: React.FC<{children?: React.ReactNode; bg?: string}> = ({children, bg = PAPER_BG}) => (
  <div style={{position: 'absolute', inset: 0, background: bg, overflow: 'hidden'}}>{children}</div>
);

const Sea: React.FC<{y: number}> = ({y}) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <rect x={-300} y={y} width={1600} height={600} fill={SEA} stroke={colors.line} strokeWidth={8} />
      {Array.from({length: 5}, (_, j) =>
        Array.from({length: 8}, (_, i) => {
          const x = ((i * 160 + j * 70 + frame * (1 + j * 0.3)) % 1300) - 150;
          return <path key={`${i}${j}`} d={`M${x} ${y + 40 + j * 60} q20 -14 40 0 q20 14 40 0`} fill="none" stroke="#5E5E5E" strokeWidth={5} />;
        }),
      )}
    </g>
  );
};

/** A paper banknote with a $ sign. */
const Bill: React.FC<{x: number; y: number; rot: number; s?: number}> = ({x, y, rot, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke={colors.line} strokeWidth={5}>
    <rect x={-50} y={-26} width={100} height={52} fill="#D8E3C8" />
    <circle cx={0} cy={0} r={15} fill="none" strokeWidth={4} />
    <text x={0} y={9} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={900} fontSize={26} fill={colors.line} strokeWidth={0}>$</text>
  </g>
);

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** ThrowawayRockets: three rockets go up one after another; their spent stages fall into the sea, money floating down after them. */
export const ThrowawayRockets: React.FC<Base & {label?: string}> = ({label = 'money thrown away', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const xs = [220, 500, 780];
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        <Sea y={900} />
        {xs.map((x, i) => {
          const a = 0.04 + i * 0.18;
          const up = r(a, a + 0.3, Easing.in(Easing.quad));
          const fall = r(a + 0.3, a + 0.62, Easing.in(Easing.quad));
          return (
            <g key={i}>
              {up < 1 ? <RocketShape x={x} y={760 - up * 1100} scale={0.6} flame={up > 0 ? 1 : 0.2} payload={false} /> : null}
              {up >= 1 && fall < 1 ? (
                <g transform={`translate(${x + 60 * fall} ${-200 + fall * 1100}) rotate(${fall * 300})`} stroke={colors.line} strokeWidth={6}>
                  <rect x={-34} y={-90} width={68} height={180} fill={colors.paper} />
                  <rect x={-34} y={20} width={68} height={14} fill={colors.dark} />
                </g>
              ) : null}
              {fall >= 1 ? (
                <g>
                  {[0, 1, 2, 3, 4].map((k) => {
                    const t = r(a + 0.62, a + 0.85);
                    return <circle key={k} cx={x + 60 + (k - 2) * 30 * (1 + t)} cy={900 - Math.sin(t * Math.PI) * (50 + k * 14)} r={14} fill={colors.white} stroke={colors.line} strokeWidth={4} opacity={1 - t} />;
                  })}
                </g>
              ) : null}
              {up >= 1
                ? [0, 1, 2].map((k) => {
                    const t = r(a + 0.32 + k * 0.05, a + 0.8 + k * 0.05, Easing.inOut(Easing.quad));
                    return t > 0 && t < 1 ? <Bill key={k} x={x - 80 + k * 70 + 40 * Math.sin(frame / 8 + k)} y={-60 + t * 980} rot={30 * Math.sin(frame / 6 + k * 2)} s={0.9} /> : null;
                  })
                : null}
            </g>
          );
        })}
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={160} k={r(0.04, 0.16, BACK)} color="white" size={60}>1 let = 1 raketa</Tag>
      <Tag vw={VW} vh={VH} x={500} y={700} k={r(0.62, 0.76, BACK)} color="primary" size={84} tilt={-3}>{label}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** BoosterReturn: a booster comes down tail-first on its flame, legs swing out, touches down on a sea platform. */
export const BoosterReturn: React.FC<Base & {label?: string}> = ({label = 'the rocket comes back', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const down = r(0.02, 0.66, Easing.out(Easing.cubic));
  const legs = r(0.38, 0.58, Easing.out(Easing.back(1.4)));
  const landed = down >= 0.999;
  const y = -320 + down * 860;
  const sway = landed ? 0 : Math.sin(frame / 6) * 2.5 * (1 - down);
  const puff = r(0.64, 0.95);
  return (
    <SpaceBg stars={30} speed={0.2} bg="#1A1A1F">
      <Art vw={VW} vh={VH}>
        <Sea y={900} />
        {/* platform */}
        <g stroke={colors.line} strokeWidth={8} strokeLinejoin="round">
          <path d="M150 870 L850 870 L820 930 L180 930 Z" fill={STEEL} />
          <rect x={150} y={850} width={700} height={22} fill={colors.dark} />
          <g stroke={colors.primary} strokeWidth={10}>
            <line x1={460} y1={856} x2={540} y2={866} />
            <line x1={540} y1={856} x2={460} y2={866} />
          </g>
        </g>
        {puff > 0 && puff < 1
          ? [-1, 1].map((d) =>
              [0, 1, 2].map((k) => <circle key={`${d}${k}`} cx={500 + d * (60 + puff * (140 + k * 60))} cy={830 - k * 20 - puff * 30} r={30 + puff * 40} fill={colors.white} stroke={colors.line} strokeWidth={4} opacity={1 - puff} />),
            )
          : null}
        <Booster x={500} y={y} rot={sway} flame={landed ? 0 : 0.6 + 0.4 * (1 - down)} legs={legs} down scale={0.95} />
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={150} k={r(0.66, 0.8, BACK)} color="primary" size={70}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** A generic winged orbiter (side view). */
const Orbiter: React.FC<{x: number; y: number; scale?: number}> = ({x, y, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={colors.line} strokeWidth={7} strokeLinejoin="round">
    <path d="M-170 20 L-150 -20 Q-60 -40 120 -30 Q190 -22 200 0 Q190 22 120 30 L-150 30 Z" fill={colors.white} />
    <path d="M-60 30 L60 30 L-40 80 L-110 80 Z" fill={colors.dark} />
    <path d="M-150 -20 L-180 -90 L-130 -90 L-90 -28 Z" fill={colors.white} />
    <path d="M120 -30 Q190 -22 200 0 L150 0 Z" fill={colors.dark} />
    <rect x={-190} y={-14} width={26} height={36} fill={STEEL} />
    <rect x={-120} y={-6} width={180} height={10} fill={colors.primary} strokeWidth={0} />
  </g>
);

/** ShuttleGap: a timeline: winged orbiter 1981–2011, a hatched gap with no reusable rockets, then a returning booster 2015. */
export const ShuttleGap: React.FC<Base & {from?: string; end?: string; back?: string; gap?: string}> = ({from = '1981', end = '2011', back = '2015', gap = 'no way back', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const line = r(0.05, 0.85, Easing.inOut(Easing.quad));
  const X0 = 80;
  const X1 = 920;
  const xEnd = 560;
  const xBack = 800;
  const head = X0 + (X1 - X0) * line;
  const id = React.useId().replace(/:/g, '');
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        <defs>
          <pattern id={`h${id}`} width={22} height={22} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={22} height={22} fill={colors.paper} />
            <rect width={7} height={22} fill={colors.line} />
          </pattern>
        </defs>
        <rect x={X0} y={780} width={Math.max(0, Math.min(head, xEnd) - X0)} height={60} fill={colors.primary} stroke={colors.line} strokeWidth={7} />
        {head > xEnd ? <rect x={xEnd} y={780} width={Math.min(head, xBack) - xEnd} height={60} fill={`url(#h${id})`} stroke={colors.line} strokeWidth={7} /> : null}
        {head > xBack ? <rect x={xBack} y={780} width={head - xBack} height={60} fill={SUN} stroke={colors.line} strokeWidth={7} /> : null}
        {[[X0, from], [xEnd, end], [xBack, back]].map(([x, t], i) =>
          head >= (x as number) - 1 ? (
            <g key={i}>
              <line x1={x as number} y1={760} x2={x as number} y2={870} stroke={colors.line} strokeWidth={8} />
              <text x={x as number} y={930} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={900} fontSize={54} fill={colors.line}>{t}</text>
            </g>
          ) : null,
        )}
        <g opacity={r(0.05, 0.2)}>
          <Orbiter x={300 + 10 * Math.sin(frame / 10)} y={430} scale={1.15} />
        </g>
        {head > xEnd + 20 ? (
          <g opacity={r(0.48, 0.58)}>
            <text x={(xEnd + xBack) / 2} y={720} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={900} fontSize={110} fill={colors.primary}>?</text>
          </g>
        ) : null}
        {head > xBack ? (
          <g opacity={r(0.72, 0.82)}>
            <Booster x={xBack + 40} y={480} scale={0.6} legs={1} />
          </g>
        ) : null}
      </Art>
      <Tag vw={VW} vh={VH} x={300} y={240} k={r(0.12, 0.26, BACK)} color="white" size={50}>space shuttle</Tag>
      <Tag vw={VW} vh={VH} x={(xEnd + xBack) / 2} y={1010} k={r(0.5, 0.62, BACK)} color="dark" size={48}>{gap}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** LaunchCalendar: a year grid with a few launches marked ("today"), then a 24-hour dial filling with launches ("needed"). */
export const LaunchCalendar: React.FC<Base & {now?: string; need?: string}> = ({now = 'today: a few flights a year', need = 'needed: several a day', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const swap = r(0.46, 0.56, Easing.inOut(Easing.cubic));
  const months = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const marked = [2, 6, 10];
  const ticks = Math.floor(r(0.58, 0.92) * 24);
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        <g opacity={1 - swap} transform={`translate(0 ${-swap * 80})`}>
          {months.map((m, i) => {
            const x = 140 + (i % 4) * 240;
            const y = 330 + Math.floor(i / 4) * 230;
            const hit = marked.includes(i) && r(0.12 + marked.indexOf(i) * 0.1, 0.2 + marked.indexOf(i) * 0.1) > 0.5;
            return (
              <g key={i} stroke={colors.line} strokeWidth={7}>
                <rect x={x - 90} y={y - 80} width={180} height={170} rx={10} fill={hit ? colors.primary : colors.white} />
                <rect x={x - 90} y={y - 80} width={180} height={40} rx={10} fill={colors.dark} />
                <text x={x} y={y + 50} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={900} fontSize={64} fill={hit ? colors.white : colors.line} strokeWidth={0}>{m}</text>
              </g>
            );
          })}
        </g>
        <g opacity={swap} transform="translate(500 560)">
          <circle r={330} fill={colors.white} stroke={colors.line} strokeWidth={10} />
          {Array.from({length: 24}, (_, i) => {
            const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
            const on = i < ticks;
            return (
              <g key={i} transform={`translate(${Math.cos(a) * 265} ${Math.sin(a) * 265}) rotate(${(i / 24) * 360})`}>
                {on ? <path d="M0 -26 Q12 -12 10 18 L-10 18 Q-12 -12 0 -26 Z" fill={colors.primary} stroke={colors.line} strokeWidth={4} /> : <circle r={6} fill={colors.line} />}
              </g>
            );
          })}
          <line x1={0} y1={0} x2={Math.cos(frame / 6) * 180} y2={Math.sin(frame / 6) * 180} stroke={colors.line} strokeWidth={12} strokeLinecap="round" />
          <circle r={20} fill={colors.primary} stroke={colors.line} strokeWidth={6} />
          <text x={0} y={110} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={900} fontSize={60} fill={colors.line}>24 h</text>
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={130} k={r(0.04, 0.16, BACK) * (1 - swap)} color="white" size={54}>{now}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={130} k={r(0.56, 0.68, BACK)} color="primary" size={54}>{need}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** LaunchTally: launches from one pad faster and faster while the counter runs to `target` flights. */
export const LaunchTally: React.FC<Base & {target?: number; label?: string}> = ({target = 1800, label = 'flights', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const p = r(0.06, 0.82, Easing.in(Easing.quad));
  const count = Math.round(target * p);
  // launches: each cycle a rocket rises; cycle length shrinks
  const cycles = 2 + p * 14;
  const phase = (cycles % 1 + 1) % 1;
  return (
    <SpaceBg stars={40} speed={0.6} bg="#141418">
      <Art vw={VW} vh={VH}>
        <rect x={-300} y={960} width={1600} height={400} fill={colors.dark} stroke={colors.line} strokeWidth={8} />
        <rect x={-300} y={960} width={1600} height={20} fill={colors.primary} />
        <g stroke={colors.line} strokeWidth={8} fill="none">
          <line x1={330} y1={960} x2={330} y2={300} stroke={STEEL_DARK} />
          {Array.from({length: 7}, (_, i) => (
            <path key={i} d={`M330 ${940 - i * 92} L380 ${900 - i * 92}`} stroke={STEEL_DARK} strokeWidth={6} />
          ))}
        </g>
        {/* trails of previous launches */}
        {Array.from({length: Math.min(8, Math.floor(cycles))}, (_, i) => (
          <line key={i} x1={500 + (i - 4) * 14} y1={960} x2={500 + (i - 4) * 60} y2={-200} stroke={colors.white} strokeWidth={10} opacity={0.08 + 0.04 * i} />
        ))}
        <HeavyRocket x={500} y={640 - Math.pow(phase, 1.6) * 1500} scale={0.85} flame={1} />
        {phase < 0.2 ? <Burst cx={500} cy={960} r={90 + 200 * phase} spikes={12} fill={FIRE} rot={frame / 10} /> : null}
      </Art>
      <Tag vw={VW} vh={VH} x={720} y={260} k={r(0, 0.12, BACK)} color="primary" size={130} sub={label}>{fmt(count, 0, LOCALE)}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** NoPitStop: a satellite heads for a pit-stop board in orbit with a waiting crew; a big red X: there is no pit stop up there. */
export const NoPitStop: React.FC<Base & {label?: string}> = ({label = 'there will be no space pit stop', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const fly = r(0.05, 0.5, Easing.out(Easing.cubic));
  const x = r(0.55, 0.68, Easing.out(Easing.back(2)));
  return (
    <SpaceBg>
      <Art vw={VW} vh={VH}>
        <EarthLimb y={920} />
        {/* pit board */}
        <g transform="translate(720 470)" stroke={colors.line} strokeWidth={8}>
          <line x1={0} y1={60} x2={0} y2={260} strokeWidth={12} />
          <rect x={-150} y={-90} width={300} height={150} fill={colors.white} />
          {Array.from({length: 4}, (_, i) =>
            Array.from({length: 2}, (_, j) => <rect key={`${i}${j}`} x={-150 + i * 75} y={-90 + j * 20 + (i % 2) * 20} width={37} height={20} fill={colors.line} strokeWidth={0} />),
          )}
          <text x={0} y={40} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={900} fontSize={64} fill={colors.line} strokeWidth={0}>PIT</text>
          {/* crew */}
          {[-1, 1].map((d) => (
            <g key={d} transform={`translate(${d * 120} 200)`}>
              <circle cx={0} cy={-60} r={24} fill={colors.white} />
              <rect x={-24} y={-36} width={48} height={70} rx={10} fill={colors.primary} />
              <path d={`M${d * 24} -20 l${d * 36} ${-20 + 8 * Math.sin(frame / 5)}`} strokeWidth={10} strokeLinecap="round" />
            </g>
          ))}
        </g>
        <Sat x={140 + fly * 340} y={260 + fly * 170} scale={1.2} rot={-10 + fly * 10} state="dead" seed={2} />
        {x > 0.01 ? (
          <g transform={`translate(560 500) scale(${x})`} stroke={colors.primary} strokeWidth={46} strokeLinecap="round">
            <line x1={-260} y1={-260} x2={260} y2={260} />
            <line x1={260} y1={-260} x2={-260} y2={260} />
          </g>
        ) : null}
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={130} k={r(0.62, 0.76, BACK)} color="white" size={60}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** SwapOut: a 3×3 linked swarm; the middle satellite dies, drifts off, a fresh one flies in and the links come back. */
export const SwapOut: React.FC<Base & {label?: string}> = ({label = 'write it off and send a new one', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const die = r(0.1, 0.22);
  const leave = r(0.26, 0.5, Easing.in(Easing.quad));
  const arrive = r(0.5, 0.78, Easing.out(Easing.cubic));
  const relink = r(0.78, 0.9);
  const grid = Array.from({length: 9}, (_, i) => ({x: 190 + (i % 3) * 310, y: 260 + Math.floor(i / 3) * 290}));
  const pairs: [number, number][] = [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8]];
  const C = 4;
  const centre = grid[C];
  const deadPos = {x: centre.x + leave * 520, y: centre.y + leave * 640, rot: leave * 160};
  const newPos = {x: centre.x - (1 - arrive) * 700, y: centre.y - (1 - arrive) * 500};
  return (
    <SpaceBg>
      <Art vw={VW} vh={VH}>
        {pairs.map(([a, b], i) => {
          const touches = a === C || b === C;
          const k = touches ? (die < 0.5 ? 1 : relink) : 1;
          return <Laser key={i} x1={grid[a].x} y1={grid[a].y} x2={grid[b].x} y2={grid[b].y} k={k} />;
        })}
        {grid.map((g, i) => (i === C ? null : <Sat key={i} x={g.x} y={g.y + 5 * Math.sin(frame / 12 + i)} scale={0.72} seed={i} />))}
        {leave < 1 ? <Sat x={deadPos.x} y={deadPos.y} rot={deadPos.rot} scale={0.72} state={die > 0.5 ? 'dead' : 'ok'} seed={9} /> : null}
        {arrive > 0 ? <Sat x={newPos.x} y={newPos.y} scale={0.72} state={relink < 1 ? 'new' : 'ok'} seed={11} /> : null}
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={1010} k={r(0.6, 0.74, BACK)} color="primary" size={64}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** Deorbit: a dead satellite is nudged down, glows in the atmosphere and burns up into sparks. */
export const Deorbit: React.FC<Base & {label?: string}> = ({label = 'burns up in the atmosphere', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const p = r(0.05, 0.8, Easing.in(Easing.quad));
  const x = 180 + p * 560;
  const y = 220 + p * 640;
  const heat = interpolate(p, [0.45, 0.85], [0, 1], clamp);
  const gone = p > 0.88;
  const sp = r(0.75, 1);
  return (
    <SpaceBg>
      <Art vw={VW} vh={VH}>
        <EarthLimb y={900} glow={heat} />
        {!gone ? (
          <g>
            {heat > 0
              ? [0, 1, 2, 3, 4, 5].map((i) => (
                  <circle key={i} cx={x - (i + 1) * 34} cy={y - (i + 1) * 40} r={(34 - i * 4) * heat} fill={i % 2 ? FIRE : SUN} opacity={(1 - i * 0.15) * heat} stroke={colors.line} strokeWidth={4} />
                ))
              : null}
            <Sat x={x} y={y} rot={p * 140} scale={1.25 - 0.6 * heat} state="dead" seed={4} />
            {heat > 0 ? <circle cx={x} cy={y} r={70 * heat + 8 * Math.sin(frame)} fill={FIRE} opacity={0.5 * heat} /> : null}
          </g>
        ) : (
          Array.from({length: 14}, (_, i) => {
            const a = random(`dg${i}`) * Math.PI * 2;
            const d = 40 + sp * (80 + random(`dd${i}`) * 160);
            return <circle key={i} cx={x + Math.cos(a) * d} cy={y + Math.sin(a) * d * 0.6} r={8 * (1 - sp) + 2} fill={i % 2 ? SUN : FIRE} />;
          })
        )}
        {/* nudge arrow */}
        <g opacity={1 - r(0.2, 0.3)} stroke={colors.white} strokeWidth={9} strokeLinecap="round" fill="none">
          <path d="M120 120 L220 200 M180 200 L220 200 L220 160" />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={130} k={r(0.62, 0.76, BACK)} color="primary" size={66}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** JunkOrbit: dead satellites drift out to a parking orbit and clump into a ball; later a rocket comes to collect it. */
export const JunkOrbit: React.FC<Base & {label?: string}> = ({label = 'space junk yard', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const gather = r(0.05, 0.55, Easing.inOut(Easing.cubic));
  const pick = r(0.62, 0.95, Easing.inOut(Easing.cubic));
  const ball = {x: 760, y: 300};
  return (
    <SpaceBg>
      <Art vw={VW} vh={VH}>
        <Earth cx={360} cy={700} r={220} />
        <ellipse cx={360} cy={700} rx={420} ry={150} fill="none" stroke="#3a3a3a" strokeWidth={4} transform="rotate(-25 360 700)" />
        <circle cx={360} cy={700} r={560} fill="none" stroke={colors.primary} strokeWidth={5} strokeDasharray="16 14" strokeDashoffset={-frame} opacity={0.8} />
        {Array.from({length: 8}, (_, i) => {
          const a = -1.6 + i * 0.5;
          const sx = 360 + Math.cos(a) * 420;
          const sy = 700 + Math.sin(a) * 150;
          const tx = ball.x + Math.cos(i * 1.3) * 46;
          const ty = ball.y + Math.sin(i * 1.3) * 46;
          const k = interpolate(gather, [i * 0.06, 0.6 + i * 0.05], [0, 1], clamp);
          const bx = sx + (tx - sx) * k + pick * 520;
          const by = sy + (ty - sy) * k - pick * 500;
          return <Sat key={i} x={bx} y={by} rot={i * 47 + k * 90} scale={0.42} state="dead" seed={i} />;
        })}
        {pick > 0 ? (
          <g transform={`translate(${ball.x - 180 + pick * 700} ${ball.y + 120 - pick * 620}) rotate(45)`}>
            <RocketShape x={0} y={0} scale={0.45} flame={1} payload={false} />
          </g>
        ) : null}
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={1010} k={r(0.4, 0.54, BACK)} color="white" size={60}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** ServiceArm: a long radiator wing with a cracked panel; a robotic arm reaches over and fixes it; a tick appears. */
export const ServiceArm: React.FC<Base & {label?: string}> = ({label = 'radiators will be repaired', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const reach = r(0.08, 0.5, Easing.inOut(Easing.cubic));
  const weld = r(0.5, 0.72);
  const fixed = weld >= 1;
  // arm: base at (160, 860); target the cracked panel at (640, 470)
  const tx = 260 + reach * 380;
  const ty = 760 - reach * 290;
  const L1 = 300;
  const L2 = 300;
  const bx = 160;
  const by = 860;
  const dx = tx - bx;
  const dy = ty - by;
  const d = Math.min(L1 + L2 - 1, Math.hypot(dx, dy));
  const a1 = Math.atan2(dy, dx) - Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const ex = bx + Math.cos(a1) * L1;
  const ey = by + Math.sin(a1) * L1;
  return (
    <SpaceBg>
      <Art vw={VW} vh={VH}>
        {/* radiator: white fins on a truss */}
        <g stroke={colors.line} strokeWidth={7}>
          <rect x={60} y={300} width={880} height={22} fill={STEEL} />
          {Array.from({length: 6}, (_, i) => {
            const x = 80 + i * 145;
            const cracked = i === 4 && !fixed;
            return (
              <g key={i}>
                <rect x={x} y={340} width={125} height={240} fill={cracked ? '#D9C9BE' : colors.white} />
                {Array.from({length: 4}, (_, j) => (
                  <line key={j} x1={x} y1={340 + (j + 1) * 48} x2={x + 125} y2={340 + (j + 1) * 48} stroke="#BDB6A8" strokeWidth={4} />
                ))}
                {cracked ? <path d={`M${x + 20} 360 L${x + 60} 430 L${x + 40} 470 L${x + 95} 560`} fill="none" stroke={colors.primary} strokeWidth={8} /> : null}
              </g>
            );
          })}
        </g>
        {/* arm */}
        <g stroke={colors.line} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
          <rect x={bx - 70} y={by} width={140} height={60} fill={STEEL_DARK} />
          <line x1={bx} y1={by} x2={ex} y2={ey} stroke={colors.line} strokeWidth={46} />
          <line x1={bx} y1={by} x2={ex} y2={ey} stroke={colors.paper} strokeWidth={32} />
          <line x1={ex} y1={ey} x2={tx} y2={ty} stroke={colors.line} strokeWidth={38} />
          <line x1={ex} y1={ey} x2={tx} y2={ty} stroke={colors.paper} strokeWidth={24} />
          <circle cx={bx} cy={by} r={30} fill={colors.primary} />
          <circle cx={ex} cy={ey} r={26} fill={colors.primary} />
          <circle cx={tx} cy={ty} r={20} fill={colors.dark} />
        </g>
        {weld > 0 && weld < 1
          ? Array.from({length: 8}, (_, i) => {
              const a = random(`w${i}${Math.floor(frame / 2)}`) * Math.PI * 2;
              const len = 20 + random(`l${i}${Math.floor(frame / 2)}`) * 50;
              return <line key={i} x1={tx} y1={ty} x2={tx + Math.cos(a) * len} y2={ty + Math.sin(a) * len} stroke={SUN} strokeWidth={5} strokeLinecap="round" />;
            })
          : null}
        {fixed ? (
          <g transform={`translate(${tx + 120} ${ty - 160}) scale(${r(0.72, 0.84, BACK)})`}>
            <circle r={60} fill={colors.white} stroke={colors.line} strokeWidth={7} />
            <path d="M-26 0 L-6 22 L30 -24" fill="none" stroke={colors.primary} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : null}
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={1010} k={r(0.6, 0.74, BACK)} color="primary" size={56}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** ModularLink: an older and a newer satellite exchange data packets over one shared plug standard. */
export const ModularLink: React.FC<Base & {left?: string; right?: string; label?: string}> = ({left = 'chip 2026', right = 'chip 2031', label = 'one standard', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const link = r(0.2, 0.45);
  return (
    <SpaceBg>
      <Art vw={VW} vh={VH}>
        <Laser x1={240} y1={520} x2={760} y2={520} k={link} width={10} />
        {link >= 1
          ? Array.from({length: 4}, (_, i) => {
              const t = ((frame / 24 + i / 4) % 1 + 1) % 1;
              const dir = i % 2 ? -1 : 1;
              const x = dir === 1 ? 300 + t * 400 : 700 - t * 400;
              return <rect key={i} x={x - 16} y={dir === 1 ? 486 : 534} width={32} height={22} rx={4} fill={dir === 1 ? SUN : colors.white} stroke={colors.line} strokeWidth={4} />;
            })
          : null}
        <Sat x={200} y={520 + 6 * Math.sin(frame / 12)} scale={1.25} seed={1} />
        <Sat x={790} y={520 + 6 * Math.sin(frame / 12 + 2)} scale={1.35} state="new" seed={6} />
        {/* plug badge */}
        <g transform={`translate(500 690) scale(${r(0.45, 0.6, BACK)})`} stroke={colors.line} strokeWidth={7}>
          <rect x={-60} y={-36} width={120} height={72} rx={12} fill={colors.primary} />
          <rect x={-30} y={-62} width={16} height={28} fill={STEEL} />
          <rect x={14} y={-62} width={16} height={28} fill={STEEL} />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={200} y={340} k={r(0.04, 0.16, BACK)} color="white" size={56}>{left}</Tag>
      <Tag vw={VW} vh={VH} x={790} y={330} k={r(0.1, 0.22, BACK)} color="white" size={56}>{right}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={860} k={r(0.6, 0.74, BACK)} color="primary" size={66}>{label}</Tag>
    </SpaceBg>
  );
};

export const LAUNCH_SCENES = {ThrowawayRockets, BoosterReturn, ShuttleGap, LaunchCalendar, LaunchTally, NoPitStop, SwapOut, Deorbit, JunkOrbit, ServiceArm, ModularLink};
export {INK, PANEL, Earth, STEEL};

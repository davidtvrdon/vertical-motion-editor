/**
 * Moon scenes (all drawn in code, brand look, no blue): day/night, crater + reactor, sunlight falloff,
 * what the reactor powers, the race for the pole, lunar rules, a landing with a reactor, two bases.
 */
import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../brand';
import {clamp} from '../../lib/anim';
import type {Base} from './common';
import {Art, Burst, FIRE, Flag, Ground, MOON_LIT, MOON_MID, MoonDisc, OUT, Reactor, SpaceBg, SUN, Tag, useRamp} from './spaceKit';

const VW = 1000;
const VH = 1100;

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** MoonDayNight: the Moon turns slowly, one half lit, one dark; a ring runs through the 28-day cycle; temperatures land on each side. */
export const MoonDayNight: React.FC<Base & {day?: string; night?: string; dayTemp?: string; nightTemp?: string}> = ({day = '14 days of light', night = '14 days of darkness', dayTemp = '+120 °C', nightTemp = '−130 °C', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const cx = 500;
  const cy = 410;
  const arc = r(0.08, 0.95, Easing.inOut(Easing.quad));
  const ang = -Math.PI / 2 + arc * Math.PI * 2;
  const enter = r(0, 0.18);
  return (
    <SpaceBg stars={60}>
      <Art vw={VW} vh={VH}>
        <g transform={`translate(0 ${(1 - enter) * 40})`} opacity={enter}>
          <Burst cx={-40} cy={cy} r={170} spikes={12} fill={SUN} rot={frame / 60} />
          {[-110, -40, 30, 100].map((dy, i) => (
            <line key={i} x1={150} y1={cy + dy} x2={190 + 18 * Math.sin(frame / 6 + i)} y2={cy + dy} stroke={SUN} strokeWidth={9} strokeLinecap="round" opacity={0.9} />
          ))}
          <MoonDisc cx={cx} cy={cy} r={265} lit={0.5} spin={frame / 220} />
          <circle cx={cx} cy={cy} r={325} fill="none" stroke={colors.paper} strokeWidth={5} strokeDasharray="4 16" opacity={0.5} />
          <circle cx={cx} cy={cy} r={325} fill="none" stroke={colors.primary} strokeWidth={11} strokeLinecap="round" pathLength={1000} strokeDasharray={`${arc * 1000} 1000`} transform={`rotate(-90 ${cx} ${cy})`} />
          <circle cx={cx + Math.cos(ang) * 325} cy={cy + Math.sin(ang) * 325} r={20} fill={colors.primary} stroke={colors.line} strokeWidth={6} />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={390} y={830} k={r(0.2, 0.34)} color="white" size={58} sub={dayTemp} tilt={-2}>{day}</Tag>
      <Tag vw={VW} vh={VH} x={610} y={985} k={r(0.5, 0.64)} color="dark" size={58} sub={nightTemp} tilt={2}>{night}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** CraterReactor: a crater in permanent shadow, the low sun grazing the rim, a dead solar panel and a reactor glowing on the floor. */
export const CraterReactor: React.FC<Base & {label?: string; sub?: string}> = ({label = 'Reactor', sub = 'steady power', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const enter = r(0, 0.15);
  const cross = r(0.3, 0.42, Easing.out(Easing.back(2)));
  const open = r(0.5, 0.78);
  return (
    <SpaceBg stars={50}>
      <Art vw={VW} vh={VH}>
        <Burst cx={-30} cy={430} r={150} spikes={12} fill={SUN} rot={frame / 70} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={130} y1={400 + i * 34} x2={170 + (r(0, 0.4) * 680) * 0.2} y2={430 + i * 28} stroke={SUN} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
        ))}
        <g opacity={enter}>
          {/* ground with the crater bowl */}
          <rect x={-50} y={500} width={1100} height={620} fill={MOON_MID} stroke={colors.line} strokeWidth={8} />
          <path d="M120 505 Q500 1010 880 495 Z" fill="#1b1b1b" stroke={colors.line} strokeWidth={8} />
          <path d="M120 505 Q150 470 210 478 L215 505 Z" fill={MOON_LIT} stroke={colors.line} strokeWidth={6} />
          {/* solar panel in the shadow, struck out */}
          <g transform="translate(290 680) rotate(-8)" stroke={colors.line} strokeWidth={5}>
            <rect x={-80} y={-34} width={160} height={68} fill="#333" />
            {[-40, 0, 40].map((x) => (
              <line key={x} x1={x} y1={-34} x2={x} y2={34} stroke="#555" strokeWidth={3} />
            ))}
            <line x1={0} y1={34} x2={0} y2={70} />
          </g>
          <g opacity={cross} transform={`translate(290 680) scale(${cross})`} stroke={colors.primary} strokeWidth={22} strokeLinecap="round">
            <line x1={-70} y1={-60} x2={70} y2={60} />
            <line x1={70} y1={-60} x2={-70} y2={60} />
          </g>
          <Reactor x={590} y={800} scale={1.35} open={open} glow={r(0.45, 0.6)} />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={1000} k={r(0.62, 0.78)} color="primary" size={64} sub={sub}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
const PLANETS = [
  {name: 'Zem', pct: '100 %', y: 270, r: 48, bar: 330},
  {name: 'Mars', pct: '40 %', y: 500, r: 34, bar: 132},
  {name: 'Jupiter', pct: '5 %', y: 735, r: 78, bar: 17},
  {name: 'Saturn', pct: '1 %', y: 975, r: 54, bar: 4},
] as const;

/** SunlightFalloff: the Sun at the top, planets down the page; a bar of sunlight shrinks from 100 % to 1 %. `instant` planets are already shown (continue the scene in a later cut). */
export const SunlightFalloff: React.FC<Base & {upTo?: number; instant?: number}> = ({upTo = 4, instant = 0, durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const shown = PLANETS.slice(0, upTo);
  return (
    <SpaceBg stars={55}>
      <Art vw={VW} vh={VH}>
        <Burst cx={500} cy={-70} r={230} spikes={18} fill={SUN} rot={frame / 90} />
        <line x1={500} y1={100} x2={500} y2={1060} stroke={colors.paper} strokeWidth={3} strokeDasharray="6 14" opacity={0.35} />
        {shown.map((p, i) => {
          const at = i < instant ? -1 : 0.06 + (i - instant) * (0.8 / Math.max(1, upTo - instant));
          const k = i < instant ? 1 : r(at, at + 0.14, Easing.out(Easing.back(1.4)));
          const bar = i < instant ? 1 : r(at + 0.05, at + 0.22);
          return (
            <g key={p.name} opacity={Math.min(1, k * 2)}>
              <circle cx={500} cy={p.y} r={p.r * 1.0 * Math.max(0.01, k)} fill={p.name === 'Mars' ? colors.primary : p.name === 'Zem' ? '#CBD7C5' : '#D9C7A6'} stroke={colors.line} strokeWidth={7} />
              {p.name === 'Saturn' ? <ellipse cx={500} cy={p.y} rx={p.r * 1.9 * k} ry={p.r * 0.45 * k} fill="none" stroke={colors.line} strokeWidth={9} transform={`rotate(-14 500 ${p.y})`} /> : null}
              {p.name === 'Jupiter' ? [-0.4, 0, 0.4].map((b) => <line key={b} x1={500 - p.r * 0.9 * k} y1={p.y + p.r * b} x2={500 + p.r * 0.9 * k} y2={p.y + p.r * b} stroke="#A98F63" strokeWidth={8} />) : null}
              <rect x={410 - Math.max(3, p.bar * bar)} y={p.y - 14} width={Math.max(3, p.bar * bar)} height={28} fill={SUN} stroke={colors.line} strokeWidth={5} />
            </g>
          );
        })}
      </Art>
      {shown.map((p, i) => {
        const at = i < instant ? -1 : 0.06 + (i - instant) * (0.8 / Math.max(1, upTo - instant));
        const k = i < instant ? 1 : r(at + 0.08, at + 0.2, Easing.out(Easing.back(1.6)));
        return (
          <Tag key={p.name} vw={VW} vh={VH} x={780} y={p.y} k={k} color={i === upTo - 1 ? 'primary' : 'white'} size={56} sub={p.name}>{p.pct}</Tag>
        );
      })}
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** Power-line pulse along a polyline: small bright dots travelling from start to end. */
export const Pulses: React.FC<{pts: [number, number][]; speed?: number; on: number}> = ({pts, speed = 1, on}) => {
  const frame = useCurrentFrame();
  const d = `M${pts.map((p) => p.join(' ')).join(' L')}`;
  return (
    <g opacity={on}>
      <path d={d} fill="none" stroke={colors.paper} strokeWidth={6} opacity={0.35} />
      <path d={d} fill="none" stroke={SUN} strokeWidth={8} strokeLinecap="round" strokeDasharray="18 46" strokeDashoffset={-frame * 4 * speed} />
    </g>
  );
};

export const Dome: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={colors.line} strokeWidth={7} strokeLinejoin="round">
    <path d="M-110 0 A110 110 0 0 1 110 0 Z" fill={colors.paper} />
    <circle cx={-34} cy={-52} r={17} fill={SUN} />
    <circle cx={24} cy={-60} r={13} fill={SUN} />
    <rect x={30} y={-40} width={44} height={40} rx={6} fill={colors.primary} />
  </g>
);

/** ReactorPowers: one reactor feeds a base, a rover, a drill and heating through glowing power lines. */
export const ReactorPowers: React.FC<Base & {label?: string}> = ({label = 'Independent of the Sun', durationInFrames: dur}) => {
  const r = useRamp(dur);
  const on = r(0.3, 0.45);
  const spots: [number, number, string][] = [
    [250, 770, 'Base'],
    [750, 770, 'Rover'],
    [250, 980, 'Mining'],
    [750, 980, 'Ohrev'],
  ];
  return (
    <SpaceBg stars={45}>
      <Art vw={VW} vh={VH}>
        <Reactor x={500} y={330} scale={1.05} open={r(0.05, 0.3)} glow={1} />
        <Ground x0={-100} x1={1100} y={392} depth={30} />
        {spots.map(([x, y], i) => (
          <Pulses key={i} on={on * (i < 2 ? 1 : r(0.45, 0.6))} pts={[[500, 400], [500, 560], [x, 560], [x, y - 90]]} speed={1 + i * 0.1} />
        ))}
        <g opacity={r(0.2, 0.4)}>
          <Dome x={250} y={760} s={0.8} />
          <g transform="translate(750 740)" stroke={colors.line} strokeWidth={7} strokeLinejoin="round">
            <rect x={-80} y={-34} width={160} height={50} rx={10} fill={colors.paper} />
            <rect x={-30} y={-62} width={60} height={30} rx={8} fill={colors.primary} />
            <circle cx={-48} cy={26} r={26} fill={colors.dark} />
            <circle cx={48} cy={26} r={26} fill={colors.dark} />
            <line x1={50} y1={-34} x2={70} y2={-90} />
          </g>
        </g>
        <g opacity={r(0.45, 0.6)}>
          <g transform="translate(250 960)" stroke={colors.line} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
            <path d="M-40 60 L0 -70 L40 60 Z" fill={colors.paper} />
            <line x1={0} y1={-70} x2={0} y2={-100} />
            <line x1={-28} y1={20} x2={28} y2={20} />
            <path d="M-20 60 L0 100 L20 60 Z" fill={colors.primary} />
          </g>
          <g transform="translate(750 985)" stroke={colors.line} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
            <path d="M0 -80 C40 -40 60 -10 40 30 C30 60 -30 60 -40 30 C-55 -5 -20 -30 0 -80 Z" fill={FIRE} />
            <path d="M0 -20 C20 0 24 20 12 36 C-8 44 -22 20 -10 0 Z" fill={SUN} />
          </g>
        </g>
      </Art>
      {spots.map(([x, y, t], i) => (
        <Tag key={t} vw={VW} vh={VH} x={x} y={y + (i < 2 ? 78 : 90)} k={r(0.5 + i * 0.05, 0.62 + i * 0.05)} color="white" size={40}>{t}</Tag>
      ))}
      <Tag vw={VW} vh={VH} x={500} y={555} k={r(0.62, 0.8)} color="primary" size={46}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
const Lander: React.FC<{x: number; y: number; s?: number; light?: boolean; flame?: number}> = ({x, y, s = 1, light = true, flame = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={colors.line} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round">
    {flame > 0.02 ? (
      <>
        <path d={`M-14 36 Q0 ${36 + 90 * flame} 14 36 Z`} fill={FIRE} />
        <path d={`M-7 36 Q0 ${36 + 50 * flame} 7 36 Z`} fill={SUN} />
      </>
    ) : null}
    <line x1={-30} y1={30} x2={-58} y2={62} />
    <line x1={30} y1={30} x2={58} y2={62} />
    <line x1={-66} y1={62} x2={-48} y2={62} />
    <line x1={48} y1={62} x2={66} y2={62} />
    <path d="M-36 30 L-26 -14 L26 -14 L36 30 Z" fill={light ? colors.paper : '#9A958B'} />
    <rect x={-22} y={-44} width={44} height={30} rx={10} fill={light ? colors.primary : colors.paper} />
  </g>
);

/** PoleRace: the Moon seen from the side with its south pole at the bottom; two landers race for it, the first plants a flag. */
export const PoleRace: React.FC<Base & {label?: string}> = ({label = 'South Pole', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const a = r(0.08, 0.58, Easing.inOut(Easing.cubic));
  const b = r(0.15, 0.82, Easing.inOut(Easing.cubic));
  const qa = (t: number, p0: number, p1: number, p2: number) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * p1 + t * t * p2;
  const ax = qa(a, 120, 150, 500);
  const ay = qa(a, 90, 640, 760);
  const bx = qa(b, 880, 850, 640);
  const by = qa(b, 90, 600, 745);
  const flag = r(0.6, 0.72, Easing.out(Easing.back(2)));
  const pulse = 1 + 0.12 * Math.sin(frame / 4);
  return (
    <SpaceBg stars={65}>
      <Art vw={VW} vh={VH}>
        <MoonDisc cx={500} cy={460} r={330} lit={0.62} spin={0.2} />
        <g transform="translate(500 790)">
          <circle r={34 * pulse} fill="none" stroke={colors.primary} strokeWidth={8} />
          <circle r={14} fill={colors.primary} stroke={colors.line} strokeWidth={5} />
        </g>
        <Lander x={bx} y={by} s={0.9} light={false} flame={b < 0.99 ? 0.8 : 0} />
        <Lander x={ax} y={ay} s={0.9} flame={a < 0.99 ? 0.8 : 0} />
        <Flag x={470} y={808} h={170} grow={flag} />
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={990} k={r(0.12, 0.26)} color="white" size={56}>{label}</Tag>
      <Tag vw={VW} vh={VH} x={800} y={60} k={r(0.66, 0.8)} color="primary" size={52} tilt={3}>First one wins</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** LunarRules: a signpost on the regolith; boards swing out one by one: what may be mined, which standards apply, who may move where. */
export const LunarRules: React.FC<Base & {rules?: string[]; title?: string}> = ({rules = ['Mining', 'Normy', 'Pohyb'], title = 'Rules of the game', durationInFrames: dur}) => {
  const r = useRamp(dur);
  const ys = [430, 575, 720];
  const grow = r(0, 0.2);
  return (
    <SpaceBg stars={55}>
      <Art vw={VW} vh={VH}>
        <Ground x0={-100} x1={1100} y={880} depth={260} seed={3} />
        <g stroke={colors.line} strokeWidth={8} strokeLinejoin="round">
          <rect x={478} y={880 - 640 * grow} width={44} height={640 * grow} fill={colors.paper} />
          <path d="M440 880 L560 880 L540 850 L460 850 Z" fill={MOON_LIT} />
        </g>
        <Flag x={170} y={885} h={210} grow={r(0.1, 0.3)} />
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={235} k={r(0.12, 0.28)} color="white" size={64}>{title}</Tag>
      {rules.map((t, i) => {
        const k = r(0.28 + i * 0.18, 0.42 + i * 0.18, Easing.out(Easing.back(1.6)));
        const side = i % 2 === 0 ? -1 : 1;
        return <Tag key={t} vw={VW} vh={VH} x={500 + side * 215} y={ys[i]} k={k} color={(['primary', 'white', 'dark'] as const)[i % 3]} size={70} tilt={side * 3}>{t}</Tag>;
      })}
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** LunarLanding: a lander with a folded reactor touches down in a puff of dust; the reactor unfolds next to it; the year counts up to `year`. */
export const LunarLanding: React.FC<Base & {year?: number; from?: number; label?: string}> = ({year = 2030, from = 2026, label = 'Landing with a reactor', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const down = r(0.05, 0.55, Easing.out(Easing.quad));
  const y = 140 + down * 640;
  const touched = r(0.55, 0.62);
  const dust = r(0.55, 0.95);
  const open = r(0.62, 0.9);
  const yr = Math.round(interpolate(frame, [dur * 0.05, dur * 0.55], [from, year], {...clamp, easing: OUT}));
  return (
    <SpaceBg stars={55}>
      <Art vw={VW} vh={VH}>
        <Ground x0={-100} x1={1100} y={900} depth={260} seed={5} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const dir = i < 3 ? -1 : 1;
          const k = dust * (1 + (i % 3) * 0.5);
          return <ellipse key={i} cx={470 + dir * (60 + k * 150)} cy={900 - 8 - (i % 3) * 14} rx={30 + k * 40} ry={14 + k * 12} fill={MOON_LIT} stroke={colors.line} strokeWidth={5} opacity={touched * (1 - dust * 0.7)} />;
        })}
        <Lander x={400} y={y - 40} s={2.3} flame={down < 0.99 ? 1 : 0} />
        <g transform={`translate(${400 + 170} ${y - 10}) scale(1.4)`} opacity={1 - open}>
          <rect x={-34} y={-30} width={68} height={86} rx={8} fill={colors.primary} stroke={colors.line} strokeWidth={6} />
          <rect x={-34} y={-30} width={68} height={20} rx={8} fill={colors.paper} stroke={colors.line} strokeWidth={6} />
        </g>
        <Reactor x={780} y={900} scale={1.25} open={open} glow={open} />
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={180} k={r(0, 0.12)} color="primary" size={120}>{String(yr)}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={1010} k={r(0.65, 0.82)} color="white" size={52}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** TwoBases: lunar bases, each with its own reactor and a power line. `show` picks which are on screen, `instant` which are already there. */
export const TwoBases: React.FC<Base & {show?: ('usa' | 'cn')[]; instant?: ('usa' | 'cn')[]; usaLabel?: string; cnLabel?: string; cnSub?: string}> = ({
  show = ['usa', 'cn'],
  instant = [],
  usaLabel = 'USA · 2030',
  cnLabel = 'China · ILRS',
  cnSub = 'a few years later',
  durationInFrames: dur,
}) => {
  const r = useRamp(dur);
  const ys = show.length === 2 ? [420, 930] : [420];
  const rows = show.map((who, i) => {
    const pre = instant.includes(who);
    const k = pre ? 1 : r(0.08 + (i - instant.length) * 0.05, 0.4 + (i - instant.length) * 0.05, Easing.out(Easing.cubic));
    return {who, y: ys[i], k, pre};
  });
  return (
    <SpaceBg stars={50}>
      <Art vw={VW} vh={VH}>
        {rows.map(({who, y, k}) => (
          <g key={who} opacity={Math.min(1, k * 2)} transform={`translate(0 ${(1 - k) * 80})`}>
            <Ground x0={-100} x1={1100} y={y} depth={120} seed={who === 'usa' ? 7 : 9} />
            <Dome x={300} y={y} s={1.3} />
            <Reactor x={720} y={y} scale={0.72} open={k} glow={k} />
            <Pulses pts={[[420, y - 40], [620, y - 40]]} on={k} />
          </g>
        ))}
      </Art>
      {rows.map(({who, y, k}) =>
        who === 'usa' ? (
          <Tag key={who} vw={VW} vh={VH} x={330} y={y - 290} k={k} color="white" size={60}>{usaLabel}</Tag>
        ) : (
          <Tag key={who} vw={VW} vh={VH} x={380} y={y - 285} k={k} color="primary" size={60} sub={cnSub}>{cnLabel}</Tag>
        ),
      )}
    </SpaceBg>
  );
};

export const MOON_SCENES = {MoonDayNight, CraterReactor, SunlightFalloff, ReactorPowers, PoleRace, LunarRules, LunarLanding, TwoBases};

/**
 * Voyager scenes (drawn in code, brand look): the twin probes gliding, the trip out of the solar system, the RTG that powers
 * them, a firmware upload over 25 billion km, and a ping that takes a light-day.
 */
import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {colors} from '../../brand';
import {clamp} from '../../lib/anim';
import type {Base} from './common';
import {Pulses} from './moonScenes';
import {Probe} from './space';
import {Art, Burst, Earth, FIRE, INK, OUT, SpaceBg, SUN, Tag, useRamp} from './spaceKit';

const VW = 1000;

const ProbeAt: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = -6}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-200 -120)`}>
    <Probe stroke={colors.line} fill={colors.paper} accent={colors.primary} />
  </g>
);

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** VoyagerPair: Voyager 1 and 2 glide through a starfield, a red "1977" stamp lands. `top` reserves room (art units) for a name card. */
export const VoyagerPair: React.FC<Base & {year?: string; top?: number}> = ({year = '1977', top = 0, durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const VH = 1100 + top;
  const enter = r(0, 0.3);
  const bob = (k: number) => Math.sin(frame / 22 + k) * 12;
  return (
    <SpaceBg stars={85} speed={2}>
      <Art vw={VW} vh={VH}>
        <g transform={`translate(0 ${top})`}>
          <line x1={-100} y1={420} x2={260} y2={420} stroke={colors.primary} strokeWidth={8} strokeDasharray="26 22" strokeLinecap="round" opacity={enter} />
          <line x1={-100} y1={770} x2={150} y2={770} stroke={colors.paper} strokeWidth={6} strokeDasharray="22 22" strokeLinecap="round" opacity={enter * 0.6} />
          <ProbeAt x={470 + (1 - enter) * -600} y={420 + bob(0)} s={1.7} />
          <ProbeAt x={600 + (1 - enter) * -700} y={800 + bob(2)} s={1.25} rot={4} />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={330} y={top + 150} k={r(0.18, 0.32)} color="white" size={52}>Voyager 1</Tag>
      <Tag vw={VW} vh={VH} x={700} y={top + 960} k={r(0.3, 0.44)} color="white" size={46}>Voyager 2</Tag>
      <Tag vw={VW} vh={VH} x={760} y={top + 640} k={r(0.5, 0.68, Easing.out(Easing.back(2)))} color="primary" size={120} tilt={-4}>{year}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
const SUNX = 500;
const SUNY = 860;
const bez = (t: number): [number, number] => {
  const p = [[570, 800], [640, 600], [520, 420], [650, 300]] as const;
  const q = [[650, 300], [780, 180], [900, 150], [970, 40]] as const;
  const [a, b] = t < 0.5 ? [p, t * 2] : [q, (t - 0.5) * 2];
  const m = 1 - b;
  return [m ** 3 * a[0][0] + 3 * m * m * b * a[1][0] + 3 * m * b * b * a[2][0] + b ** 3 * a[3][0], m ** 3 * a[0][1] + 3 * m * m * b * a[1][1] + 3 * m * b * b * a[2][1] + b ** 3 * a[3][1]];
};
const ORBITS = [
  {name: 'Jupiter', r: 150, c: '#D9C7A6'},
  {name: 'Saturn', r: 250, c: '#E4D29A'},
  {name: 'Uranus', r: 350, c: '#CBD7C5'},
  {name: 'Neptune', r: 440, c: '#D8D2C4'},
];

/** SolarSystemExit: top-down orbits, the probe's path passes Jupiter, Saturn, Uranus and Neptune and leaves through the edge. */
export const SolarSystemExit: React.FC<Base & {out?: string}> = ({out = 'Beyond the solar system', durationInFrames: dur}) => {
  const r = useRamp(dur);
  const t = r(0.08, 0.9, Easing.inOut(Easing.quad));
  const [px, py] = bez(t);
  const hits = ORBITS.map((o) => {
    let k = 0;
    for (let i = 0; i <= 200; i++) {
      const [x, y] = bez(i / 200);
      if (Math.hypot(x - SUNX, y - SUNY) >= o.r) {
        k = i / 200;
        break;
      }
    }
    const [x, y] = bez(k);
    return {...o, k, x, y};
  });
  const trail = Array.from({length: 40}, (_, i) => bez(Math.min(t, (i / 39) * t)));
  const enter = r(0, 0.15);
  return (
    <SpaceBg stars={70}>
      <Art vw={VW} vh={1100}>
        <g opacity={enter}>
          <circle cx={SUNX} cy={SUNY} r={500} fill="none" stroke={colors.primary} strokeWidth={5} strokeDasharray="14 14" opacity={0.7} />
          {ORBITS.map((o) => (
            <circle key={o.name} cx={SUNX} cy={SUNY} r={o.r} fill="none" stroke={colors.paper} strokeWidth={3} opacity={0.35} />
          ))}
          <Burst cx={SUNX} cy={SUNY} r={62} spikes={12} fill={SUN} />
        </g>
        {hits.map((h, i) => {
          const a = Math.atan2(h.y - SUNY, h.x - SUNX);
          return <circle key={h.name} cx={SUNX + Math.cos(a) * h.r} cy={SUNY + Math.sin(a) * h.r} r={[26, 22, 17, 17][i]} fill={h.c} stroke={colors.line} strokeWidth={5} opacity={enter} />;
        })}
        <polyline points={trail.map((p) => p.join(',')).join(' ')} fill="none" stroke={colors.primary} strokeWidth={9} strokeLinecap="round" />
        <g transform={`translate(${px} ${py}) rotate(-30)`}>
          <circle r={16} fill={colors.paper} stroke={colors.line} strokeWidth={6} />
          <circle r={34 + 4 * Math.sin(t * 60)} fill="none" stroke={colors.primary} strokeWidth={4} opacity={0.7} />
        </g>
      </Art>
      {hits.map((h) => {
        const k = r(h.k * 0.82 + 0.1, h.k * 0.82 + 0.2, Easing.out(Easing.back(1.6)));
        const a = Math.atan2(h.y - SUNY, h.x - SUNX);
        return <Tag key={h.name} vw={VW} vh={1100} x={SUNX + Math.cos(a) * h.r - 130} y={SUNY + Math.sin(a) * h.r + 8} k={k * (t < 0.99 ? 1 : 1)} color="white" size={36}>{h.name}</Tag>;
      })}
      <Tag vw={VW} vh={1100} x={560} y={110} k={r(0.82, 0.95, Easing.out(Easing.back(1.8)))} color="primary" size={50} tilt={-3}>{out}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** RTGDiagram: a plutonium generator in cutaway; heat from the glowing pellets becomes electricity that feeds computer, radio and instruments. */
export const RTGDiagram: React.FC<Base & {title?: string}> = ({title = 'Plutonium RTG', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const enter = r(0, 0.2);
  const heat = r(0.18, 0.4);
  const flow = r(0.38, 0.55);
  const pulse = 0.7 + 0.3 * Math.sin(frame / 5);
  const sinks: [number, string][] = [[200, 'Computer'], [500, 'Radio'], [800, 'Instruments']];
  return (
    <SpaceBg stars={45}>
      <Art vw={VW} vh={1100}>
        <g opacity={enter} transform={`translate(0 ${(1 - enter) * 50})`} stroke={colors.line} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={355} y={190 + i * 70} width={290} height={34} rx={8} fill={colors.paper} />
          ))}
          <rect x={400} y={170} width={200} height={440} rx={26} fill={colors.paper} />
          {/* cutaway with glowing pellets */}
          <rect x={430} y={230} width={140} height={320} rx={16} fill={INK} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={448} y={246 + i * 76} width={104} height={58} rx={10} fill={i % 2 ? colors.primary : FIRE} opacity={0.6 + 0.4 * pulse * heat} stroke={SUN} strokeWidth={4} />
          ))}
        </g>
        {/* heat rising to both sides */}
        {[-1, 1].map((d) => (
          <g key={d} opacity={heat} stroke={FIRE} strokeWidth={8} strokeLinecap="round" fill="none">
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${500 + d * 175} ${420 - i * 70} q${d * 28} -22 0 -44 q${-d * 28} -22 0 -44`} transform={`translate(0 ${-((frame * 1.6 + i * 20) % 40)})`} opacity={1 - ((frame * 1.6 + i * 20) % 40) / 50} />
            ))}
          </g>
        ))}
        {sinks.map(([x], i) => (
          <Pulses key={i} on={flow} pts={[[500, 612], [500, 700], [x, 700], [x, 800]]} speed={1 + i * 0.12} />
        ))}
        <g opacity={flow} stroke={colors.line} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
          <path d="M520 640 L478 700 L506 700 L486 760 L546 684 L514 684 Z" fill={SUN} />
          {/* computer */}
          <g transform="translate(200 870)">
            <rect x={-70} y={-48} width={140} height={96} rx={10} fill={colors.paper} />
            <rect x={-54} y={-34} width={108} height={64} fill={INK} />
            <path d="M-30 0 L-12 -14 M-30 0 L-12 14 M12 -14 L30 0 L12 14" stroke={SUN} fill="none" strokeWidth={6} />
          </g>
          {/* radio dish */}
          <g transform="translate(500 870)">
            <path d="M-70 -30 Q0 80 70 -30 Z" fill={colors.paper} />
            <line x1={0} y1={14} x2={0} y2={-52} />
            <circle cx={0} cy={-58} r={9} fill={colors.primary} />
            <path d="M30 -70 q24 -18 0 -36 M44 -78 q38 -26 0 -54" fill="none" stroke={SUN} strokeWidth={6} />
          </g>
          {/* instruments gauge */}
          <g transform="translate(800 870)">
            <circle r={62} fill={colors.paper} />
            <path d="M-42 20 A46 46 0 0 1 42 20" fill="none" stroke={colors.primary} strokeWidth={10} />
            <line x1={0} y1={14} x2={26 * Math.cos(-0.5 + 0.4 * Math.sin(frame / 12))} y2={14 - 34} strokeWidth={8} />
          </g>
        </g>
      </Art>
      <Tag vw={VW} vh={1100} x={500} y={110} k={r(0.05, 0.2, Easing.out(Easing.back(1.6)))} color="primary" size={60} sub="nuclear power source">{title}</Tag>
      {sinks.map(([x, t], i) => (
        <Tag key={t} vw={VW} vh={1100} x={x} y={985} k={r(0.5 + i * 0.07, 0.62 + i * 0.07)} color="white" size={38}>{t}</Tag>
      ))}
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
const EX = 230;
const EY = 300;
const VX = 770;
const VY = 780;

const RadioLink: React.FC<{color?: string}> = ({color = colors.paper}) => (
  <line x1={EX} y1={EY} x2={VX} y2={VY} stroke={color} strokeWidth={5} strokeDasharray="4 18" strokeLinecap="round" opacity={0.7} />
);

/** FirmwareUpload: data packets travel from Earth to Voyager 25 billion km away while a progress bar fills to 100 %. */
export const FirmwareUpload: React.FC<Base & {label?: string; distance?: string}> = ({label = 'New firmware', distance = '25 bn km', durationInFrames: dur}) => {
  const r = useRamp(dur);
  const prog = r(0.12, 0.85, Easing.inOut(Easing.quad));
  const done = r(0.86, 0.95, Easing.out(Easing.back(2)));
  const frame = useCurrentFrame();
  return (
    <SpaceBg stars={60}>
      <Art vw={VW} vh={1100}>
        <RadioLink />
        <Earth cx={EX} cy={EY} r={110} />
        <ProbeAt x={VX} y={VY} s={0.8} rot={-8} />
        {[0, 1, 2, 3, 4].map((i) => {
          const k = ((frame * 0.018 + i / 5) % 1);
          return <rect key={i} x={EX + (VX - EX) * k - 18} y={EY + (VY - EY) * k - 18} width={36} height={36} rx={6} fill={i % 2 ? SUN : colors.primary} stroke={colors.line} strokeWidth={5} opacity={r(0.08, 0.16)} transform={`rotate(${k * 160} ${EX + (VX - EX) * k} ${EY + (VY - EY) * k})`} />;
        })}
        <g transform="translate(160 960)">
          <rect width={680} height={60} rx={14} fill={colors.dark} stroke={colors.paper} strokeWidth={6} />
          <rect x={7} y={7} width={Math.max(0, 666 * prog)} height={46} rx={9} fill={colors.primary} />
        </g>
      </Art>
      <Tag vw={VW} vh={1100} x={500} y={95} k={r(0.04, 0.2, Easing.out(Easing.back(1.6)))} color="white" size={56}>{label}</Tag>
      <Tag vw={VW} vh={1100} x={500} y={560} k={r(0.15, 0.3)} color="primary" size={50} tilt={-8}>{distance}</Tag>
      <Tag vw={VW} vh={1100} x={500} y={1050} k={done} color="dark" size={44}>{`${Math.round(prog * 100)} %  ✓`}</Tag>
    </SpaceBg>
  );
};

/** SignalPing: a pulse leaves Earth, takes a light-day to reach Voyager, and a light-day to come back. */
export const SignalPing: React.FC<Base & {oneWay?: string; title?: string; end?: string}> = ({oneWay = '1 light day', title = 'Ping', end = 'ping ≈ a day', durationInFrames: dur}) => {
  const r = useRamp(dur);
  const out = r(0.1, 0.5, Easing.inOut(Easing.cubic));
  const back = r(0.5, 0.92, Easing.inOut(Easing.cubic));
  const t = back > 0 ? 1 - back : out;
  const x = EX + (VX - EX) * t;
  const y = EY + (VY - EY) * t;
  const ring = (k: number) => ({r: 30 + 90 * ((k * 3) % 1), o: 0.8 * (1 - ((k * 3) % 1))});
  const rr = ring(out + back);
  return (
    <SpaceBg stars={60}>
      <Art vw={VW} vh={1100}>
        <RadioLink />
        <Earth cx={EX} cy={EY} r={110} />
        <ProbeAt x={VX} y={VY} s={0.8} rot={-8} />
        <circle cx={x} cy={y} r={rr.r} fill="none" stroke={colors.primary} strokeWidth={8} opacity={rr.o} />
        <circle cx={x} cy={y} r={20} fill={back > 0 ? SUN : colors.primary} stroke={colors.line} strokeWidth={6} />
      </Art>
      <Tag vw={VW} vh={1100} x={500} y={95} k={r(0.03, 0.16, Easing.out(Easing.back(1.6)))} color="white" size={64}>{title}</Tag>
      <Tag vw={VW} vh={1100} x={560} y={560} k={r(0.3, 0.46, Easing.out(Easing.back(1.6)))} color="primary" size={48} tilt={-8}>{`→ ${oneWay}`}</Tag>
      <Tag vw={VW} vh={1100} x={500} y={1000} k={r(0.78, 0.92, Easing.out(Easing.back(1.8)))} color="dark" size={56}>{end}</Tag>
    </SpaceBg>
  );
};

export const VOYAGER_SCENES = {VoyagerPair, SolarSystemExit, RTGDiagram, FirmwareUpload, SignalPing};
export {FIRE, OUT, clamp, interpolate};

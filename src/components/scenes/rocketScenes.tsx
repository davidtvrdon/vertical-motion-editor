/**
 * Rocket scenes (drawn in code, brand look): a launch that explodes with the reactor on its tip, the reactor falling and
 * hitting the ground, the fallout spreading, a one-in-100,000 dot field, a scale weighing reward against risk, the risk equation.
 */
import React from 'react';
import {Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {colors, hatchDiagonal} from '../../brand';
import {clamp} from '../../lib/anim';
import type {Base} from './common';
import {Art, Burst, FIRE, INK, MOON_MID, OUT, Reactor, RocketShape, SUN, Tag, Trefoil, useRamp} from './spaceKit';

const VW = 1000;
const VH = 1100;
const PAPER_BG = '#ECE7DD';

const Paper: React.FC<{children?: React.ReactNode; bg?: string}> = ({children, bg = PAPER_BG}) => (
  <div style={{position: 'absolute', inset: 0, background: bg, overflow: 'hidden'}}>{children}</div>
);

const GroundBand: React.FC<{y: number}> = ({y}) => (
  <g>
    <rect x={-100} y={y} width={1200} height={400} fill={colors.dark} stroke={colors.line} strokeWidth={8} />
    <rect x={-100} y={y} width={1200} height={24} fill={colors.primary} />
  </g>
);

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** RocketLaunch: the rocket (reactor capsule on its tip) lifts off, shakes, and bursts apart; the capsule is flung out. */
export const RocketLaunch: React.FC<Base & {label?: string}> = ({label = 'EXPLOSION', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const lift = r(0.05, 0.6, Easing.in(Easing.quad));
  const boom = r(0.62, 0.8, Easing.out(Easing.cubic));
  const exploded = boom > 0;
  const y = 720 - lift * 330;
  const shake = lift > 0.05 && !exploded ? Math.sin(frame * 2.3) * 4 * lift : 0;
  const debris = r(0.62, 1, Easing.out(Easing.quad));
  const pieces = [
    {dx: -330, dy: -120, rot: -140, w: 70, h: 120, f: colors.paper},
    {dx: 300, dy: -200, rot: 160, w: 60, h: 90, f: colors.primary},
    {dx: -190, dy: 190, rot: 220, w: 90, h: 50, f: colors.paper},
    {dx: 250, dy: 170, rot: -200, w: 80, h: 60, f: colors.dark},
    {dx: 40, dy: -300, rot: 90, w: 50, h: 80, f: colors.primary},
  ];
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        {/* launch tower */}
        <g stroke={colors.line} strokeWidth={8} fill="none">
          <line x1={120} y1={930} x2={120} y2={330} />
          <line x1={220} y1={930} x2={220} y2={330} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M120 ${930 - i * 100} L220 ${830 - i * 100} M220 ${930 - i * 100} L120 ${830 - i * 100}`} strokeWidth={5} />
          ))}
        </g>
        <GroundBand y={930} />
        {!exploded ? <RocketShape x={500 + shake} y={y} scale={1.4} flame={lift > 0 ? 1 : 0.3} /> : null}
        {exploded ? (
          <g>
            <Burst cx={500} cy={y - 40} r={80 + boom * 280} spikes={16} fill={FIRE} rot={frame / 30} />
            <Burst cx={500} cy={y - 40} r={(80 + boom * 280) * 0.62} spikes={14} fill={SUN} rot={-frame / 25} />
            {pieces.map((p, i) => (
              <rect key={i} x={-p.w / 2} y={-p.h / 2} width={p.w} height={p.h} fill={p.f} stroke={colors.line} strokeWidth={6} transform={`translate(${500 + p.dx * debris} ${y - 40 + p.dy * debris + 320 * debris * debris * 0.4}) rotate(${p.rot * debris})`} />
            ))}
            {/* the reactor capsule, flung to the right */}
            <g transform={`translate(${500 + 330 * debris} ${y - 140 - 120 * Math.sin(debris * Math.PI) + 260 * debris * debris}) rotate(${300 * debris})`}>
              <rect x={-34} y={-38} width={68} height={76} rx={8} fill={colors.primary} stroke={colors.line} strokeWidth={7} />
              <Trefoil cx={0} cy={0} r={24} />
            </g>
          </g>
        ) : null}
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={1010} k={r(0.7, 0.84, Easing.out(Easing.back(2)))} color="primary" size={96} tilt={-3}>{label}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** ReactorFall: the reactor capsule tumbles out of a burning debris trail, hits the ground, cracks open and glows. */
export const ReactorFall: React.FC<Base & {label?: string}> = ({label = 'Unwanted criticality', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const fall = r(0.04, 0.52, Easing.in(Easing.quad));
  const hit = r(0.52, 1, Easing.out(Easing.cubic));
  const cx = 230 + fall * 290;
  const cy = -60 + fall * 810;
  const open = r(0.58, 0.78);
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        <GroundBand y={860} />
        {fall < 1 ? (
          <g>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <circle key={i} cx={cx - (i + 1) * 36 * (1 - 0.0) * 0.8 * (230 / 290)} cy={cy - (i + 1) * 62} r={26 - i * 3} fill={i % 2 ? FIRE : SUN} stroke={colors.line} strokeWidth={5} opacity={1 - i * 0.14} />
            ))}
            <g transform={`translate(${cx} ${cy}) rotate(${fall * 420}) scale(1.6)`}>
              <rect x={-44} y={-52} width={88} height={104} rx={10} fill={colors.primary} stroke={colors.line} strokeWidth={8} />
              <rect x={-44} y={-52} width={88} height={26} rx={10} fill={colors.paper} stroke={colors.line} strokeWidth={8} />
              <Trefoil cx={0} cy={8} r={28} />
            </g>
          </g>
        ) : null}
        {fall >= 1 ? (
          <g transform="translate(520 862) scale(1.55) translate(-520 -862)">
            <ellipse cx={520} cy={862} rx={60 + hit * 380} ry={10 + hit * 26} fill="none" stroke={colors.primary} strokeWidth={10 * (1 - hit * 0.6)} opacity={1 - hit * 0.5} />
            {[-1, 1, -1, 1, -1, 1].map((d, i) => (
              <circle key={i} cx={520 + d * (50 + hit * (110 + i * 30))} cy={850 - Math.sin(hit * Math.PI) * (60 + i * 18)} r={22 + i * 5} fill={MOON_MID} stroke={colors.line} strokeWidth={5} opacity={1 - hit * 0.7} />
            ))}
            {[-70, -20, 30, 80].map((dx, i) => (
              <line key={i} x1={520 + dx} y1={862} x2={520 + dx * 1.8} y2={862 + 40 + i * 12} stroke={colors.paper} strokeWidth={5} opacity={hit} />
            ))}
            {/* cracked capsule with a glowing core */}
            <g transform="translate(520 810)">
              <rect x={-60} y={-22} width={120} height={70} rx={8} fill={colors.primary} stroke={colors.line} strokeWidth={8} transform="rotate(-7)" />
              <circle cx={0} cy={-6} r={30 + 22 * open + 4 * Math.sin(frame / 3)} fill={SUN} stroke={colors.line} strokeWidth={7} opacity={open} />
              <circle cx={0} cy={-6} r={16 + 10 * open} fill={colors.primary} opacity={open} />
            </g>
            <g opacity={open} transform={`translate(520 ${650 - open * 40}) scale(${open})`}>
              <Trefoil cx={0} cy={0} r={74} />
            </g>
          </g>
        ) : null}
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={1010} k={r(0.68, 0.84, Easing.out(Easing.back(1.8)))} color="primary" size={58}>{label}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** Fallout: seen from above, a cloud spreads from the impact over fields and houses; houses in its path turn red. */
export const Fallout: React.FC<Base & {label?: string}> = ({label = 'Material spreads around', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const spread = r(0.1, 0.9, Easing.out(Easing.quad));
  const houses: [number, number][] = [[430, 470], [560, 640], [690, 520], [760, 760], [610, 380], [850, 600], [470, 820], [880, 430]];
  const blobs = Array.from({length: 9}, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const reach = (0.45 + 0.55 * random(`fl${i}`)) * spread;
    return {x: 240 + Math.cos(a) * 70 * spread + 520 * reach * (0.45 + 0.5 * Math.cos(a * 0.6)), y: 600 + Math.sin(a) * 210 * spread * 0.9, r: 40 + 110 * spread * (0.6 + 0.5 * random(`fr${i}`))};
  });
  const covered = (hx: number, hy: number) => blobs.some((b) => Math.hypot(b.x - hx, b.y - hy) < b.r * 0.95);
  return (
    <Paper bg="#E4DED2">
      <Art vw={VW} vh={VH}>
        {/* fields */}
        {Array.from({length: 7}, (_, i) => (
          <line key={`h${i}`} x1={-100} y1={200 + i * 150} x2={1100} y2={200 + i * 150} stroke="#C9C2B3" strokeWidth={6} />
        ))}
        {Array.from({length: 7}, (_, i) => (
          <line key={`v${i}`} x1={80 + i * 160} y1={100} x2={80 + i * 160} y2={1100} stroke="#C9C2B3" strokeWidth={6} />
        ))}
        {houses.map(([x, y], i) => {
          const hit = covered(x, y);
          return (
            <g key={i} transform={`translate(${x} ${y})`} stroke={colors.line} strokeWidth={6} strokeLinejoin="round">
              <rect x={-30} y={-6} width={60} height={44} fill={hit ? colors.primary : colors.paper} />
              <path d="M-38 -6 L0 -44 L38 -6 Z" fill={hit ? colors.primaryDark : colors.dark} />
            </g>
          );
        })}
        {blobs.map((b, i) => (
          <circle key={i} cx={b.x + 6 * Math.sin(frame / 9 + i)} cy={b.y} r={b.r} fill={colors.primary} opacity={0.32} stroke={colors.primary} strokeWidth={6} />
        ))}
        <g transform="translate(240 600)">
          <circle r={34} fill={colors.dark} stroke={colors.line} strokeWidth={6} />
          <Trefoil cx={0} cy={0} r={52} />
        </g>
        <g stroke={colors.line} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill={colors.paper} opacity={r(0.05, 0.2)}>
          <path d="M600 190 L840 190 L840 150 L930 215 L840 280 L840 240 L600 240 Z" />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={1010} k={r(0.18, 0.34, Easing.out(Easing.back(1.6)))} color="white" size={52}>{label}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** OneInAHundredThousand: a dot field zooms out until a single red dot is lost among the rest: 1 : 100 000. */
export const OneInAHundredThousand: React.FC<Base & {big?: string; label?: string}> = ({big = '1 : 100 000', label = 'less than one in a hundred thousand', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const zoom = interpolate(r(0.05, 0.85, Easing.inOut(Easing.cubic)), [0, 1], [2.6, 0.5]);
  const id = React.useId().replace(/:/g, '');
  const ring = 1 + 0.15 * Math.sin(frame / 4);
  return (
    <div style={{position: 'absolute', inset: 0, background: INK, overflow: 'hidden'}}>
      <Art vw={VW} vh={VH}>
        <defs>
          <pattern id={`d${id}`} width={34} height={34} patternUnits="userSpaceOnUse">
            <circle cx={17} cy={17} r={6} fill={colors.paper} opacity={0.85} />
          </pattern>
        </defs>
        <g transform={`translate(500 560) scale(${zoom}) translate(-500 -560)`}>
          <rect x={-1200} y={-1200} width={3400} height={3400} fill={`url(#d${id})`} />
          <circle cx={509} cy={561} r={13} fill={colors.primary} stroke={colors.line} strokeWidth={3} />
          <circle cx={509} cy={561} r={34 * ring} fill="none" stroke={colors.primary} strokeWidth={6 / zoom} opacity={r(0.5, 0.75)} />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={170} k={r(0.3, 0.5, Easing.out(Easing.back(1.8)))} color="primary" size={120}>{big}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={1000} k={r(0.6, 0.8)} color="white" size={46}>{label}</Tag>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** WeighIt: a scale with the reactor on one pan and the explosion on the other; it keeps wobbling; "do politicians go for it?" */
export const WeighIt: React.FC<Base & {title?: string; left?: string; right?: string}> = ({title = 'Is it worth it?', left = 'Reactor', right = 'Risk', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const enter = r(0, 0.2);
  const ang = (14 * Math.sin(frame / 14) * (1 - 0.35 * r(0.2, 1)) + 4) * (Math.PI / 180);
  const L = 330;
  const px = 500;
  const py = 480;
  const lx = px - Math.cos(ang) * L;
  const ly = py + Math.sin(ang) * L * -1;
  const rx = px + Math.cos(ang) * L;
  const ry = py + Math.sin(ang) * L;
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        <g opacity={enter} transform={`translate(0 ${(1 - enter) * 60})`} stroke={colors.line} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
          <path d={`M${px - 120} 960 L${px + 120} 960 L${px + 40} 900 L${px - 40} 900 Z`} fill={colors.dark} />
          <rect x={px - 20} y={py} width={40} height={430} fill={colors.paper} />
          <line x1={lx} y1={ly} x2={rx} y2={ry} strokeWidth={16} />
          <circle cx={px} cy={py} r={30} fill={colors.primary} />
          {/* left pan: reactor */}
          <line x1={lx} y1={ly} x2={lx - 130} y2={ly + 190} strokeWidth={5} />
          <line x1={lx} y1={ly} x2={lx + 130} y2={ly + 190} strokeWidth={5} />
          <path d={`M${lx - 150} ${ly + 190} L${lx + 150} ${ly + 190} Q${lx} ${ly + 270} ${lx - 150} ${ly + 190} Z`} fill={colors.paper} />
          <g transform={`translate(${lx} ${ly + 186}) scale(0.42)`}>
            <Reactor x={0} y={0} open={1} glow={1} />
          </g>
          {/* right pan: explosion */}
          <line x1={rx} y1={ry} x2={rx - 130} y2={ry + 190} strokeWidth={5} />
          <line x1={rx} y1={ry} x2={rx + 130} y2={ry + 190} strokeWidth={5} />
          <path d={`M${rx - 150} ${ry + 190} L${rx + 150} ${ry + 190} Q${rx} ${ry + 270} ${rx - 150} ${ry + 190} Z`} fill={colors.paper} />
          <g transform={`translate(${rx} ${ry + 120})`}>
            <Burst cx={0} cy={0} r={72 + 6 * Math.sin(frame / 3)} spikes={12} fill={FIRE} rot={frame / 40} />
          </g>
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={190} k={r(0.1, 0.3, Easing.out(Easing.back(1.6)))} color="primary" size={78}>{title}</Tag>
      <Tag vw={VW} vh={VH} x={lx} y={ly - 70} k={r(0.3, 0.45)} color="white" size={44}>{left}</Tag>
      <Tag vw={VW} vh={VH} x={rx} y={ry - 70} k={r(0.4, 0.55)} color="dark" size={44}>{right}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={1030} k={r(0.55, 0.75)} color="white" size={46}>politicians and governments decide</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** RiskEquation: RISK = CHANCE × CONSEQUENCES, each term landing with its own icon; the last one is what the experts simulate. */
export const RiskEquation: React.FC<Base & {chance?: string; note?: string}> = ({chance = '1 : 100 000', note = 'experts run the numbers here', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const bar = (y: number, k: number) => (
    <g opacity={k} stroke={colors.line} strokeWidth={0}>
      <rect x={440} y={y - 36} width={120} height={22} fill={colors.dark} transform={`scale(${k} 1) translate(${(1 - k) * 440 * 0} 0)`} />
      <rect x={440} y={y + 14} width={120} height={22} fill={colors.dark} />
    </g>
  );
  const cross = r(0.42, 0.52, Easing.out(Easing.back(2)));
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        {bar(380, r(0.2, 0.3))}
        <g opacity={cross} transform={`translate(500 700) scale(${cross})`} stroke={colors.dark} strokeWidth={30} strokeLinecap="round">
          <line x1={-55} y1={-55} x2={55} y2={55} />
          <line x1={55} y1={-55} x2={-55} y2={55} />
        </g>
        <g opacity={r(0.34, 0.48)}>
          <circle cx={870} cy={540} r={26} fill={colors.primary} stroke={colors.line} strokeWidth={6} />
          <circle cx={870} cy={540} r={52 + 5 * Math.sin(frame / 4)} fill="none" stroke={colors.primary} strokeWidth={6} />
        </g>
        <g opacity={r(0.55, 0.7)}>
          <Burst cx={870} cy={850} r={78 + 5 * Math.sin(frame / 3)} spikes={11} fill={FIRE} rot={frame / 50} />
        </g>
        <g opacity={r(0.72, 0.86)} stroke={colors.line} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill={colors.primary}>
          <path d="M500 1000 L500 940 M470 960 L500 925 L530 960" fill="none" />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={230} k={r(0.04, 0.2, Easing.out(Easing.back(1.6)))} color="primary" size={110}>RISK</Tag>
      <Tag vw={VW} vh={VH} x={500} y={545} k={r(0.3, 0.46, Easing.out(Easing.back(1.6)))} color="white" size={86} sub={chance}>CHANCE</Tag>
      <Tag vw={VW} vh={VH} x={500} y={855} k={r(0.52, 0.68, Easing.out(Easing.back(1.6)))} color="dark" size={86}>CONSEQUENCES</Tag>
      <Tag vw={VW} vh={VH} x={500} y={1045} k={r(0.72, 0.88, Easing.out(Easing.back(1.8)))} color="primary" size={42}>{note}</Tag>
    </Paper>
  );
};

export const ROCKET_SCENES = {RocketLaunch, ReactorFall, Fallout, OneInAHundredThousand, WeighIt, RiskEquation};
export {OUT, clamp, hatchDiagonal};

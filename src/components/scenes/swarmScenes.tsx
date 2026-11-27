/**
 * Data centres in space, part 1 (drawn in code, brand look): the box that can't fly, the box that breaks into a swarm,
 * a drone light show, the satellite count, proven tech; and the energy argument: the 10-year power plant, the slow
 * panel factory, the far-away plant, solar in orbit vs on the ground, no neighbours and no water in orbit.
 */
import React from 'react';
import {Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {colors, LOCALE} from '../../brand';
import {clamp} from '../../lib/anim';
import type {Base} from './common';
import {fmt} from './common';
import {DataHall, EarthLimb, Laser, PANEL, Sat, STEEL, swarmPoints} from './orbitKit';
import {Art, Burst, Earth, FIRE, INK, OUT, RocketShape, SpaceBg, SUN, Tag, useRamp} from './spaceKit';

const VW = 1000;
const VH = 1100;
const PAPER_BG = '#ECE7DD';
const BACK = Easing.out(Easing.back(1.7));

const Paper: React.FC<{children?: React.ReactNode; bg?: string}> = ({children, bg = PAPER_BG}) => (
  <div style={{position: 'absolute', inset: 0, background: bg, overflow: 'hidden'}}>{children}</div>
);

const GroundBand: React.FC<{y: number}> = ({y}) => (
  <g>
    <rect x={-200} y={y} width={1400} height={500} fill={colors.dark} stroke={colors.line} strokeWidth={8} />
    <rect x={-200} y={y} width={1400} height={22} fill={colors.primary} />
  </g>
);

/** A red rubber stamp that slams in (k 0–1). */
const Stamp: React.FC<{x: number; y: number; k: number; text: string; size?: number; rot?: number}> = ({x, y, k, text, size = 120, rot = -12}) => {
  if (k <= 0.01) return null;
  const sc = 1 + (1 - k) * 1.6;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={Math.min(1, k * 1.5)}>
      <rect x={-text.length * size * 0.36} y={-size * 0.72} width={text.length * size * 0.72} height={size * 1.3} rx={14} fill="none" stroke={colors.primary} strokeWidth={14} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={900} fontSize={size} fill={colors.primary}>
        {text}
      </text>
    </g>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** BoxOnRocket: a factory-sized data hall strapped on a rocket; it strains, shakes, tilts; NOT REALISTIC stamp. */
export const BoxOnRocket: React.FC<Base & {title?: string; label?: string}> = ({title = 'A box into space?', label = 'NOT REALISTIC', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const strain = r(0.1, 0.75);
  const lift = Math.sin(r(0.15, 0.6) * Math.PI) * 40;
  const tilt = r(0.55, 0.9, Easing.in(Easing.quad)) * 14;
  const shake = Math.sin(frame * 2.1) * 5 * strain;
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        <GroundBand y={960} />
        <g transform={`translate(${shake} ${-lift}) rotate(${tilt} 500 960)`}>
          <RocketShape x={500} y={770} scale={0.95} flame={0.4 + 0.6 * strain} payload={false} />
          <DataHall x={500} y={590} w={820} h={330} />
          {/* straps */}
          <g stroke={colors.line} strokeWidth={8}>
            <line x1={330} y1={590} x2={450} y2={640} />
            <line x1={670} y1={590} x2={550} y2={640} />
          </g>
          {/* sweat drops */}
          {[0, 1, 2].map((i) => {
            const t = ((frame / 20 + i / 3) % 1 + 1) % 1;
            return <path key={i} d={`M${560 + i * 30} ${700 + t * 80} q-10 16 0 22 q10 -6 0 -22 Z`} fill={colors.paper} stroke={colors.line} strokeWidth={4} opacity={strain * (1 - t)} />;
          })}
        </g>
        <Stamp x={500} y={420} k={r(0.62, 0.74, Easing.out(Easing.cubic))} text={label} />
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={120} k={r(0, 0.14, BACK)} color="white" size={64}>{title}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** BoxBurstSwarm: a data hall over the Earth cracks into many small satellites that spread into a swarm and link by laser. */
export const BoxBurstSwarm: React.FC<Base & {label?: string; n?: number; instant?: boolean}> = ({label = 'lots of small boxes', n = 20, instant = false, durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const split = instant ? 1 : r(0.22, 0.6, Easing.inOut(Easing.cubic));
  const links = instant ? 1 : r(0.58, 0.85);
  const pts = swarmPoints(n, 500, 450, 400, 330, 'bx');
  const cols = 7;
  const start = (i: number) => ({x: 500 - 300 + (i % cols) * 100, y: 330 + Math.floor(i / cols) * 70});
  const nearest = pts.map((p, i) => {
    let best = -1;
    let d = 1e9;
    pts.forEach((q, j) => {
      if (j <= i) return;
      const dd = Math.hypot(p.x - q.x, p.y - q.y);
      if (dd < d) {
        d = dd;
        best = j;
      }
    });
    return best;
  });
  return (
    <SpaceBg>
      <Art vw={VW} vh={VH}>
        <EarthLimb y={900} />
        {split < 0.02 ? <DataHall x={500} y={600} w={700} h={300} /> : null}
        {split >= 0.02 && split < 0.25 ? <Burst cx={500} cy={460} r={120 + split * 900} spikes={16} fill={SUN} rot={frame / 20} /> : null}
        {split >= 0.02
          ? pts.map((p, i) => {
              const s0 = start(i);
              const x = s0.x + (p.x - s0.x) * split;
              const y = s0.y + (p.y - s0.y) * split + Math.sin(frame / 14 + i) * 6 * split;
              return <Sat key={i} x={x} y={y} scale={0.44} open={split} seed={i} />;
            })
          : null}
        {pts.map((p, i) =>
          nearest[i] >= 0 ? (
            <Laser key={`l${i}`} x1={p.x} y1={p.y + Math.sin(frame / 14 + i) * 6} x2={pts[nearest[i]].x} y2={pts[nearest[i]].y + Math.sin(frame / 14 + nearest[i]) * 6} k={interpolate(links, [i / n / 2, i / n / 2 + 0.5], [0, 1], clamp)} />
          ) : null,
        )}
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={1010} k={instant ? 1 : r(0.66, 0.8, BACK)} color="primary" size={60}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** DroneShow: a night skyline; lit drones rise and assemble into the outline of a satellite. */
export const DroneShow: React.FC<Base & {label?: string}> = ({label = 'like a drone light show', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const form = r(0.08, 0.62, Easing.inOut(Easing.cubic));
  // target outline: body + two wings, sampled along their edges
  const rects: [number, number, number, number][] = [
    [400, 330, 200, 180],
    [120, 370, 250, 100],
    [630, 370, 250, 100],
  ];
  const targets: {x: number; y: number}[] = [];
  rects.forEach(([x, y, w, h], ri) => {
    const per = 2 * (w + h);
    const n = ri === 0 ? 30 : 26;
    for (let i = 0; i < n; i++) {
      let d = (i / n) * per;
      if (d < w) targets.push({x: x + d, y});
      else if ((d -= w) < h) targets.push({x: x + w, y: y + d});
      else if ((d -= h) < w) targets.push({x: x + w - d, y: y + h});
      else targets.push({x, y: y + h - (d - w)});
    }
  });
  targets.push({x: 500, y: 420}, {x: 470, y: 420}, {x: 530, y: 420}); // core
  return (
    <SpaceBg stars={40} speed={0.3} bg="#0B0B10">
      <Art vw={VW} vh={VH}>
        {/* skyline */}
        <g stroke={colors.line} strokeWidth={6}>
          {Array.from({length: 11}, (_, i) => {
            const h = 120 + random(`sk${i}`) * 220;
            const x = -60 + i * 105;
            return (
              <g key={i}>
                <rect x={x} y={1040 - h} width={92} height={h + 100} fill="#1E1E22" />
                {Array.from({length: Math.floor(h / 60)}, (_, j) => (
                  <rect key={j} x={x + 18 + (j % 2) * 34} y={1040 - h + 22 + j * 52} width={20} height={24} fill={random(`w${i}${j}`) > 0.4 ? SUN : '#333'} strokeWidth={0} opacity={0.8} />
                ))}
              </g>
            );
          })}
        </g>
        {targets.map((t, i) => {
          const sx = 60 + random(`dx${i}`) * 880;
          const sy = 1000 + random(`dy${i}`) * 60;
          const delay = random(`dd${i}`) * 0.3;
          const k = interpolate(form, [delay, delay + 0.7], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
          const x = sx + (t.x - sx) * k;
          const y = sy + (t.y - sy) * k + Math.sin(frame / 9 + i) * 3;
          const lit = i % 9 === 0 ? colors.primary : i % 4 === 0 ? SUN : colors.white;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={14} fill={lit} opacity={0.25} />
              <circle cx={x} cy={y} r={6.5} fill={lit} />
            </g>
          );
        })}
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={130} k={r(0.55, 0.7, BACK)} color="white" size={60}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** SatCount: the Earth with satellites on orbit rings; dots multiply while a counter runs from `from` to `to`. */
export const SatCount: React.FC<Base & {from?: number; to?: number; label?: string; note?: string}> = ({from = 10000, to = 100000, label = 'satellites in orbit', note = 'millions?', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const p = r(0.15, 0.75, Easing.inOut(Easing.quad));
  const value = Math.round((from + (to - from) * p) / 1000) * 1000;
  const shown = Math.round(36 + 264 * p);
  const rings = [
    {rx: 260, ry: 90, rot: -18},
    {rx: 320, ry: 130, rot: 24},
    {rx: 380, ry: 110, rot: -4},
    {rx: 430, ry: 170, rot: 40},
  ];
  return (
    <SpaceBg>
      <Art vw={VW} vh={VH}>
        <g transform="translate(500 590)">
          {rings.map((g, i) => (
            <ellipse key={`r${i}`} rx={g.rx} ry={g.ry} transform={`rotate(${g.rot})`} fill="none" stroke="#3a3a3a" strokeWidth={4} />
          ))}
          <g transform="translate(-500 -590)">
            <Earth cx={500} cy={590} r={170} />
          </g>
          {Array.from({length: 300}, (_, i) => {
            if (i >= shown) return null;
            const g = rings[i % 4];
            const a = random(`sa${i}`) * Math.PI * 2 + frame * (0.012 + (i % 4) * 0.004);
            const ex = Math.cos(a) * g.rx;
            const ey = Math.sin(a) * g.ry;
            const rad = (g.rot * Math.PI) / 180;
            const x = ex * Math.cos(rad) - ey * Math.sin(rad);
            const y = ex * Math.sin(rad) + ey * Math.cos(rad);
            const behind = Math.sin(a) < 0 && Math.hypot(x, y) < 175;
            if (behind) return null;
            return <circle key={i} cx={x} cy={y} r={i % 23 === 0 ? 7 : 4.5} fill={i % 23 === 0 ? colors.primary : colors.paper} />;
          })}
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={150} k={r(0, 0.15, BACK)} color="primary" size={130} sub={label}>{fmt(value, 0, LOCALE)}</Tag>
      <Tag vw={VW} vh={VH} x={760} y={1010} k={r(0.8, 0.92, BACK)} color="white" size={50} tilt={4}>{note}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** ProvenTech: a satellite takes hits of radiation behind its shield and keeps running; checklist ticks. */
export const ProvenTech: React.FC<Base & {items?: string[]; label?: string}> = ({items = ['radiation', 'years in orbit', 'hundreds of missions'], label = 'it already works', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  return (
    <SpaceBg>
      <Art vw={VW} vh={VH}>
        {/* shield arc */}
        <path d="M680 160 Q830 340 680 520" fill="none" stroke={SUN} strokeWidth={10} opacity={0.4 + 0.3 * Math.sin(frame / 3)} />
        {Array.from({length: 9}, (_, i) => {
          const t = ((frame / 26 + i / 9) % 1 + 1) % 1;
          const y0 = 140 + random(`py${i}`) * 400;
          const x = 1060 - t * 340;
          const hit = x < 760;
          return hit ? (
            <circle key={i} cx={760} cy={y0} r={10 + 10 * (1 - t)} fill={FIRE} opacity={0.6} />
          ) : (
            <line key={i} x1={x} y1={y0 - 30} x2={x + 60} y2={y0 - 60} stroke={colors.primary} strokeWidth={6} strokeLinecap="round" />
          );
        })}
        <Sat x={420} y={340} scale={1.55} seed={3} />
        {items.map((it, i) => {
          const k = r(0.25 + i * 0.16, 0.37 + i * 0.16, BACK);
          return (
            <g key={i} opacity={Math.min(1, k * 2)} transform={`translate(150 ${640 + i * 120})`}>
              <rect x={-34} y={-34} width={68} height={68} rx={8} fill={colors.paper} stroke={colors.line} strokeWidth={6} />
              <path d="M-18 0 L-4 16 L22 -18" fill="none" stroke={colors.primary} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - k)} />
            </g>
          );
        })}
      </Art>
      {items.map((it, i) => (
        <Tag key={i} vw={VW} vh={VH} x={460} y={640 + i * 120} k={r(0.25 + i * 0.16, 0.37 + i * 0.16, BACK)} color="white" size={54}>{it}</Tag>
      ))}
      <Tag vw={VW} vh={VH} x={500} y={1020} k={r(0.78, 0.9, BACK)} color="primary" size={64}>{label}</Tag>
    </SpaceBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** CoolingTower path (hyperboloid), base at y, height h, centred at x. */
const towerPath = (x: number, y: number, w: number, h: number) =>
  `M${x - w / 2} ${y} Q${x - w * 0.28} ${y - h * 0.55} ${x - w * 0.34} ${y - h} L${x + w * 0.34} ${y - h} Q${x + w * 0.28} ${y - h * 0.55} ${x + w / 2} ${y} Z`;

/** PlantTimer: a nuclear plant is built block by block while a year counter runs to 10+; a data hall waits with a loose plug. */
export const PlantTimer: React.FC<Base & {years?: number; label?: string; wait?: string}> = ({years = 10, label = 'build a power plant', wait = 'waiting…', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const build = r(0.08, 0.82, Easing.inOut(Easing.quad));
  const yrs = Math.floor(build * years);
  const done = build >= 0.999;
  const id = React.useId().replace(/:/g, '');
  const cut = 940 - build * 520;
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        <GroundBand y={940} />
        <clipPath id={`b${id}`}>
          <rect x={380} y={cut} width={700} height={1000} />
        </clipPath>
        {/* scaffolding ghost */}
        <g stroke="#BDB6A8" strokeWidth={5} fill="none" strokeDasharray="12 10">
          <path d={towerPath(560, 940, 220, 420)} />
          <path d={towerPath(800, 940, 240, 460)} />
        </g>
        <g clipPath={`url(#b${id})`} stroke={colors.line} strokeWidth={8} strokeLinejoin="round">
          <path d={towerPath(560, 940, 220, 420)} fill={colors.paper} />
          <path d={towerPath(800, 940, 240, 460)} fill={colors.paper} />
          <rect x={540} y={880} width={280} height={60} fill={STEEL} />
          <path d="M630 880 L630 820 Q680 760 730 820 L730 880 Z" fill={colors.primary} />
        </g>
        {/* crane */}
        {!done ? (
          <g stroke={colors.line} strokeWidth={7} fill="none" opacity={1 - r(0.82, 0.9)}>
            <line x1={960} y1={940} x2={960} y2={cut - 120} />
            <line x1={960} y1={cut - 120} x2={620} y2={cut - 120} />
            <line x1={650 + 60 * Math.sin(frame / 15)} y1={cut - 120} x2={650 + 60 * Math.sin(frame / 15)} y2={cut - 40} strokeWidth={4} />
            <rect x={620 + 60 * Math.sin(frame / 15)} y={cut - 40} width={60} height={30} fill={colors.primary} />
          </g>
        ) : null}
        {done
          ? [560, 800].map((x, i) =>
              [0, 1, 2].map((j) => {
                const t = ((frame / 40 + j / 3) % 1 + 1) % 1;
                return <circle key={`${i}${j}`} cx={x + 20 * Math.sin(t * 4 + i)} cy={520 - (i ? 40 : 0) - t * 200} r={40 + 40 * t} fill={colors.white} stroke={colors.line} strokeWidth={4} opacity={0.9 * (1 - t)} />;
              }),
            )
          : null}
        {/* waiting data hall with loose plug */}
        <DataHall x={190} y={940} w={300} h={200} />
        <g stroke={colors.line} strokeWidth={8} fill="none" strokeLinecap="round">
          <path d={`M340 900 Q380 ${860 + 10 * Math.sin(frame / 8)} 400 900`} />
        </g>
        <rect x={392} y={888} width={34} height={26} fill={colors.dark} stroke={colors.line} strokeWidth={5} />
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={150} k={r(0, 0.12, BACK)} color="primary" size={124} sub={label}>{`${yrs}${yrs >= years ? '+' : ''} rokov`}</Tag>
      <Tag vw={VW} vh={VH} x={190} y={590} k={r(0.3, 0.42, BACK)} color="white" size={46} tilt={-4}>{wait}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** PanelFactory: a conveyor slowly turns out solar panels; the bar "for one data centre" barely moves. */
export const PanelFactory: React.FC<Base & {label?: string; note?: string}> = ({label = 'panels for 1 data centre', note = 'years of production', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const fill = 0.04 + 0.12 * r(0.1, 0.9);
  const speed = 2.2;
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        {/* machine */}
        <g stroke={colors.line} strokeWidth={8} strokeLinejoin="round">
          <rect x={40} y={430} width={240} height={300} fill={colors.primary} />
          <rect x={80} y={470} width={160} height={90} fill={colors.dark} />
          <circle cx={120} cy={640} r={34} fill={STEEL} />
          <g transform={`rotate(${frame * 6} 120 640)`}>
            <line x1={92} y1={640} x2={148} y2={640} strokeWidth={6} />
          </g>
          <rect x={250} y={670} width={60} height={60} fill={colors.dark} />
          {[0, 1].map((i) => {
            const t = ((frame / 30 + i * 0.5) % 1 + 1) % 1;
            return <circle key={i} cx={140 + i * 50} cy={420 - t * 120} r={22 + 22 * t} fill={colors.white} opacity={0.8 * (1 - t)} strokeWidth={4} />;
          })}
          {/* belt */}
          <rect x={300} y={730} width={680} height={36} rx={18} fill={STEEL} />
          {Array.from({length: 9}, (_, i) => (
            <circle key={i} cx={330 + i * 78} cy={748} r={12} fill={colors.dark} strokeWidth={4} />
          ))}
          {Array.from({length: 4}, (_, i) => {
            const x = 300 + (((frame * speed + i * 170) % 680) + 680) % 680;
            return (
              <g key={i} transform={`translate(${x} 690) skewX(-18)`}>
                <rect x={0} y={0} width={120} height={40} fill={PANEL} strokeWidth={6} />
                <line x1={40} y1={0} x2={40} y2={40} stroke="#6B6B6B" strokeWidth={3} />
                <line x1={80} y1={0} x2={80} y2={40} stroke="#6B6B6B" strokeWidth={3} />
              </g>
            );
          })}
        </g>
        {/* progress */}
        <rect x={120} y={880} width={760} height={70} rx={10} fill={colors.paper} stroke={colors.line} strokeWidth={8} />
        <rect x={128} y={888} width={744 * fill} height={54} rx={6} fill={colors.primary} />
        <text x={500} y={930} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={900} fontSize={40} fill={colors.line}>{`${Math.round(fill * 100)} %`}</text>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={820} k={r(0.05, 0.18, BACK)} color="white" size={44}>{label}</Tag>
      <Tag vw={VW} vh={VH} x={500} y={200} k={r(0.5, 0.64, BACK)} color="primary" size={96}>{note}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** FarPlant: the plant sits far from the data hall; a long line of pylons runs between them with a gap. */
export const FarPlant: React.FC<Base & {label?: string}> = ({label = 'the power plant is not next door', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const pan = r(0.05, 0.7, Easing.inOut(Easing.cubic));
  const shift = -900 * pan;
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        <GroundBand y={860} />
        <g transform={`translate(${shift} 0)`}>
          <DataHall x={260} y={860} w={360} h={220} />
          {Array.from({length: 7}, (_, i) => {
            const x = 560 + i * 200;
            return (
              <g key={i} stroke={colors.line} strokeWidth={6} fill="none">
                <path d={`M${x - 40} 860 L${x} 600 L${x + 40} 860 M${x - 56} 640 L${x + 56} 640 M${x - 30} 720 L${x + 30} 720`} />
                {i < 6 ? <path d={`M${x + 56} 640 Q${x + 156} ${690} ${x + 256} 640`} strokeWidth={4} strokeDasharray={i === 3 ? '10 14' : undefined} /> : null}
              </g>
            );
          })}
          <g stroke={colors.line} strokeWidth={8}>
            <path d={towerPath(1820, 860, 200, 380)} fill={colors.paper} />
            <path d={towerPath(2040, 860, 220, 420)} fill={colors.paper} />
          </g>
          {[0, 1, 2].map((j) => {
            const t = ((frame / 40 + j / 3) % 1 + 1) % 1;
            return <circle key={j} cx={1820 + 20 * Math.sin(t * 4)} cy={480 - t * 160} r={36 + 36 * t} fill={colors.white} stroke={colors.line} strokeWidth={4} opacity={0.9 * (1 - t)} />;
          })}
        </g>
        {/* distance arrow */}
        <g opacity={r(0.6, 0.75)} stroke={colors.line} strokeWidth={8} strokeLinecap="round" fill="none">
          <line x1={120} y1={960} x2={880} y2={960} />
          <path d="M150 930 L120 960 L150 990 M850 930 L880 960 L850 990" />
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={170} k={r(0.62, 0.76, BACK)} color="primary" size={58}>{label}</Tag>
    </Paper>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** SolarOrbit: top, a satellite in constant sunlight with a full power bar; bottom, a ground panel under clouds and night; 5–8×. */
export const SolarOrbit: React.FC<Base & {mult?: string; label?: string}> = ({mult = '5–8×', label = 'more power in space', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const fillTop = r(0.08, 0.45);
  const night = 0.5 + 0.5 * Math.sin(frame / 12);
  const cloud = ((frame * 3) % 1300) - 200;
  const groundLevel = 0.18 * (1 - night * 0.8) * (cloud > 120 && cloud < 520 ? 0.4 : 1) * r(0.08, 0.3);
  return (
    <div style={{position: 'absolute', inset: 0, background: colors.dark, overflow: 'hidden'}}>
      <Art vw={VW} vh={VH}>
        {/* space half */}
        <rect x={-300} y={-400} width={1600} height={930} fill={INK} />
        {Array.from({length: 30}, (_, i) => (
          <circle key={i} cx={random(`ss${i}`) * 1000} cy={-100 + random(`st${i}`) * 600} r={2 + random(`sr${i}`) * 2} fill={colors.paper} opacity={0.7} />
        ))}
        <circle cx={130} cy={110} r={70} fill={SUN} stroke={colors.line} strokeWidth={8} />
        {Array.from({length: 6}, (_, i) => (
          <line key={i} x1={210 + i * 14} y1={150 + i * 30} x2={330 + i * 14} y2={210 + i * 30} stroke={SUN} strokeWidth={6} strokeDasharray="20 14" strokeDashoffset={-frame * 3} />
        ))}
        <Sat x={500} y={300} scale={1.25} seed={1} />
        <rect x={820} y={110} width={70} height={360} rx={8} fill={colors.dark} stroke={colors.paper} strokeWidth={5} />
        <rect x={828} y={462 - 344 * fillTop} width={54} height={344 * fillTop} rx={4} fill={SUN} />
        {/* ground half */}
        <rect x={-300} y={530} width={1600} height={1000} fill="#D9D3C6" />
        <rect x={-300} y={530} width={1600} height={1000} fill={INK} opacity={night * 0.55} />
        <circle cx={160} cy={640} r={50} fill={SUN} stroke={colors.line} strokeWidth={7} opacity={1 - night * 0.8} />
        <g transform={`translate(${cloud} 640)`} stroke={colors.line} strokeWidth={7}>
          <path d="M0 40 Q-10 -10 50 0 Q70 -50 130 -10 Q190 -20 190 40 Z" fill={colors.white} />
        </g>
        <rect x={-300} y={930} width={1600} height={400} fill={colors.dark} stroke={colors.line} strokeWidth={8} />
        <g transform="translate(400 860) skewX(-20)" stroke={colors.line} strokeWidth={7}>
          <rect x={0} y={0} width={260} height={60} fill={PANEL} />
          <line x1={86} y1={0} x2={86} y2={60} stroke="#6B6B6B" strokeWidth={3} />
          <line x1={172} y1={0} x2={172} y2={60} stroke="#6B6B6B" strokeWidth={3} />
        </g>
        <line x1={510} y1={920} x2={510} y2={930} stroke={colors.line} strokeWidth={10} />
        <rect x={820} y={600} width={70} height={300} rx={8} fill={colors.dark} stroke={colors.paper} strokeWidth={5} />
        <rect x={828} y={892 - 284 * groundLevel} width={54} height={284 * groundLevel} rx={4} fill={SUN} />
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={1030} k={r(0.5, 0.64, BACK)} color="primary" size={110} sub={label}>{mult}</Tag>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/** NoNeighbours: a data hall in a field draws protest signs and a water question; then the same compute in orbit: nobody around. */
export const NoNeighbours: React.FC<Base & {signs?: string[]; label?: string}> = ({signs = ['NO!', 'Nechceme!', 'Voda?'], label = 'no neighbours, no water', durationInFrames: dur}) => {
  const frame = useCurrentFrame();
  const r = useRamp(dur);
  const swap = r(0.5, 0.62, Easing.inOut(Easing.cubic));
  const houses: [number, number][] = [[90, 900], [220, 930], [790, 920], [920, 895]];
  return (
    <Paper>
      <Art vw={VW} vh={VH}>
        <g opacity={1 - swap}>
          <rect x={-200} y={960} width={1400} height={400} fill="#9AA58F" stroke={colors.line} strokeWidth={8} />
          <DataHall x={500} y={960} w={420} h={240} />
          {houses.map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`} stroke={colors.line} strokeWidth={6} strokeLinejoin="round">
              <rect x={-40} y={0} width={80} height={60} fill={colors.paper} />
              <path d="M-50 0 L0 -46 L50 0 Z" fill={colors.dark} />
            </g>
          ))}
          {signs.map((s, i) => {
            const k = r(0.06 + i * 0.12, 0.18 + i * 0.12, BACK);
            const x = [170, 830, 500][i % 3];
            const y = [700, 690, 520][i % 3];
            return k > 0.01 ? (
              <g key={i} transform={`translate(${x} ${y + 6 * Math.sin(frame / 5 + i)}) rotate(${(i % 2 ? 6 : -6) + 3 * Math.sin(frame / 7 + i)}) scale(${k})`} stroke={colors.line} strokeWidth={6}>
                <line x1={0} y1={40} x2={0} y2={200} strokeWidth={10} />
                <rect x={-120} y={-50} width={240} height={100} fill={i === 2 ? colors.white : colors.primary} />
                <text x={0} y={18} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={900} fontSize={52} fill={colors.line} strokeWidth={0}>{s}</text>
              </g>
            ) : null;
          })}
        </g>
        <g opacity={swap}>
          <rect x={-300} y={-400} width={1600} height={2000} fill={INK} />
          {Array.from({length: 40}, (_, i) => (
            <circle key={i} cx={random(`n${i}`) * 1000} cy={random(`m${i}`) * 1100} r={2 + random(`o${i}`) * 2} fill={colors.paper} opacity={0.7} />
          ))}
          <EarthLimb y={940} />
          <Sat x={500} y={430 + 10 * Math.sin(frame / 12)} scale={1.5} seed={5} />
          {/* crossed house + crossed drop */}
          <g transform="translate(200 720)" stroke={colors.line} strokeWidth={6} opacity={r(0.66, 0.76)}>
            <rect x={-40} y={0} width={80} height={60} fill={colors.paper} />
            <path d="M-50 0 L0 -46 L50 0 Z" fill={STEEL} />
            <line x1={-70} y1={-70} x2={70} y2={80} stroke={colors.primary} strokeWidth={14} strokeLinecap="round" />
          </g>
          <g transform="translate(800 710)" stroke={colors.line} strokeWidth={6} opacity={r(0.72, 0.82)}>
            <path d="M0 -60 Q50 10 0 50 Q-50 10 0 -60 Z" fill={colors.white} />
            <line x1={-70} y1={-70} x2={70} y2={80} stroke={colors.primary} strokeWidth={14} strokeLinecap="round" />
          </g>
        </g>
      </Art>
      <Tag vw={VW} vh={VH} x={500} y={160} k={r(0.7, 0.84, BACK)} color="primary" size={58}>{label}</Tag>
    </Paper>
  );
};

export const SWARM_SCENES = {BoxOnRocket, BoxBurstSwarm, DroneShow, SatCount, ProvenTech, PlantTimer, PanelFactory, FarPlant, SolarOrbit, NoNeighbours};
export {OUT, FIRE};

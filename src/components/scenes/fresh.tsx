/**
 * Fresh scenes: one visual idea each, drawn in code, none of them on the blue circuit field.
 *  NeedleGrid   a grid of dots (calls), one lights up red             → "1 z 100 000"
 *  Myth         a claim gets struck through and stamped               → debunking
 *  MemoryWall   bullet holes stay on the wall after looking away      → "world memory"
 *  GameTitle    a game-box title card that sinks a car in a lake      → game parody
 *  TvApps       a TV set; app tiles land with their launch dates      → platform roll-out
 *  StretchBar   a player bar that stretches from 1 to 90 minutes      → length limit
 *  Tombstone    a dead product, and the second attempt rises behind   → "second try"
 *  AlarmClock   a ringing smart clock with a price sticker slapped on → price shock
 *  SleepPhases  a sleep chart; the alarm lands in the light phase     → sleep tracking
 */
import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {colors, edge, fonts, glue, hardShadow, hatchDiagonal} from '../../brand';
import {clamp, useSpringIn} from '../../lib/anim';
import {useSafe} from '../../lib/safe';
import {BrandBox} from '../BrandBox';
import {Base, SceneBg, Tone, TONE} from './common';

const EXTREME = Easing.bezier(0.85, 0, 0.15, 1);
const MONO = "'JetBrains Mono','DejaVu Sans Mono',ui-monospace,Menlo,monospace";

const T: React.FC<{size: number; weight?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties}> = ({size, weight = 800, color, children, style}) => (
  <span style={{fontFamily: fonts.display, fontSize: size, fontWeight: weight, color, lineHeight: 1.08, letterSpacing: '-0.01em', ...style}}>{children}</span>
);

const useStep = () => {
  const frame = useCurrentFrame();
  return (a: number, len = 8) => interpolate(frame, [a, a + len], [0, 1], {...clamp, easing: EXTREME});
};

/** An absolutely positioned box covering the safe area; children position inside it. */
const Stage: React.FC<{children: React.ReactNode}> = ({children}) => {
  const safe = useSafe();
  return <div style={{position: 'absolute', left: safe.x, top: safe.y, width: safe.w, height: safe.h}}>{children}</div>;
};

const Chip: React.FC<{text: string; color?: 'primary' | 'white' | 'dark' | 'paper'; size: number; p: number; style?: React.CSSProperties; tilt?: number}> = ({text, color = 'primary', size, p, style, tilt = 0}) => {
  const safe = useSafe();
  return (
    <div style={{transform: `scale(${0.6 + 0.4 * p}) rotate(${tilt + (1 - p) * 6}deg)`, opacity: Math.min(1, p * 2), ...style}}>
      <BrandBox color={color} depth={9 * safe.u} extrude={p} padding="0.12em 0.4em">
        <span style={{fontFamily: fonts.display, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap'}}>{glue(text)}</span>
      </BrandBox>
    </div>
  );
};

/* ------------------------------------------------------------------------------------------------ */

export const NeedleGrid: React.FC<Base & {title?: string; hit?: string; caption?: string; tone?: Tone}> = ({title = '1 in 100,000', hit = 'a few servers', caption = 'each call = one dot', tone = 'dark', durationInFrames: D}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const step = useStep();
  const t = TONE[tone];
  const cols = safe.isShort ? 13 : 28;
  const rows = safe.isShort ? 17 : 9;
  const N = cols * rows;
  const hitIdx = Math.floor(N * 0.64) + 3;
  const top = (safe.isShort ? 190 : 120) * safe.u;
  const gridH = safe.h - top - (safe.isShort ? 90 : 60) * safe.u;
  const cell = Math.min(safe.w / cols, gridH / rows);
  const gw = cell * cols;
  const gh = cell * rows;
  const ox = (safe.w - gw) / 2;
  const fill = step(2, Math.round(D * 0.42));
  const hot = step(Math.round(D * 0.52), 9);
  const hc = hitIdx % cols;
  const hr = Math.floor(hitIdx / cols);
  const hx = ox + (hc + 0.5) * cell;
  const hy = top + (hr + 0.5) * cell;
  const labelX = Math.min(Math.max(hx, safe.w * 0.3), safe.w * 0.7);
  const pulse = 1 + 0.12 * Math.sin(frame * 0.5);
  const titleP = step(Math.round(D * 0.08), 8);
  const hitP = step(Math.round(D * 0.62), 8);
  return (
    <SceneBg tone={tone}>
      <Stage>
        <Chip text={title} color="white" size={104 * safe.u} p={titleP} style={{position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', justifyContent: 'center'}} />
        {Array.from({length: N}, (_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const d = (c + r) / (cols + rows);
          const p = interpolate(fill * 1.35 - d, [0, 0.25], [0, 1], clamp);
          const isHit = i === hitIdx;
          if (isHit) return null;
          return <div key={i} style={{position: 'absolute', left: ox + (c + 0.5) * cell, top: top + (r + 0.5) * cell, width: cell * 0.46 * p, height: cell * 0.46 * p, marginLeft: -cell * 0.23 * p, marginTop: -cell * 0.23 * p, borderRadius: '50%', background: t.fg, opacity: 0.85 - 0.6 * hot}} />;
        })}
        <div style={{position: 'absolute', left: hx, top: hy, width: cell * 0.46 * (1 + hot * 1.2) * pulse, height: cell * 0.46 * (1 + hot * 1.2) * pulse, marginLeft: (-cell * 0.23 * (1 + hot * 1.2) * pulse), marginTop: (-cell * 0.23 * (1 + hot * 1.2) * pulse), borderRadius: '50%', background: colors.primary, border: `${4 * safe.u}px solid ${t.fg}`, opacity: fill > 0.5 ? 1 : 0}} />
        {hot > 0 ? <div style={{position: 'absolute', left: hx, top: hy, width: cell * 2.6 * hot, height: cell * 2.6 * hot, marginLeft: -cell * 1.3 * hot, marginTop: -cell * 1.3 * hot, borderRadius: '50%', border: `${5 * safe.u}px solid ${colors.primary}`, opacity: 1 - hot * 0.35}} /> : null}
        <Chip text={hit} color="primary" size={64 * safe.u} p={hitP} style={{position: 'absolute', left: labelX, top: Math.max(top + cell, hy - cell * 3.4), transform: `translateX(-50%) scale(${0.6 + 0.4 * hitP})`}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: top + gh + 24 * safe.u, textAlign: 'center', opacity: fill}}>
          <T size={40 * safe.u} weight={700} color={t.fg}>{caption}</T>
        </div>
      </Stage>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

export const Myth: React.FC<Base & {claim?: string; verdict?: string; note?: string; tone?: Tone; strikeAt?: number; stampAt?: number; noteAt?: number}> = ({claim = 'Chinese models phone home', verdict = 'Myth', note = 'a badly trained model', tone = 'paper', strikeAt = 0.32, stampAt: stampFrac = 0.5, noteAt = 0.7, durationInFrames: D}) => {
  const safe = useSafe();
  const step = useStep();
  const enter = useSpringIn(2, {damping: 13});
  const strike = step(Math.round(D * strikeAt), Math.round(D * 0.14));
  const stampAt = Math.round(D * stampFrac);
  const stamp = useSpringIn(stampAt, {damping: 9, stiffness: 260});
  const noteP = step(Math.round(D * noteAt), 8);
  const t = TONE[tone];
  return (
    <SceneBg tone={tone}>
      <Stage>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56 * safe.u}}>
          <div style={{position: 'relative', transform: `scale(${0.8 + 0.2 * enter}) rotate(${(1 - enter) * -6}deg)`, opacity: Math.min(1, enter * 2), maxWidth: safe.w}}>
            <BrandBox color="white" depth={14 * safe.u} extrude={enter} padding="0.35em 0.5em" style={{textAlign: 'center'}}>
              <T size={86 * safe.u} weight={900} color={colors.line}>{glue(claim)}</T>
              <div style={{position: 'absolute', left: '4%', top: '50%', height: 16 * safe.u, width: `${strike * 92}%`, background: colors.primary, transform: 'rotate(-2deg)', border: edge(3 * safe.u)}} />
            </BrandBox>
            {stamp > 0.02 ? (
              <div style={{position: 'absolute', right: -20 * safe.u, bottom: -185 * safe.u, transform: `rotate(${-12 + (1 - stamp) * 18}deg) scale(${2.3 - 1.3 * stamp})`, opacity: Math.min(1, stamp * 3), border: `${12 * safe.u}px solid ${colors.primary}`, background: t.bg, padding: `${4 * safe.u}px ${28 * safe.u}px`}}>
                <T size={118 * safe.u} weight={900} color={colors.primary} style={{textTransform: 'uppercase', letterSpacing: '0.02em'}}>{verdict}</T>
              </div>
            ) : null}
          </div>
          <Chip text={note} color="dark" size={56 * safe.u} p={noteP} style={{marginTop: 190 * safe.u}} />
        </div>
      </Stage>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

const HOLES: [number, number][] = [
  [0.22, 0.3],
  [0.48, 0.55],
  [0.7, 0.28],
  [0.33, 0.72],
  [0.78, 0.66],
];

export const MemoryWall: React.FC<Base & {title?: string; after?: string; seconds?: number; tone?: Tone}> = ({title = "the world's memory", after = 'the gaps remain', seconds = 120, tone = 'paper', durationInFrames: D}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const step = useStep();
  const t = TONE[tone];
  const wallW = safe.w * 0.92;
  const wallH = Math.min(safe.h * 0.46, wallW * 0.78);
  const ring = Math.min(safe.w * 0.34, safe.h * 0.22);
  const a = Math.round(D * 0.42);
  const pos = (f: number) => interpolate(f, [a, a + 9, a + 10, a + 20], [0, -1.25, 1.25, 0], {...clamp, easing: EXTREME});
  const x = pos(frame) * wallW;
  const blur = Math.min(26, Math.abs(pos(frame) - pos(frame - 1)) * wallW * 0.05);
  const left = Math.max(0, 1 - step(Math.round(D * 0.12), Math.round(D * 0.76)));
  const secLeft = Math.round(seconds * (1 - step(Math.round(D * 0.1), Math.round(D * 0.8)) * 0.72));
  const mm = Math.floor(secLeft / 60);
  const ss = String(secLeft % 60).padStart(2, '0');
  const r = ring / 2 - 10 * safe.u;
  const circ = 2 * Math.PI * r;
  const afterP = step(Math.round(D * 0.72), 8);
  return (
    <SceneBg tone={tone}>
      <Stage>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 * safe.u}}>
          <div style={{position: 'relative', width: ring, height: ring}}>
            <svg width={ring} height={ring} style={{position: 'absolute', inset: 0}}>
              <circle cx={ring / 2} cy={ring / 2} r={r} fill={colors.white} stroke={colors.line} strokeWidth={8 * safe.u} />
              <circle cx={ring / 2} cy={ring / 2} r={r} fill="none" stroke={colors.primary} strokeWidth={16 * safe.u} strokeDasharray={circ} strokeDashoffset={circ * (1 - left)} transform={`rotate(-90 ${ring / 2} ${ring / 2})`} />
            </svg>
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <T size={ring * 0.3} weight={900} color={colors.line} style={{fontFamily: MONO}}>{mm}:{ss}</T>
            </div>
          </div>
          <T size={44 * safe.u} weight={800} color={t.fg}>{title}</T>
        </div>
        <div style={{position: 'absolute', left: (safe.w - wallW) / 2, top: ring + 110 * safe.u, width: wallW, height: wallH, overflow: 'hidden', border: edge(8 * safe.u), boxShadow: hardShadow(14 * safe.u), background: colors.white}}>
          <div style={{position: 'absolute', inset: 0, transform: `translateX(${x}px)`, filter: `blur(${blur}px)`}}>
            <div style={{position: 'absolute', inset: 0, backgroundImage: hatchDiagonal(2, 26, 'rgba(0,0,0,0.16)')}} />
            {HOLES.map(([hx, hy], i) => {
              const at = Math.round(D * (0.1 + i * 0.055));
              const p = interpolate(frame, [at, at + 5], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
              const s = wallH * 0.17;
              return (
                <div key={i} style={{position: 'absolute', left: `${hx * 100}%`, top: `${hy * 100}%`, width: s, height: s, marginLeft: -s / 2, marginTop: -s / 2, transform: `scale(${p * (2 - p)})`, opacity: p > 0 ? 1 : 0}}>
                  <svg width={s} height={s} viewBox="-50 -50 100 100">
                    {[0, 1, 2, 3, 4].map((k) => <line key={k} x1="0" y1="0" x2={Math.cos(k * 1.3 + i) * 48} y2={Math.sin(k * 1.3 + i) * 48} stroke={colors.line} strokeWidth="5" />)}
                    <circle r="22" fill={colors.line} />
                    <circle r="8" fill={colors.paper} />
                  </svg>
                </div>
              );
            })}
          </div>
          {frame >= a && frame <= a + 22 ? <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><T size={44 * safe.u} weight={900} color={colors.primary} style={{opacity: 0.9, textTransform: 'uppercase'}}>↻ it turns</T></div> : null}
        </div>
        <Chip text={after} color="primary" size={64 * safe.u} p={afterP} style={{position: 'absolute', left: 0, right: 0, top: ring + 110 * safe.u + wallH + 56 * safe.u, display: 'flex', justifyContent: 'center'}} />
      </Stage>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

export const GameTitle: React.FC<Base & {title?: string; sub?: string; badge?: string; tone?: Tone}> = ({title = 'OPEN WORLD', sub = 'Home Edition', badge = 'world made by AI', tone = 'primary', durationInFrames: D}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const step = useStep();
  const tS = useSpringIn(3, {damping: 11});
  const subP = step(Math.round(D * 0.28), 8);
  const badgeP = step(Math.round(D * 0.7), 8);
  const W = safe.w;
  const H = safe.h * 0.36;
  const base = H * 0.42;
  const wave = (off: number, amp: number, k: number) => {
    const pts = Array.from({length: 49}, (_, i) => `${((i / 48) * W).toFixed(1)},${(base + off + Math.sin(i * k + frame * 0.14) * amp).toFixed(1)}`);
    return `M0,${H} L${pts.join(' L')} L${W},${H} Z`;
  };
  const sink = interpolate(frame, [Math.round(D * 0.3), Math.round(D * 0.85)], [0, H * 0.17], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const bob = Math.sin(frame * 0.18) * 6 * safe.u;
  const tilt = -4 - sink / H * 18 + Math.sin(frame * 0.14) * 2;
  const carW = W * 0.5;
  return (
    <SceneBg tone={tone}>
      <Stage>
        <div style={{position: 'absolute', left: 0, right: 0, top: safe.h * 0.04, textAlign: 'center', transform: `scale(${0.7 + 0.3 * tS}) rotate(${(1 - tS) * -6}deg)`, opacity: Math.min(1, tS * 2)}}>
          <T size={(safe.isShort ? 210 : 190) * safe.u} weight={900} color={colors.white} style={{WebkitTextStroke: `${12 * safe.u}px ${colors.line}`, paintOrder: 'stroke fill', letterSpacing: '0.02em', textShadow: hardShadow(12 * safe.u)}}>{title}</T>
        </div>
        <Chip text={sub} color="dark" size={76 * safe.u} p={subP} tilt={-3} style={{position: 'absolute', left: 0, right: 0, top: safe.h * 0.04 + 250 * safe.u, display: 'flex', justifyContent: 'center'}} />
        <div style={{position: 'absolute', left: 0, top: safe.h - H - 150 * safe.u, width: W, height: H}}>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <g transform={`translate(${W * 0.5 - carW / 2} ${base - carW * 0.3 + sink + bob}) rotate(${tilt} ${carW / 2} ${carW * 0.3})`}>
              <rect x={carW * 0.18} y={0} width={carW * 0.5} height={carW * 0.2} rx={carW * 0.05} fill={colors.white} stroke={colors.line} strokeWidth={8 * safe.u} />
              <rect x={0} y={carW * 0.16} width={carW} height={carW * 0.2} rx={carW * 0.05} fill={colors.paper} stroke={colors.line} strokeWidth={8 * safe.u} />
              <circle cx={carW * 0.22} cy={carW * 0.38} r={carW * 0.07} fill={colors.line} />
              <circle cx={carW * 0.78} cy={carW * 0.38} r={carW * 0.07} fill={colors.line} />
            </g>
            <path d={wave(14 * safe.u, 9 * safe.u, 0.9)} fill={colors.line} opacity={0.55} />
            <path d={wave(34 * safe.u, 11 * safe.u, 0.7)} fill={colors.line} />
            <path d={wave(34 * safe.u, 11 * safe.u, 0.7).replace(` L${W},${H} Z`, '').replace(`M0,${H} L`, 'M')} fill="none" stroke={colors.white} strokeWidth={6 * safe.u} />
          </svg>
        </div>
        <Chip text={badge} color="white" size={46 * safe.u} p={badgeP} style={{position: 'absolute', left: 0, right: 0, top: safe.h * 0.04 + 360 * safe.u, display: 'flex', justifyContent: 'center'}} />
      </Stage>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

type App = {name: string; date: string};

export const TvApps: React.FC<Base & {apps?: App[]; brand?: string; tone?: Tone; times?: number[]}> = ({
  apps = [
    {name: 'Stick', date: 'Dec 2025'},
    {name: 'Box', date: 'Feb 2026'},
    {name: 'Smart TV', date: 'June 2026'},
    {name: 'Set-top', date: 'now'},
  ],
  brand = 'Video app',
  tone = 'dark',
  times,
  durationInFrames: D,
}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const step = useStep();
  const enter = useSpringIn(1, {damping: 14});
  const tvW = safe.isShort ? safe.w : Math.min(safe.w, safe.h * 1.55);
  const tvH = tvW * 0.64;
  const n = apps.length;
  return (
    <SceneBg tone={tone}>
      <Stage>
        <div style={{position: 'absolute', left: (safe.w - tvW) / 2, top: Math.max(0, (safe.h - tvH - 90 * safe.u) / 2), width: tvW, transform: `scale(${0.88 + 0.12 * enter})`, opacity: Math.min(1, enter * 2)}}>
          <div style={{width: tvW, height: tvH, boxSizing: 'border-box', border: edge(16 * safe.u), outline: `${5 * safe.u}px solid ${colors.white}`, borderRadius: 28 * safe.u, background: colors.paper, padding: 30 * safe.u, position: 'relative', boxShadow: hardShadow(14 * safe.u)}}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 * safe.u}}>
              <T size={50 * safe.u} weight={900} color={colors.line}>{brand}</T>
              <T size={34 * safe.u} weight={700} color={colors.line} style={{fontFamily: MONO}}>TV</T>
            </div>
            <div style={{display: 'grid', gridTemplateColumns: n > 3 ? '1fr 1fr' : `repeat(${n}, 1fr)`, gap: 22 * safe.u, height: tvH - 150 * safe.u}}>
              {apps.map((a, i) => {
                const p = step(Math.round(D * (times?.[i] ?? 0.14 + i * 0.17)), 8);
                const last = i === n - 1;
                const pulse = last && p >= 1 ? 1 + 0.025 * Math.sin(frame * 0.4) : 1;
                return (
                  <div key={i} style={{transform: `scale(${(0.5 + 0.5 * p) * pulse})`, opacity: Math.min(1, p * 2), background: last ? colors.primary : colors.white, border: edge(7 * safe.u), boxShadow: hardShadow(8 * safe.u), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 * safe.u, position: 'relative'}}>
                    <T size={58 * safe.u} weight={900} color={colors.line}>{a.name}</T>
                    <T size={36 * safe.u} weight={700} color={colors.line} style={{fontFamily: MONO}}>{a.date}</T>
                    {last && p >= 1 ? <div style={{position: 'absolute', right: -14 * safe.u, top: -22 * safe.u, transform: 'rotate(8deg)'}}><BrandBox color="dark" depth={6 * safe.u} padding="0.06em 0.3em"><span style={{fontSize: 30 * safe.u, fontWeight: 900}}>NEW</span></BrandBox></div> : null}
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{width: tvW * 0.28, height: 50 * safe.u, margin: '0 auto', background: colors.dark, clipPath: 'polygon(14% 0, 86% 0, 100% 100%, 0 100%)'}} />
          <div style={{width: tvW * 0.5, height: 14 * safe.u, margin: '0 auto', background: colors.dark, borderRadius: 8 * safe.u}} />
        </div>
      </Stage>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

export const StretchBar: React.FC<Base & {title?: string; from?: number; to?: number; unit?: string; stamp?: string; tone?: Tone}> = ({title = 'max. video length', from = 1, to = 90, unit = 'min', stamp = '90× more', tone = 'paper', durationInFrames: D}) => {
  const safe = useSafe();
  const step = useStep();
  const t = TONE[tone];
  const enter = useSpringIn(1, {damping: 14});
  const g = step(Math.round(D * 0.18), Math.round(D * 0.46));
  const val = from + (to - from) * g;
  const trackW = safe.w * 0.8;
  const frac = Math.max(0.012, (val - 0) / to);
  const stampP = step(Math.round(D * 0.76), 8);
  return (
    <SceneBg tone={tone}>
      <Stage>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 * safe.u, opacity: Math.min(1, enter * 2), transform: `scale(${0.9 + 0.1 * enter})`}}>
          <T size={46 * safe.u} weight={800} color={t.fg}>{title}</T>
          <T size={(safe.isShort ? 260 : 220) * safe.u} weight={900} color={t.fg} style={{fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.03em'}}>
            {Math.round(val)}
            <span style={{fontSize: '0.38em', marginLeft: '0.14em'}}>{unit}</span>
          </T>
          <div style={{display: 'flex', alignItems: 'center', gap: 22 * safe.u, width: safe.w * 0.96, justifyContent: 'center'}}>
            <div style={{width: 96 * safe.u, height: 96 * safe.u, borderRadius: '50%', border: edge(8 * safe.u), background: colors.white, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              <div style={{width: 0, height: 0, marginLeft: 8 * safe.u, borderLeft: edge(34 * safe.u), borderTop: `${22 * safe.u}px solid transparent`, borderBottom: `${22 * safe.u}px solid transparent`}} />
            </div>
            <div style={{position: 'relative', width: trackW - 100 * safe.u, height: 54 * safe.u, border: edge(8 * safe.u), background: colors.white, boxShadow: hardShadow(8 * safe.u)}}>
              <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${frac * 100}%`, background: colors.primary, borderRight: edge(6 * safe.u)}} />
            </div>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', width: trackW - 100 * safe.u, marginLeft: 118 * safe.u}}>
            <T size={34 * safe.u} weight={700} color={t.fg} style={{fontFamily: MONO}}>0:00</T>
            <T size={34 * safe.u} weight={700} color={t.fg} style={{fontFamily: MONO}}>1:30:00</T>
          </div>
          <Chip text={stamp} color="primary" size={72 * safe.u} p={stampP} tilt={-3} />
        </div>
      </Stage>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

export const Tombstone: React.FC<Base & {name?: string; from?: string; to?: string; epitaph?: string; reborn?: string; tone?: Tone; riseAt?: number}> = ({name = 'OLD APP', from = '2018', to = '2021', epitaph = 'cancelled', reborn = '2026: second try', tone = 'paper', riseAt: riseFrac = 0.52, durationInFrames: D}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const step = useStep();
  const t = TONE[tone];
  const drop = useSpringIn(2, {damping: 11});
  const riseAt = Math.round(D * riseFrac);
  const rise = step(riseAt, 12);
  const shake = frame > riseAt - 4 && frame < riseAt + 14 ? Math.sin(frame * 2.2) * 2.4 * (1 - rise) : 0;
  const w = Math.min(safe.w * 0.62, safe.h * 0.36);
  const h = w * 1.28;
  const rebornP = step(riseAt + 8, 9);
  return (
    <SceneBg tone={tone}>
      <Stage>
        <div style={{position: 'absolute', left: 0, right: 0, top: safe.h * 0.5 - h * 0.62, display: 'flex', justifyContent: 'center'}}>
          <Chip text={reborn} color="primary" size={70 * safe.u} p={rebornP} tilt={-4} style={{position: 'absolute', top: -h * 0.12 - rise * h * 0.12, zIndex: 0}} />
          <div style={{position: 'relative', zIndex: 1, width: w, height: h, transform: `translateY(${(1 - drop) * -h * 1.2}px) rotate(${shake + rise * 7}deg) translateX(${rise * w * 0.1}px)`, transformOrigin: 'bottom center'}}>
            <div style={{position: 'absolute', inset: 0, background: colors.white, border: edge(10 * safe.u), borderRadius: `${w / 2}px ${w / 2}px ${10 * safe.u}px ${10 * safe.u}px`, boxShadow: hardShadow(14 * safe.u), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 * safe.u, paddingTop: w * 0.1}}>
              <T size={w * 0.12} weight={800} color={colors.line} style={{letterSpacing: '0.2em'}}>R.I.P.</T>
              <T size={w * 0.3} weight={900} color={colors.line}>{name}</T>
              <T size={w * 0.1} weight={700} color={colors.line} style={{fontFamily: MONO}}>{from} – {to}</T>
              <T size={w * 0.09} weight={800} color={colors.primary}>{epitaph}</T>
            </div>
          </div>
        </div>
        <div style={{position: 'absolute', left: -safe.x, right: -safe.x, top: safe.h * 0.5 + h * 0.62 - 6 * safe.u, height: 28 * safe.u, background: t.fg, backgroundImage: hatchDiagonal(4, 20, t.bg === colors.dark ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.9)'), opacity: 0.95}} />
      </Stage>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

export const AlarmClock: React.FC<Base & {time?: string; price?: string; note?: string; tone?: Tone; stickerAt?: number; noteAt?: number}> = ({time = '6:30', price = '200 $', note = 'for an alarm', tone = 'primary', stickerAt: stickerFrac = 0.46, noteAt = 0.7, durationInFrames: D}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const step = useStep();
  const enter = useSpringIn(1, {damping: 12});
  const ringAt = Math.round(D * 0.14);
  const ringing = frame > ringAt && frame < D * 0.9;
  const sh = ringing ? Math.sin(frame * 1.7) * 3.2 : 0;
  const stickerAt = Math.round(D * stickerFrac);
  const sticker = useSpringIn(stickerAt, {damping: 8, stiffness: 240});
  const noteP = step(Math.round(D * noteAt), 8);
  const t = TONE[tone];
  const S = Math.min(safe.w * 0.66, safe.h * 0.4);
  const bell = (side: number) => (
    <div style={{position: 'absolute', top: -S * 0.13, left: `${50 + side * 29}%`, width: S * 0.3, height: S * 0.2, marginLeft: -S * 0.15, borderRadius: `${S * 0.15}px ${S * 0.15}px 0 0`, background: colors.dark, transform: `rotate(${side * 28 + (ringing ? Math.sin(frame * 2.1 + side) * 8 : 0)}deg)`, transformOrigin: 'bottom center'}} />
  );
  return (
    <SceneBg tone={tone}>
      <Stage>
        <div style={{position: 'absolute', inset: 0, paddingTop: 230 * safe.u, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 70 * safe.u}}>
          <div style={{position: 'relative', width: S, height: S, transform: `scale(${0.7 + 0.3 * enter}) translateX(${sh}px) rotate(${sh * 0.6}deg)`, opacity: Math.min(1, enter * 2)}}>
            {ringing
              ? [0, 1].map((k) => {
                  const p = ((frame * 0.05 + k * 0.5) % 1);
                  return [-1, 1].map((side) => (
                    <div key={`${k}${side}`} style={{position: 'absolute', top: S * 0.08, left: side < 0 ? -S * (0.1 + p * 0.22) : undefined, right: side > 0 ? -S * (0.1 + p * 0.22) : undefined, width: S * 0.1, height: S * 0.34, borderRadius: S, border: edge(7 * safe.u), borderLeftColor: side > 0 ? 'transparent' : colors.line, borderRightColor: side < 0 ? 'transparent' : colors.line, opacity: 1 - p}} />
                  ));
                })
              : null}
            {bell(-1)}
            {bell(1)}
            <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: colors.white, border: edge(12 * safe.u), boxShadow: hardShadow(16 * safe.u), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{width: '74%', height: '74%', borderRadius: '50%', background: colors.dark, display: 'flex', alignItems: 'center', justifyContent: 'center', border: edge(5 * safe.u)}}>
                <T size={S * 0.26} weight={800} color={colors.primary} style={{fontFamily: MONO, letterSpacing: '-0.04em', opacity: ringing && Math.floor(frame / 8) % 2 === 0 ? 0.55 : 1}}>{time}</T>
              </div>
            </div>
            {sticker > 0.02 ? (
              <div style={{position: 'absolute', right: -S * 0.16, top: -S * 0.1, width: S * 0.52, height: S * 0.52, transform: `rotate(${12 + (1 - sticker) * 40}deg) scale(${sticker * (1.05 - 0.05 * sticker) + 0.0})`, opacity: Math.min(1, sticker * 3)}}>
                <svg width={S * 0.52} height={S * 0.52} viewBox="-50 -50 100 100" style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
                  <polygon points={Array.from({length: 24}, (_, i) => `${Math.cos((i / 24) * Math.PI * 2) * (i % 2 ? 40 : 49)},${Math.sin((i / 24) * Math.PI * 2) * (i % 2 ? 40 : 49)}`).join(' ')} fill={colors.white} stroke={colors.line} strokeWidth="4" strokeLinejoin="round" />
                </svg>
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <T size={S * 0.145} weight={900} color={colors.primary} style={{whiteSpace: 'nowrap', WebkitTextStroke: `${2 * safe.u}px ${colors.line}`, paintOrder: 'stroke fill'}}>{glue(price)}</T>
                </div>
              </div>
            ) : null}
          </div>
          <Chip text={note} color="dark" size={60 * safe.u} p={noteP} />
        </div>
      </Stage>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

export const SleepPhases: React.FC<Base & {levels?: string[]; alarm?: string; tone?: Tone}> = ({levels = ['awake', 'REM', 'light', 'deep'], alarm = 'wakes you here', tone = 'dark', durationInFrames: D}) => {
  const safe = useSafe();
  const step = useStep();
  const t = TONE[tone];
  const seq = [3, 3, 2, 3, 3, 2, 1, 2, 3, 2, 2, 1, 2, 0];
  const alarmIdx = 11;
  const W = safe.w;
  const labelW = W * 0.24;
  const pw = W - labelW - 10 * safe.u;
  const ph = Math.min(safe.h * 0.42, W * 0.7);
  const n = levels.length;
  const yOf = (lv: number) => (lv / (n - 1)) * (ph - 40 * safe.u) + 20 * safe.u;
  const xOf = (i: number) => labelW + (i / (seq.length - 1)) * pw;
  let d = `M${xOf(0)},${yOf(seq[0])}`;
  for (let i = 1; i < seq.length; i++) d += ` L${xOf(i)},${yOf(seq[i - 1])} L${xOf(i)},${yOf(seq[i])}`;
  const draw = step(Math.round(D * 0.08), Math.round(D * 0.52));
  const alarmP = step(Math.round(D * 0.62), 8);
  const chipP = step(Math.round(D * 0.7), 8);
  const ax = xOf(alarmIdx);
  const ay = yOf(seq[alarmIdx]);
  return (
    <SceneBg tone={tone}>
      <Stage>
        <div style={{position: 'absolute', left: 0, top: (safe.h - ph) / 2 - 20 * safe.u, width: W, height: ph}}>
          <svg width={W} height={ph} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            {levels.map((l, i) => (
              <g key={l}>
                <line x1={labelW} x2={W} y1={yOf(i)} y2={yOf(i)} stroke={t.fg} strokeOpacity={0.28} strokeWidth={3 * safe.u} strokeDasharray={`${10 * safe.u} ${14 * safe.u}`} />
                <text x={0} y={yOf(i) + 12 * safe.u} fontFamily={fonts.display} fontWeight={800} fontSize={40 * safe.u} fill={t.fg}>{l}</text>
              </g>
            ))}
            <path d={d} fill="none" stroke={colors.white} strokeWidth={10 * safe.u} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
            {alarmP > 0 ? (
              <g opacity={alarmP}>
                <line x1={ax} x2={ax} y1={-10 * safe.u} y2={ph + 10 * safe.u} stroke={colors.primary} strokeWidth={8 * safe.u} strokeDasharray={`${14 * safe.u} ${10 * safe.u}`} />
                <circle cx={ax} cy={ay} r={26 * safe.u * (0.6 + 0.4 * alarmP)} fill={colors.primary} stroke={colors.white} strokeWidth={6 * safe.u} />
              </g>
            ) : null}
          </svg>
        </div>
        <Chip text={alarm} color="primary" size={64 * safe.u} p={chipP} style={{position: 'absolute', left: 0, right: 0, top: (safe.h - ph) / 2 + ph + 36 * safe.u, display: 'flex', justifyContent: 'center'}} />
      </Stage>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

export const LeakPipe: React.FC<Base & {source?: string; leak?: string; out?: string; stamp?: string; tone?: Tone}> = ({source = 'Model X', leak = 'leaked URLs', out = 'test analytics', stamp = 'a bug, not spying', tone = 'dark', durationInFrames: D}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const step = useStep();
  const t = TONE[tone];
  const srcP = useSpringIn(2, {damping: 12});
  const pipe = step(Math.round(D * 0.1), Math.round(D * 0.2));
  const leakP = step(Math.round(D * 0.3), 8);
  const outP = step(Math.round(D * 0.5), 8);
  const stampP = useSpringIn(Math.round(D * 0.78), {damping: 9, stiffness: 240});
  const cx = safe.w / 2;
  const y0 = safe.h * 0.2;
  const y1 = safe.h * 0.7;
  const yc = y0 + (y1 - y0) * 0.34;
  const pw = 44 * safe.u;
  return (
    <SceneBg tone={tone}>
      <Stage>
        <div style={{position: 'absolute', left: 0, right: 0, top: y0 - 150 * safe.u, display: 'flex', justifyContent: 'center', transform: `scale(${0.7 + 0.3 * srcP})`, opacity: Math.min(1, srcP * 2)}}>
          <BrandBox color="white" depth={12 * safe.u} extrude={srcP} padding="0.15em 0.5em">
            <T size={74 * safe.u} weight={900} color={colors.line}>{glue(source)}</T>
          </BrandBox>
        </div>
        <div style={{position: 'absolute', left: cx - pw / 2, top: y0, width: pw, height: (y1 - y0) * pipe, background: colors.white, border: edge(7 * safe.u), boxSizing: 'border-box', borderTop: 'none'}} />
        {leakP > 0 ? (
          <svg width={160 * safe.u} height={110 * safe.u} style={{position: 'absolute', left: cx - 80 * safe.u, top: yc - 55 * safe.u, overflow: 'visible', opacity: leakP}}>
            <polyline points={`${20 * safe.u},${10 * safe.u} ${70 * safe.u},${40 * safe.u} ${55 * safe.u},${58 * safe.u} ${110 * safe.u},${95 * safe.u}`} fill="none" stroke={colors.primary} strokeWidth={12 * safe.u} strokeLinejoin="round" strokeLinecap="round" />
          </svg>
        ) : null}
        {leakP > 0
          ? Array.from({length: 5}, (_, k) => {
              const ph = (((frame - D * 0.3) / (D * 0.3) + k / 5) % 1 + 1) % 1;
              const px = cx + pw * 0.3 + (ph * safe.w * 0.28) * Math.sin(ph * 2.2);
              const py = yc + (y1 - yc) * ph;
              return <div key={k} style={{position: 'absolute', left: px, top: py, width: 30 * safe.u, height: 30 * safe.u, background: colors.primary, border: `${5 * safe.u}px solid ${t.fg}`, transform: `rotate(${ph * 220}deg)`, opacity: Math.min(1, ph * 6) * (1 - Math.max(0, ph - 0.9) * 10)}} />;
            })
          : null}
        <div style={{position: 'absolute', left: cx + 80 * safe.u, top: yc - 50 * safe.u}}>
          <Chip text={leak} color="primary" size={44 * safe.u} p={leakP} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: y1 + 20 * safe.u, display: 'flex', justifyContent: 'center'}}>
          <Chip text={out} color="white" size={56 * safe.u} p={outP} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: y1 + 170 * safe.u, display: 'flex', justifyContent: 'center', opacity: Math.min(1, stampP * 3), transform: `rotate(${-5 + (1 - stampP) * 14}deg) scale(${1.9 - 0.9 * stampP})`}}>
          <div style={{border: `${10 * safe.u}px solid ${colors.primary}`, background: t.bg, padding: `${4 * safe.u}px ${24 * safe.u}px`}}>
            <T size={62 * safe.u} weight={900} color={colors.primary} style={{textTransform: 'uppercase'}}>{stamp}</T>
          </div>
        </div>
      </Stage>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

export const CallLog: React.FC<Base & {title?: string; to?: string; value?: number; suffix?: string; tone?: Tone}> = ({title = 'calls per week', to = 'remote servers', value = 100, suffix = '', tone = 'primary', durationInFrames: D}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const step = useStep();
  const t = TONE[tone];
  const enter = useSpringIn(1, {damping: 13});
  const count = step(2, Math.round(D * 0.5));
  const rows = 5;
  const rowH = (safe.isShort ? 88 : 66) * safe.u;
  return (
    <SceneBg tone={tone}>
      <Stage>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 * safe.u, opacity: Math.min(1, enter * 2), transform: `scale(${0.9 + 0.1 * enter})`}}>
          <T size={(safe.isShort ? 250 : 200) * safe.u} weight={900} color={colors.line} style={{fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.03em', WebkitTextStroke: `${3 * safe.u}px ${colors.line}`, color: colors.white, paintOrder: 'stroke fill', textShadow: hardShadow(10 * safe.u)}}>
            {Math.round(value * count)}
            {suffix}
          </T>
          <T size={46 * safe.u} weight={800} color={t.fg}>{title}</T>
          <div style={{width: safe.w * 0.9, display: 'flex', flexDirection: 'column', gap: 10 * safe.u}}>
            {Array.from({length: rows}, (_, i) => {
              const p = interpolate(frame, [4 + i * 3, 4 + i * 3 + 6], [0, 1], {...clamp, easing: EXTREME});
              return (
                <div key={i} style={{height: rowH, display: 'flex', alignItems: 'center', gap: 22 * safe.u, padding: `0 ${26 * safe.u}px`, background: colors.white, border: edge(6 * safe.u), boxShadow: hardShadow(7 * safe.u), transform: `translateX(${(1 - p) * 120 * safe.u}px)`, opacity: p}}>
                  <div style={{width: 34 * safe.u, height: 34 * safe.u, borderRadius: '50%', background: colors.primary, border: edge(5 * safe.u), flexShrink: 0}} />
                  <T size={40 * safe.u} weight={800} color={colors.line}>{to}</T>
                  <div style={{flex: 1}} />
                  <T size={30 * safe.u} weight={700} color={colors.line} style={{fontFamily: MONO}}>↗ outgoing</T>
                </div>
              );
            })}
          </div>
        </div>
      </Stage>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

export const PriceDrop: React.FC<Base & {top?: string; bottom?: string; stamp?: string; tone?: Tone}> = ({top = 'cost to make', bottom = 'retail price', stamp = 'below cost', tone = 'paper', durationInFrames: D}) => {
  const safe = useSafe();
  const step = useStep();
  const t = TONE[tone];
  const g1 = step(2, Math.round(D * 0.25));
  const g2 = step(Math.round(D * 0.38), Math.round(D * 0.22));
  const gap = step(Math.round(D * 0.62), 8);
  const stampP = useSpringIn(Math.round(D * 0.78), {damping: 9, stiffness: 240});
  const H = Math.min(safe.h * 0.5, safe.w * 0.95);
  const bw = safe.w * 0.34;
  const x1 = safe.w * 0.1;
  const x2 = safe.w * 0.56;
  const base = safe.h * 0.16 + H + 60 * safe.u;
  const h2 = H * 0.42 * g2;
  const hTop = H * g1;
  return (
    <SceneBg tone={tone}>
      <Stage>
        <div style={{position: 'absolute', left: 0, right: 0, top: base, height: 10 * safe.u, background: t.fg}} />
        <div style={{position: 'absolute', left: x1, top: base - hTop, width: bw, height: hTop, background: colors.primary, border: edge(8 * safe.u), boxSizing: 'border-box', boxShadow: hardShadow(10 * safe.u)}} />
        <Chip text={top} color="primary" size={42 * safe.u} p={g1} style={{position: 'absolute', left: x1 - 20 * safe.u, top: base - H - 90 * safe.u}} />
        <div style={{position: 'absolute', left: x2, top: base - h2, width: bw, height: h2, background: colors.white, border: edge(8 * safe.u), boxSizing: 'border-box', boxShadow: hardShadow(10 * safe.u)}} />
        <Chip text={bottom} color="white" size={42 * safe.u} p={g2} style={{position: 'absolute', left: x2 - 20 * safe.u, top: base - H * 0.42 - 90 * safe.u}} />
        {gap > 0 ? (
          <>
            <div style={{position: 'absolute', left: x2, top: base - hTop, width: bw, height: (hTop - h2) * gap, backgroundImage: hatchDiagonal(5, 18, t.fg === colors.white ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.8)'), border: `${6 * safe.u}px dashed ${colors.primary}`, boxSizing: 'border-box'}} />
            <div style={{position: 'absolute', left: x1 + bw, width: x2 - x1 - bw, top: base - hTop - 3 * safe.u, borderTop: `${6 * safe.u}px dashed ${t.fg}`, opacity: gap}} />
          </>
        ) : null}
        <div style={{position: 'absolute', left: 0, right: 0, top: base + 50 * safe.u, display: 'flex', justifyContent: 'center', opacity: Math.min(1, stampP * 3), transform: `rotate(${-4 + (1 - stampP) * 12}deg) scale(${1.9 - 0.9 * stampP})`}}>
          <div style={{border: `${10 * safe.u}px solid ${colors.primary}`, background: t.bg, padding: `${4 * safe.u}px ${26 * safe.u}px`}}>
            <T size={70 * safe.u} weight={900} color={colors.primary} style={{textTransform: 'uppercase'}}>{stamp}</T>
          </div>
        </div>
      </Stage>
    </SceneBg>
  );
};

export const FRESH_SCENES = {PriceDrop, CallLog, LeakPipe, NeedleGrid, Myth, MemoryWall, GameTitle, TvApps, StretchBar, Tombstone, AlarmClock, SleepPhases};

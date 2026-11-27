/**
 * Topical scenes: small explanatory "machines" for recurring tech-news stories (cloud outages,
 * data centres, camera glasses, nicknames, interviews, alliances, deals). Same rules as the other
 * scene files: build-up in steps, one focal point at a time, extreme ease, big type.
 * Every scene sizes itself from the safe box (not only from `u`), so it also reads inside the
 * small Explainer card over the face. Times called `…At` are seconds from the scene start,
 * so a step lands exactly on its word.
 */
import React from 'react';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, edge, fonts, glue, hardShadow} from '../../brand';
import {clamp} from '../../lib/anim';
import {useSafe} from '../../lib/safe';
import {BrandBox} from '../BrandBox';
import {Base, SceneBg, Tone, TONE} from './common';

const EXTREME = Easing.bezier(0.85, 0, 0.15, 1);
const T: React.FC<{size: number; weight?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties}> = ({size, weight = 800, color, children, style}) => (
  <span style={{fontFamily: fonts.display, fontSize: size, fontWeight: weight, color, lineHeight: 1.08, letterSpacing: '-0.01em', whiteSpace: 'nowrap', ...style}}>{children}</span>
);

/** 0→1 at a time given in seconds (or a fraction of the scene when `frac` is true). */
const useAt = (durationInFrames: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (sec: number | undefined, fallbackFrac: number, len = 7) => {
    const f0 = sec != null ? sec * fps : durationInFrames * fallbackFrac;
    return interpolate(frame, [f0, f0 + len], [0, 1], {...clamp, easing: EXTREME});
  };
};

/** Box drop with a little landing, driven by p (0→1). */
const dropStyle = (p: number, dist = 60): React.CSSProperties => ({
  opacity: Math.min(1, p * 2),
  transform: `translateY(${(1 - p) * -dist}px) scale(${0.85 + 0.15 * p})`,
});

/** Layout unit for scenes that must work full-frame (9:16) and inside a wide card. */
const useUnit = () => {
  const safe = useSafe();
  const wide = safe.w > safe.h;
  // one "unit" ≈ the height of a big label
  const k = wide ? Math.min(safe.h / 6, safe.w / 11) : Math.min(safe.w / 9, safe.h / 14);
  return {safe, wide, k};
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
const Rack: React.FC<{w: number; h: number; led: string; blink?: boolean; frame: number; seed: number}> = ({w, h, led, blink, frame, seed}) => {
  const slots = 5;
  return (
    <div style={{width: w, height: h, background: colors.paper, border: edge(Math.max(3, w * 0.05)), display: 'flex', flexDirection: 'column', justifyContent: 'space-evenly', padding: `0 ${w * 0.1}px`}}>
      {Array.from({length: slots}, (_, i) => {
        const on = !blink || Math.floor((frame + i * 3 + seed * 5) / 4) % 3 !== 0;
        return (
          <div key={i} style={{height: h * 0.1, borderBottom: edge(Math.max(2, w * 0.03)), display: 'flex', alignItems: 'center', justifyContent: 'flex-end'}}>
            <div style={{width: w * 0.12, height: w * 0.12, borderRadius: '50%', background: on ? led : colors.paper, border: edge(Math.max(1.5, w * 0.02))}} />
          </div>
        );
      })}
    </div>
  );
};

const CLOUD = 'M 60 170 C 10 170 0 110 45 95 C 40 45 100 20 135 50 C 160 5 240 5 260 60 C 310 45 345 90 325 130 C 360 150 345 200 300 200 L 70 200 C 55 200 50 185 60 170 Z';

/**
 * CloudCrash: servers fly up into a big cloud (the promise: "put it in the cloud, nothing will happen"),
 * then at `crashAt` the cloud cracks in two, the racks tilt and their LEDs go red, and the `crash`
 * stamp lands. Without `crashAt` it only shows the promise (hook); `instant` starts already uploaded.
 */
export const CloudCrash: React.FC<Base & {promise?: string; crash?: string; crashAt?: number; label?: string; instant?: boolean; tone?: Tone}> = ({
  promise,
  crash,
  crashAt,
  label = 'cloud',
  instant = false,
  tone = 'secondary',
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {width, fps} = useVideoConfig();
  const {safe, k} = useUnit();
  const at = useAt(durationInFrames);
  const cw = Math.min(safe.w * 0.92, k * 8.5);
  const ch = cw * (200 / 360);
  const cx = width / 2 - cw / 2;
  const cy = safe.y + safe.h * 0.5 - ch * 0.62;
  const crashF = crashAt != null ? crashAt * fps : 1e7;
  const c = interpolate(frame, [crashF, crashF + 10], [0, 1], {...clamp, easing: EXTREME});
  const shake = c > 0 && c < 1 ? Math.sin(frame * 2.3) * 10 * safe.u : 0;
  const rackW = cw * 0.15;
  const rackH = rackW * 1.5;
  const up = (i: number) => (instant ? 1 : at(undefined, 0.08 + i * 0.1, 10));
  const promiseP = at(undefined, instant ? 0 : 0.42);
  const crashP = at(crashAt != null ? crashAt + 0.25 : undefined, 2);
  const flash = frame >= crashF ? interpolate(frame, [crashF, crashF + 4], [0.9, 0], clamp) : 0;
  const half = (side: -1 | 1) => ({
    position: 'absolute' as const,
    left: cx,
    top: cy,
    width: cw,
    height: ch,
    clipPath: side < 0 ? 'polygon(0 0, 52% 0, 46% 30%, 55% 52%, 44% 75%, 50% 100%, 0 100%)' : 'polygon(52% 0, 100% 0, 100% 100%, 50% 100%, 44% 75%, 55% 52%, 46% 30%)',
    transform: `translate(${side * c * 70 * safe.u + shake}px, ${c * 40 * safe.u}px) rotate(${side * c * 7}deg)`,
    transformOrigin: side < 0 ? '0% 100%' : '100% 100%',
  });
  const cloud = (
    <svg viewBox="0 0 360 210" width={cw} height={ch} style={{overflow: 'visible', display: 'block'}}>
      <path d={CLOUD} fill={colors.line} transform="translate(9 9)" />
      <path d={CLOUD} fill={colors.white} stroke={colors.line} strokeWidth={6} strokeLinejoin="round" />
    </svg>
  );
  return (
    <SceneBg tone={tone}>
      {c > 0 ? (
        <>
          <div style={half(-1)}>{cloud}</div>
          <div style={half(1)}>{cloud}</div>
        </>
      ) : (
        <div style={{position: 'absolute', left: cx, top: cy, width: cw, height: ch}}>{cloud}</div>
      )}
      {[0, 1, 2].map((i) => {
        const p = up(i);
        const x = cx + cw * (0.26 + i * 0.19) - rackW / 2 + (i - 1) * c * 60 * safe.u;
        const y = cy + ch * 0.36 + (1 - p) * safe.h * 0.7 + c * (60 + i * 30) * safe.u;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, transform: `rotate(${c * (i - 1) * 14 + (i === 1 ? c * 8 : 0)}deg)`, opacity: Math.min(1, p * 3)}}>
            <Rack w={rackW} h={rackH} led={c > 0.5 ? colors.primary : '#41C46B'} blink frame={frame} seed={i} />
          </div>
        );
      })}
      {!instant
        ? [0, 1, 2].map((i) => {
            const p = up(i);
            const vis = p > 0.02 && p < 0.98 ? 1 : 0;
            return (
              <div key={`a${i}`} style={{position: 'absolute', left: cx + cw * (0.26 + i * 0.19) - 20 * safe.u, top: cy + ch + 40 * safe.u + (1 - p) * 120 * safe.u, opacity: vis}}>
                <T size={k * 0.9} weight={900} color={colors.white} style={{WebkitTextStroke: `${4 * safe.u}px ${colors.line}`, paintOrder: 'stroke fill'}}>
                  ↑
                </T>
              </div>
            );
          })
        : null}
      <div style={{position: 'absolute', left: cx + cw * 0.08, top: cy + ch * 0.1, transform: `rotate(-4deg)`, opacity: 1 - c}}>
        <BrandBox color="dark" depth={8 * safe.u} stroke={4 * safe.u} padding="0.05em 0.3em">
          <T size={k * 0.5} weight={900}>{glue(label)}</T>
        </BrandBox>
      </div>
      {promise ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: cy + ch + k * 1.4, display: 'flex', justifyContent: 'center', ...dropStyle(promiseP), opacity: Math.min(1, promiseP * 2) * (1 - c)}}>
          <BrandBox color="white" depth={14 * safe.u} padding="0.12em 0.4em">
            <T size={k * 0.72} weight={900}>{glue(promise)}</T>
          </BrandBox>
        </div>
      ) : null}
      {crash && crashAt != null ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: cy + ch + k * 1.2, display: 'flex', justifyContent: 'center', opacity: crashP, transform: `scale(${1.6 - 0.6 * crashP}) rotate(-5deg)`}}>
          <BrandBox color="primary" depth={20 * safe.u} padding="0.1em 0.4em">
            <T size={k * 1.05} weight={900}>{glue(crash)}</T>
          </BrandBox>
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, background: colors.white, opacity: flash, pointerEvents: 'none'}} />
    </SceneBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/**
 * DataCenters: 1–3 data-centre buildings with blinking racks, a region code above each and the
 * place below. `hitAt` sends a strike into a building (flash, it goes dark, red ✕). `status`
 * draws a "restore" progress bar that stalls and fails (or succeeds) at `status.at`.
 */
export const DataCenters: React.FC<
  Base & {
    centers: {label: string; sub?: string; at?: number; subAt?: number; hitAt?: number}[];
    title?: string;
    status?: {text: string; at: number; fail?: boolean; result?: string; stamp?: string};
    tone?: Tone;
  }
> = ({centers, title, status, tone = 'paper', durationInFrames}) => {
  const frame = useCurrentFrame();
  const {width, fps} = useVideoConfig();
  const {safe, k, wide} = useUnit();
  const at = useAt(durationInFrames);
  const t = TONE[tone];
  const n = centers.length;
  const gap = k * 0.8;
  const bw = Math.min((safe.w - gap * (n + 1)) / n, k * (n === 1 ? 5.2 : wide ? 4.2 : 3.8));
  const bh = bw * (wide ? 0.62 : 1.25);
  const total = n * bw + (n - 1) * gap;
  const x0 = (width - total) / 2;
  const titleH = title ? k * 1.3 : 0;
  const statusH = status ? k * 1.6 : 0;
  const y0 = safe.y + titleH + (safe.h - titleH - statusH - bh) / 2 + k * 0.3;
  const dark = tone === 'dark' || tone === 'secondary';
  return (
    <SceneBg tone={tone}>
      {title ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: safe.y + k * 0.1, display: 'flex', justifyContent: 'center', ...dropStyle(at(undefined, 0))}}>
          <BrandBox color="dark" depth={10 * safe.u}>
            <T size={k * 0.62} weight={900}>{glue(title)}</T>
          </BrandBox>
        </div>
      ) : null}
      {centers.map((c, i) => {
        const p = at(c.at, 0.05 + i * 0.12);
        const sp = at(c.subAt ?? c.at, 0.1 + i * 0.12);
        const hitF = c.hitAt != null ? c.hitAt * fps : 1e7;
        const incoming = interpolate(frame, [hitF - 8, hitF], [0, 1], clamp);
        const hit = interpolate(frame, [hitF, hitF + 6], [0, 1], {...clamp, easing: EXTREME});
        const flash = interpolate(frame, [hitF, hitF + 5], [1, 0], clamp);
        const x = x0 + i * (bw + gap);
        const shake = hit > 0 && hit < 1 ? Math.sin(frame * 3) * 8 * safe.u : 0;
        const racks = wide ? 4 : 3;
        const rw = (bw * 0.78) / racks;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x + shake, top: y0, width: bw, height: bh, ...dropStyle(p, 80)}}>
              {/* roof + body */}
              <div style={{position: 'absolute', left: -bw * 0.04, right: -bw * 0.04, top: 0, height: bh * 0.14, background: colors.dark}} />
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: bh * 0.12,
                  bottom: 0,
                  background: hit > 0.5 ? colors.dark : colors.white,
                  border: edge(6 * safe.u),
                  boxShadow: hardShadow(12 * safe.u),
                  display: 'flex',
                  justifyContent: 'space-evenly',
                  alignItems: 'center',
                }}
              >
                {Array.from({length: racks}, (_, r) => (
                  <div key={r} style={{opacity: hit > 0.5 ? 0.35 : 1}}>
                    <Rack w={rw * 0.8} h={bh * 0.66} led={hit > 0.5 ? colors.primary : '#41C46B'} blink={hit < 0.5} frame={frame} seed={i * 4 + r} />
                  </div>
                ))}
              </div>
              {hit > 0 ? (
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.4 + 0.6 * hit})`, opacity: hit}}>
                  <T size={bh * 0.8} weight={900} color={colors.primary} style={{WebkitTextStroke: `${6 * safe.u}px ${colors.line}`, paintOrder: 'stroke fill'}}>
                    ✕
                  </T>
                </div>
              ) : null}
              <div style={{position: 'absolute', inset: -bw * 0.1, background: colors.white, opacity: flash * (hit > 0 ? 1 : 0), borderRadius: '50%'}} />
            </div>
            {/* the strike: a streak falling onto the roof */}
            {incoming > 0 && incoming < 1 ? (
              <div
                style={{
                  position: 'absolute',
                  left: x + bw / 2 - 8 * safe.u,
                  top: y0 - bh * 1.2 + incoming * bh * 1.2 - k,
                  width: 16 * safe.u,
                  height: k * 1.2,
                  background: colors.primary,
                  border: edge(4 * safe.u),
                  transform: 'rotate(18deg)',
                }}
              />
            ) : null}
            <div style={{position: 'absolute', left: x - gap / 2, width: bw + gap, top: y0 - k * 1.05, display: 'flex', justifyContent: 'center', ...dropStyle(p)}}>
              <BrandBox color={hit > 0.5 ? 'dark' : 'primary'} depth={10 * safe.u} stroke={5 * safe.u} padding="0.06em 0.3em">
                <T size={k * 0.62} weight={900}>{glue(c.label)}</T>
              </BrandBox>
            </div>
            {c.sub ? (
              <div style={{position: 'absolute', left: x - gap / 2, width: bw + gap, top: y0 + bh + k * 0.3, display: 'flex', justifyContent: 'center', ...dropStyle(sp)}}>
                <BrandBox color={dark ? 'white' : 'paper'} depth={8 * safe.u} stroke={5 * safe.u} padding="0.06em 0.3em">
                  <T size={k * 0.55} weight={800}>{glue(c.sub)}</T>
                </BrandBox>
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      {status
        ? (() => {
            const start = at(undefined, 0.1);
            const failF = status.at * fps;
            const fill = interpolate(frame, [durationInFrames * 0.12, failF], [0.05, status.fail === false ? 1 : 0.62], {...clamp, easing: Easing.out(Easing.quad)});
            const done = interpolate(frame, [failF, failF + 6], [0, 1], {...clamp, easing: EXTREME});
            const bw2 = Math.min(safe.w * 0.9, k * 9);
            const bar = k * 0.55;
            return (
              <div style={{position: 'absolute', left: (width - bw2) / 2, width: bw2, top: safe.y + safe.h - statusH, opacity: start}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: k * 0.12}}>
                  <T size={k * 0.5} weight={900} color={t.fg}>{glue(status.text)}</T>
                  <T size={k * 0.5} weight={900} color={done > 0.5 ? colors.primary : t.fg} style={done > 0.5 ? {WebkitTextStroke: `${2 * safe.u}px ${colors.line}`, paintOrder: 'stroke fill'} : undefined}>
                    {done > 0.5 ? (status.result ?? (status.fail === false ? 'done ✓' : 'failed ✕')) : `${Math.round(fill * 100)} %`}
                  </T>
                </div>
                <div style={{height: bar, border: edge(5 * safe.u), background: colors.white, transform: done > 0 && done < 1 ? `translateX(${Math.sin(frame * 3) * 6 * safe.u}px)` : undefined}}>
                  <div style={{width: `${fill * 100}%`, height: '100%', background: done > 0.5 && status.fail !== false ? colors.primary : colors.line}} />
                </div>
                {status.stamp ? (
                  <div style={{position: 'absolute', left: 0, right: 0, top: -(bh + k * 1.2) * 0.62, display: 'flex', justifyContent: 'center', opacity: done, transform: `scale(${1.8 - 0.8 * done}) rotate(-7deg)`}}>
                    <BrandBox color="primary" depth={18 * safe.u}>
                      <T size={k * 1.05} weight={900}>{glue(status.stamp)}</T>
                    </BrandBox>
                  </div>
                ) : null}
              </div>
            );
          })()
        : null}
    </SceneBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
const Glasses: React.FC<{w: number; lens?: string; rec?: boolean; frame: number; stroke?: number}> = ({w, lens = colors.paper, rec, frame, stroke = 10}) => {
  const on = Math.floor(frame / 8) % 2 === 0;
  return (
    <svg viewBox="0 0 400 150" width={w} height={w * 0.375} style={{display: 'block', overflow: 'visible'}}>
      <g transform="translate(10 10)" fill={colors.line}>
        <rect x="10" y="30" width="160" height="100" rx="34" />
        <rect x="220" y="30" width="160" height="100" rx="34" />
      </g>
      <path d="M 0 40 L 20 34 M 380 34 L 400 40" stroke={colors.line} strokeWidth={stroke} strokeLinecap="round" />
      <rect x="10" y="30" width="160" height="100" rx="34" fill={lens} stroke={colors.line} strokeWidth={stroke} />
      <rect x="220" y="30" width="160" height="100" rx="34" fill={lens} stroke={colors.line} strokeWidth={stroke} />
      <path d="M 170 62 Q 195 40 220 62" fill="none" stroke={colors.line} strokeWidth={stroke} />
      <path d="M 40 50 L 70 50" stroke={colors.white} strokeWidth={8} strokeLinecap="round" />
      <path d="M 250 50 L 280 50" stroke={colors.white} strokeWidth={8} strokeLinecap="round" />
      {/* camera in the corner of the frame */}
      <circle cx="30" cy="30" r="15" fill={colors.dark} stroke={colors.line} strokeWidth={5} />
      <circle cx="30" cy="30" r="6" fill={rec && on ? colors.primary : colors.grey} />
    </svg>
  );
};

const PersonIcon: React.FC<{size: number; fill?: string; stroke?: number}> = ({size, fill = colors.white, stroke = 4}) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 40 50" style={{display: 'block'}}>
    <circle cx="20" cy="13" r="10" fill={fill} stroke={colors.line} strokeWidth={stroke} />
    <path d="M3 49 C3 33 11 27 20 27 C29 27 37 33 37 49 Z" fill={fill} stroke={colors.line} strokeWidth={stroke} strokeLinejoin="round" />
  </svg>
);

/**
 * RecordingGlasses: camera glasses with a blinking REC light project a viewing cone onto people;
 * at `frameAt` viewfinder brackets lock onto each person, and `stamp` (e.g. "Without consent") lands
 * at `stamp.at`. The mechanism behind "smart glasses that film people without them knowing".
 */
export const RecordingGlasses: React.FC<Base & {people?: number; frameAt?: number; stamp?: {text: string; at: number}; label?: string; tone?: Tone}> = ({
  people = 3,
  frameAt,
  stamp,
  label,
  tone = 'dark',
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {width} = useVideoConfig();
  const {safe, k, wide} = useUnit();
  const at = useAt(durationInFrames);
  const gw = Math.min(safe.w * (wide ? 0.42 : 0.8), k * 6);
  const gx = wide ? safe.x + safe.w * 0.04 : (width - gw) / 2;
  const gy = wide ? safe.y + safe.h * 0.3 : safe.y + safe.h * 0.31;
  const gp = at(undefined, 0, 9);
  const camX = gx + gw * (30 / 400);
  const camY = gy + gw * 0.375 * (30 / 150);
  const pw = wide ? Math.min(k * 1.5, (safe.w * 0.45) / people) : Math.min(k * 1.9, (safe.w * 0.85) / people);
  const rowW = pw * people + (people - 1) * pw * 0.35;
  const px0 = wide ? safe.x + safe.w - rowW - safe.w * 0.02 : (width - rowW) / 2;
  const py = wide ? safe.y + safe.h * 0.52 : safe.y + safe.h * 0.6;
  const cone = at(undefined, 0.15, 10);
  const lock = (i: number) => at(frameAt != null ? frameAt + i * 0.25 : undefined, 0.45 + i * 0.08, 6);
  const sp = stamp ? at(stamp.at, 1, 6) : 0;
  const recOn = Math.floor(frame / 8) % 2 === 0;
  const coneTop = [camX, camY];
  const coneL = [px0 - pw * 0.3, py + pw * 1.25];
  const coneR = [px0 + rowW + pw * 0.3, py + pw * 1.25];
  return (
    <SceneBg tone={tone}>
      <svg width={width} height={safe.y + safe.h + 200} style={{position: 'absolute', left: 0, top: 0, opacity: cone}}>
        <polygon points={`${coneTop[0]},${coneTop[1]} ${coneL[0]},${coneL[1]} ${coneR[0]},${coneR[1]}`} fill={colors.primary} opacity={0.22} />
        <polyline points={`${coneL[0]},${coneL[1]} ${coneTop[0]},${coneTop[1]} ${coneR[0]},${coneR[1]}`} fill="none" stroke={colors.primary} strokeWidth={5 * safe.u} strokeDasharray={`${18 * safe.u} ${12 * safe.u}`} />
      </svg>
      <div style={{position: 'absolute', left: gx, top: gy, ...dropStyle(gp)}}>
        <Glasses w={gw} rec frame={frame} />
      </div>
      <div style={{position: 'absolute', left: gx + gw * 0.02, top: gy - k * 0.85, opacity: gp, display: 'flex', alignItems: 'center', gap: k * 0.15}}>
        <div style={{width: k * 0.38, height: k * 0.38, borderRadius: '50%', background: recOn ? colors.primary : 'transparent', border: `${4 * safe.u}px solid ${colors.primary}`}} />
        <T size={k * 0.55} weight={900} color={colors.primary}>
          REC
        </T>
      </div>
      {Array.from({length: people}, (_, i) => {
        const p = at(undefined, 0.1 + i * 0.05);
        const l = lock(i);
        const x = px0 + i * pw * 1.35;
        const bs = pw * 0.28;
        const br = `${5 * safe.u}px solid ${colors.primary}`;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: py, width: pw, ...dropStyle(p, 40)}}>
            <PersonIcon size={pw} fill={l > 0.5 ? colors.primary : colors.white} stroke={4} />
            {l > 0
              ? [
                  {left: -bs * 0.4, top: -bs * 0.4, borderLeft: br, borderTop: br},
                  {right: -bs * 0.4, top: -bs * 0.4, borderRight: br, borderTop: br},
                  {left: -bs * 0.4, bottom: -bs * 0.4, borderLeft: br, borderBottom: br},
                  {right: -bs * 0.4, bottom: -bs * 0.4, borderRight: br, borderBottom: br},
                ].map((st, j) => <div key={j} style={{position: 'absolute', width: bs, height: bs, ...st, transform: `scale(${1.6 - 0.6 * l})`, opacity: l}} />)
              : null}
          </div>
        );
      })}
      {label ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: py + pw * 1.25 + k * 0.5, display: 'flex', justifyContent: 'center', ...dropStyle(at(undefined, 0.3))}}>
          <BrandBox color="white" depth={10 * safe.u}>
            <T size={k * 0.6} weight={900}>{glue(label)}</T>
          </BrandBox>
        </div>
      ) : null}
      {stamp ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: wide ? safe.y + safe.h * 0.05 : py + pw * 1.25 + k * 0.7, display: 'flex', justifyContent: 'center', opacity: sp, transform: `scale(${1.7 - 0.7 * sp}) rotate(-6deg)`}}>
          <BrandBox color="primary" depth={18 * safe.u}>
            <T size={k * 0.95} weight={900}>{glue(stamp.text)}</T>
          </BrandBox>
        </div>
      ) : null}
    </SceneBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/**
 * Rename: a product (glasses) with its official name; people's comments pop up around it; then the
 * name is struck through (`strikeAt`) and the nickname drops in (`toAt`), with an optional gloss
 * (`sub`, `subAt`). `instant` shows the product and label already in place (for a second cut).
 */
export const Rename: React.FC<
  Base & {from: string; to: string; brand?: string; sub?: string; strikeAt?: number; toAt?: number; subAt?: number; comments?: string[]; commentsAt?: number; instant?: boolean; tone?: Tone}
> = ({from, to, brand, sub, strikeAt, toAt, subAt, comments = [], commentsAt, instant = false, tone = 'paper', durationInFrames}) => {
  const frame = useCurrentFrame();
  const {width, fps} = useVideoConfig();
  const {safe, k, wide} = useUnit();
  const at = useAt(durationInFrames);
  const gw = Math.min(safe.w * (wide ? 0.34 : 0.72), k * 5.2);
  const gx = wide ? safe.x + safe.w * 0.06 : (width - gw) / 2;
  const gy = wide ? safe.y + safe.h * 0.12 : safe.y + safe.h * 0.14;
  const gp = instant ? 1 : at(undefined, 0, 9);
  const labelX = wide ? safe.x + safe.w * 0.5 : safe.x;
  const labelW = wide ? safe.w * 0.5 : safe.w;
  const labelY = wide ? safe.y + safe.h * 0.08 : gy + gw * 0.375 + k * 0.9;
  const lp = instant ? 1 : at(undefined, 0.12);
  const strike = strikeAt != null ? interpolate(frame, [strikeAt * fps, strikeAt * fps + 6], [0, 1], {...clamp, easing: EXTREME}) : 0;
  const tp = toAt != null ? at(toAt, 1, 7) : 0;
  const sbp = subAt != null ? at(subAt, 1) : 0;
  const bp = instant ? 1 : at(undefined, 0.2);
  const spots = wide
    ? [
        [0.06, 0.72],
        [0.28, 0.82],
        [0.02, 0.05],
      ]
    : [
        [0.02, 0.62],
        [0.5, 0.7],
        [0.2, 0.8],
      ];
  return (
    <SceneBg tone={tone}>
      <div style={{position: 'absolute', left: gx, top: gy, ...dropStyle(gp)}}>
        <Glasses w={gw} frame={frame} />
      </div>
      {brand ? (
        <div style={{position: 'absolute', left: gx + gw * 0.36, top: gy + gw * 0.375 + k * 0.05, opacity: bp}}>
          <BrandBox color="dark" depth={6 * safe.u} stroke={4 * safe.u} padding="0.02em 0.25em">
            <T size={k * 0.45} weight={900}>{brand}</T>
          </BrandBox>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: labelX, width: labelW, top: labelY, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: k * 0.35}}>
        <div style={{position: 'relative', ...dropStyle(lp), opacity: Math.min(1, lp * 2) * (1 - 0.45 * tp)}}>
          <BrandBox color="white" depth={12 * safe.u}>
            <T size={k * 0.85} weight={900}>{glue(from)}</T>
          </BrandBox>
          <div style={{position: 'absolute', left: '-4%', top: '46%', height: 12 * safe.u, width: `${strike * 108}%`, background: colors.primary, border: edge(3 * safe.u), transform: 'rotate(-4deg)'}} />
        </div>
        <div style={{opacity: tp, transform: `scale(${1.5 - 0.5 * tp}) rotate(-4deg)`}}>
          <BrandBox color="primary" depth={18 * safe.u}>
            <T size={k * 1.0} weight={900}>{glue(to)}</T>
          </BrandBox>
        </div>
        {sub ? (
          <div style={dropStyle(sbp)}>
            <BrandBox color="dark" depth={8 * safe.u} padding="0.06em 0.3em">
              <T size={k * 0.55} weight={800}>{glue(sub)}</T>
            </BrandBox>
          </div>
        ) : null}
      </div>
      {comments.map((c, i) => {
        const p = at(commentsAt != null ? commentsAt + i * 0.35 : undefined, 0.5 + i * 0.1, 6);
        const [sx, sy] = spots[i % spots.length];
        return (
          <div key={i} style={{position: 'absolute', left: safe.x + safe.w * sx, top: safe.y + safe.h * sy, opacity: p, transform: `scale(${0.5 + 0.5 * p}) rotate(${(random(`c${i}`) - 0.5) * 10}deg)`, transformOrigin: '0 100%'}}>
            <div style={{background: colors.white, border: edge(5 * safe.u), borderRadius: k * 0.4, padding: `${k * 0.12}px ${k * 0.3}px`, boxShadow: hardShadow(8 * safe.u)}}>
              <T size={k * 0.55} weight={800}>{glue(c)}</T>
            </div>
          </div>
        );
      })}
    </SceneBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
const Mic: React.FC<{h: number}> = ({h}) => (
  <svg viewBox="0 0 40 110" width={h * 0.36} height={h} style={{display: 'block', overflow: 'visible'}}>
    <rect x="12" y="44" width="16" height="64" rx="5" fill={colors.dark} stroke={colors.line} strokeWidth={4} />
    <rect x="4" y="4" width="32" height="44" rx="16" fill={colors.grey} stroke={colors.line} strokeWidth={5} />
    <path d="M 8 18 L 32 18 M 8 30 L 32 30" stroke={colors.line} strokeWidth={3} />
  </svg>
);

/**
 * Interview: a person (name box) in the middle; microphones fly in from several sides ("viac
 * rozhovorov"), then a question bubble types out at `qAt`.
 */
export const Interview: React.FC<Base & {name: string; question?: string; qAt?: number; mics?: number; tone?: Tone}> = ({name, question, qAt, mics = 3, tone = 'secondary', durationInFrames}) => {
  const frame = useCurrentFrame();
  const {width, fps} = useVideoConfig();
  const {safe, k, wide} = useUnit();
  const at = useAt(durationInFrames);
  const cx = wide ? safe.x + safe.w * 0.24 : width / 2;
  const ps = wide ? Math.min(k * 2.6, safe.h * 0.42) : k * 3.4;
  const cy = wide ? safe.y + safe.h * 0.08 + ps * 0.7 : safe.y + safe.h * 0.42;
  const pp = at(undefined, 0, 8);
  const micH = k * 1.9;
  const qF = (qAt ?? (durationInFrames * 0.55) / fps) * fps;
  const typed = question ? Math.floor(interpolate(frame, [qF, qF + question.length * 1.1], [0, question.length], clamp)) : 0;
  const qp = interpolate(frame, [qF - 4, qF + 2], [0, 1], clamp);
  const angles = [-150, -30, 180, 0, -90].slice(0, mics);
  return (
    <SceneBg tone={tone}>
      <div style={{position: 'absolute', left: cx - ps / 2, top: cy - ps * 0.7, ...dropStyle(pp)}}>
        <PersonIcon size={ps} fill={colors.white} stroke={3} />
      </div>
      <div style={{position: 'absolute', left: cx - k * 4, width: k * 8, top: cy + ps * 0.62, display: 'flex', justifyContent: 'center', ...dropStyle(at(undefined, 0.08))}}>
        <BrandBox color="primary" depth={12 * safe.u}>
          <T size={k * 0.7} weight={900}>{glue(name)}</T>
        </BrandBox>
      </div>
      {angles.map((a, i) => {
        const p = at(undefined, 0.15 + i * 0.12, 8);
        const rad = (a * Math.PI) / 180;
        const dist = ps * (0.95 + (1 - p) * 1.6);
        const x = cx + Math.cos(rad) * dist;
        const y = cy - ps * 0.1 + Math.sin(rad) * dist * 0.7;
        const rot = a + 90 + 180;
        return (
          <div key={i} style={{position: 'absolute', left: x - micH * 0.18, top: y - micH / 2, transform: `rotate(${rot}deg)`, opacity: Math.min(1, p * 2)}}>
            <Mic h={micH} />
          </div>
        );
      })}
      {question ? (
        <div style={{position: 'absolute', left: wide ? safe.x + safe.w * 0.48 : safe.x, width: wide ? safe.w * 0.52 : safe.w, top: wide ? safe.y + safe.h * 0.22 : safe.y + safe.h * 0.02, display: 'flex', justifyContent: 'center', opacity: qp, transform: `scale(${0.8 + 0.2 * qp})`}}>
          <div style={{position: 'relative', background: colors.white, border: edge(6 * safe.u), borderRadius: k * 0.35, padding: `${k * 0.2}px ${k * 0.35}px`, boxShadow: hardShadow(12 * safe.u), maxWidth: '100%'}}>
            <T size={k * (wide ? 0.85 : 0.7)} weight={900} style={{whiteSpace: 'normal'}}>
              {question.slice(0, typed)}
              <span style={{opacity: typed < question.length ? 1 : 0}}>|</span>
            </T>
          </div>
        </div>
      ) : null}
    </SceneBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/**
 * Dodge: a big question mark flies at a person; at `dodgeAt` they lean out of the way (Matrix
 * style), the question misses and flies off, and `label` ("dodged the question") drops in.
 */
export const Dodge: React.FC<Base & {name: string; question?: string; dodgeAt?: number; label?: string; tone?: Tone}> = ({name, question = '?', dodgeAt, label, tone = 'primary', durationInFrames}) => {
  const frame = useCurrentFrame();
  const {width, fps} = useVideoConfig();
  const {safe, k, wide} = useUnit();
  const at = useAt(durationInFrames);
  const dF = (dodgeAt ?? (durationInFrames * 0.5) / fps) * fps;
  const ps = wide ? Math.min(k * 2.6, safe.h * 0.5) : k * 3.6;
  const px = wide ? safe.x + safe.w * 0.68 : width / 2 + safe.w * 0.12;
  const py = wide ? safe.y + safe.h * 0.06 : safe.y + safe.h * 0.36;
  const lean = interpolate(frame, [dF - 3, dF + 3, dF + 16, dF + 24], [0, 1, 1, 0.3], {...clamp, easing: EXTREME});
  // the projectile: from the far left to the person's head, then (missed) on off-screen right
  const fly = interpolate(frame, [dF - 14, dF + 10], [0, 1], clamp);
  const qx = interpolate(fly, [0, 1], [safe.x - k * 2, width + k * 3]);
  const qy = py + ps * 0.1 - Math.sin(fly * Math.PI) * k * 0.3;
  const lp = at(label ? (dF + 8) / fps : undefined, 1);
  return (
    <SceneBg tone={tone}>
      <div style={{position: 'absolute', left: px - ps / 2, top: py, transformOrigin: '50% 100%', transform: `rotate(${lean * 38}deg) translateX(${lean * ps * 0.25}px)`, ...{opacity: at(undefined, 0)}}}>
        <PersonIcon size={ps} fill={colors.white} stroke={3} />
      </div>
      <div style={{position: 'absolute', left: px - k * 4, width: k * 8, top: py + ps * 1.27, display: 'flex', justifyContent: 'center', ...dropStyle(at(undefined, 0.05))}}>
        <BrandBox color="white" depth={10 * safe.u}>
          <T size={k * 0.62} weight={900}>{glue(name)}</T>
        </BrandBox>
      </div>
      {fly > 0 && fly < 1 ? (
        <>
          <div style={{position: 'absolute', left: qx - k * 2.2, top: qy + k * 0.35, width: k * 1.8, height: 8 * safe.u, background: colors.dark, opacity: 0.8}} />
          <div style={{position: 'absolute', left: qx - k * 1.8, top: qy + k * 0.75, width: k * 1.2, height: 8 * safe.u, background: colors.dark, opacity: 0.6}} />
          <div style={{position: 'absolute', left: qx - k * 0.5, top: qy, transform: `rotate(${fly * 40}deg)`}}>
            <BrandBox color="dark" depth={10 * safe.u} padding="0 0.25em">
              <T size={k * 1.2} weight={900}>{question}</T>
            </BrandBox>
          </div>
        </>
      ) : null}
      {label ? (
        <div style={{position: 'absolute', left: wide ? safe.x : safe.x, width: wide ? safe.w * 0.5 : safe.w, top: wide ? safe.y + safe.h * 0.62 : safe.y + safe.h * 0.08, display: 'flex', justifyContent: 'center', ...dropStyle(lp)}}>
          <BrandBox color="dark" depth={14 * safe.u}>
            <T size={k * 0.8} weight={900}>{glue(label)}</T>
          </BrandBox>
        </div>
      ) : null}
    </SceneBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
/**
 * Cluster: "X thinks like A and B, not like C and D". Two groups of chips; the subject drops in
 * between and at `moveAt` slides over to the `near` group (≈) while the `far` group dims (≠).
 */
export const Cluster: React.FC<Base & {subject: string; near: {label?: string; items: string[]}; far: {label?: string; items: string[]}; moveAt?: number; farAt?: number; tone?: Tone}> = ({
  subject,
  near,
  far,
  moveAt,
  farAt,
  tone = 'paper',
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {width, fps} = useVideoConfig();
  const {safe, k, wide} = useUnit();
  const at = useAt(durationInFrames);
  const mF = (moveAt ?? (durationInFrames * 0.45) / fps) * fps;
  const m = interpolate(frame, [mF, mF + 10], [0, 1], {...clamp, easing: EXTREME});
  const fp = at(farAt, 0.15);
  const dimF = farAt != null ? farAt * fps + 10 : mF;
  const dim = interpolate(frame, [dimF, dimF + 8], [0, 1], clamp);
  const colW = wide ? safe.w * 0.32 : safe.w * 0.46;
  const leftX = safe.x;
  const rightX = safe.x + safe.w - colW;
  const colY = wide ? safe.y + safe.h * 0.08 : safe.y + safe.h * 0.32;
  const chip = (txt: string, i: number, p: number, color: 'white' | 'dark' | 'primary') => (
    <div key={txt + i} style={{...dropStyle(p)}}>
      <BrandBox color={color} depth={8 * safe.u} stroke={5 * safe.u} padding="0.06em 0.3em">
        <T size={k * (wide ? 0.85 : 0.62)} weight={900}>{glue(txt)}</T>
      </BrandBox>
    </div>
  );
  const group = (g: {label?: string; items: string[]}, x: number, p0: number, faded: number, isNear: boolean) => (
    <div style={{position: 'absolute', left: x, width: colW, top: colY, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: k * 0.25, opacity: 1 - 0.55 * faded}}>
      {g.label ? (
        <T size={k * (wide ? 0.6 : 0.45)} weight={800} color={TONE[tone].fg} style={{opacity: p0}}>
          {glue(g.label)}
        </T>
      ) : null}
      {g.items.map((it, i) => chip(it, i, Math.min(1, p0 * 1.3 - i * 0.15), isNear ? 'white' : 'white'))}
    </div>
  );
  // subject: starts centered above, ends beside the near group
  const sx0 = width / 2;
  const sy0 = wide ? safe.y + safe.h * 0.55 : safe.y + k * 0.2;
  const sx1 = leftX + colW + (wide ? safe.w * 0.08 : k * 0.3);
  const sy1 = wide ? colY + k * 1.2 : colY + k * 0.8;
  const sp = at(undefined, 0, 8);
  const sx = sx0 + (sx1 - sx0) * m;
  const sy = sy0 + (sy1 - sy0) * m;
  return (
    <SceneBg tone={tone}>
      {group(near, leftX, at(undefined, 0.08), 0, true)}
      {group(far, rightX, fp, dim, false)}
      <div style={{position: 'absolute', left: sx, top: sy, transform: wide ? `translate(${-50 * (1 - m)}%, 0)` : `translate(-50%, 0) translateX(${-m * 30}%)`, opacity: sp}}>
        <BrandBox color="primary" depth={16 * safe.u}>
          <T size={k * (wide ? 1.1 : 0.9)} weight={900}>{glue(subject)}</T>
        </BrandBox>
      </div>
      <div style={{position: 'absolute', left: leftX + colW - k * 0.2, top: colY - k * 0.9, opacity: m}}>
        <T size={k * 1.2} weight={900} color={colors.primary} style={{WebkitTextStroke: `${4 * safe.u}px ${colors.line}`, paintOrder: 'stroke fill'}}>
          ≈
        </T>
      </div>
      <div style={{position: 'absolute', left: rightX - k * 0.8, top: colY - k * 0.9, opacity: dim}}>
        <T size={k * 1.2} weight={900} color={colors.white} style={{WebkitTextStroke: `${4 * safe.u}px ${colors.line}`, paintOrder: 'stroke fill'}}>
          ≠
        </T>
      </div>
    </SceneBg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────────────────────
const EuFlag: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block'}}>
    <rect x="3" y="3" width="94" height="94" fill={colors.secondary} stroke={colors.line} strokeWidth={6} />
    {Array.from({length: 12}, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <circle key={i} cx={50 + Math.cos(a) * 28} cy={50 + Math.sin(a) * 28} r={5} fill="#FFD23F" stroke={colors.line} strokeWidth={1.5} />;
    })}
  </svg>
);

/**
 * Deal: two parties slide towards each other (left: a brand box name, right: the EU flag or a name);
 * a contract drops in between with its subject, a signature scribbles in, and a stamp lands
 * (`stamp`: "?" for a guessed deal, "✓" for a confirmed one).
 */
export const Deal: React.FC<Base & {left: string; right: string; doc: string; stamp?: string; docAt?: number; stampAt?: number; tone?: Tone}> = ({
  left,
  right,
  doc,
  stamp = '?',
  docAt,
  stampAt,
  tone = 'paper',
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const {width, fps} = useVideoConfig();
  const {safe, k, wide} = useUnit();
  const at = useAt(durationInFrames);
  const meet = at(undefined, 0, 12);
  const dp = at(docAt, 0.35, 8);
  const dF = (docAt ?? (durationInFrames * 0.35) / fps) * fps;
  const sig = interpolate(frame, [dF + 10, dF + 26], [0, 1], clamp);
  const st = at(stampAt, 0.75, 6);
  const cy = wide ? safe.y + safe.h * 0.5 : safe.y + safe.h * 0.45;
  const side = k * 2.2;
  const gapX = interpolate(meet, [0, 1], [safe.w * 0.62, wide ? safe.w * 0.36 : safe.w * 0.4]);
  const docW = wide ? k * 3.4 : k * 3.3;
  const docH = docW * 1.2;
  const isEu = /^(eú|eu|európska únia|eurokomisia|európska komisia)$/i.test(right.trim());
  return (
    <SceneBg tone={tone}>
      <div style={{position: 'absolute', left: width / 2 - gapX - side / 2, top: cy - side / 2, width: side, display: 'flex', justifyContent: 'center'}}>
        <BrandBox color="dark" depth={14 * safe.u} padding="0.15em 0.3em">
          <T size={k * 0.72} weight={900}>{glue(left)}</T>
        </BrandBox>
      </div>
      <div style={{position: 'absolute', left: width / 2 + gapX - side / 2, top: cy - side / 2, width: side, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: k * 0.15}}>
        {isEu ? <EuFlag size={side * 0.8} /> : null}
        <BrandBox color="white" depth={10 * safe.u} padding="0.08em 0.3em">
          <T size={k * 0.55} weight={900}>{glue(right)}</T>
        </BrandBox>
      </div>
      <div style={{position: 'absolute', left: width / 2 - docW / 2, top: cy - docH / 2, width: docW, height: docH, ...dropStyle(dp, 120), transform: `${dropStyle(dp, 120).transform} rotate(-3deg)`}}>
        <div style={{position: 'absolute', inset: 0, background: colors.white, border: edge(6 * safe.u), boxShadow: hardShadow(12 * safe.u), padding: docW * 0.09, display: 'flex', flexDirection: 'column', gap: docH * 0.05}}>
          <T size={k * 0.5} weight={900} style={{whiteSpace: 'normal'}}>
            {glue(doc)}
          </T>
          {[0.9, 0.75, 0.85, 0.6].map((w, i) => (
            <div key={i} style={{height: docH * 0.03, width: `${w * 100}%`, background: colors.grey}} />
          ))}
          <svg width="100%" height={docH * 0.2} viewBox="0 0 100 30" preserveAspectRatio="none" style={{marginTop: 'auto'}}>
            <path d="M 5 22 C 15 2, 20 30, 30 14 S 45 4, 50 20 S 70 8, 78 16 L 95 12" fill="none" stroke={colors.secondary} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - sig} />
            <line x1="3" y1="27" x2="97" y2="27" stroke={colors.line} strokeWidth={1.5} />
          </svg>
        </div>
        <div style={{position: 'absolute', right: -docW * 0.25, top: -docW * 0.2, opacity: st, transform: `scale(${1.8 - 0.8 * st}) rotate(12deg)`}}>
          <BrandBox color="primary" depth={14 * safe.u} padding="0 0.3em">
            <T size={k * 1.3} weight={900}>{stamp}</T>
          </BrandBox>
        </div>
      </div>
    </SceneBg>
  );
};

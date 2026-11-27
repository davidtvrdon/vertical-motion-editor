/**
 * Scenes introduced with the 2026 look: the user's own media framed as cards on the moving dot
 * field, plus two code-drawn builders. They use the code-drawn icons (src/components/Icon.tsx) where an icon helps.
 *
 *  - ThreadZoom: a screenshot of a social-media exchange. The camera pushes into one post, a marker sweeps over the
 *    key words, a logo-poster cursor clicks the handle, then it moves on to the reply. Shown unaltered (RAW).
 *  - ReelDuo:   one or two silent video clips (a person each) as tilted cards with name tags and a joiner. RAW.
 *  - WindowStack: app windows drop one on another ("CRM, CMS, content system") and an agent plugs in.
 *  - AutoBadges:  an app wireframe gets security badges stamped on (things the AI adds that nobody asked for).
 */
import React from 'react';
import {Easing, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from '../Icon';
import {colors, edge, fonts, glue, hardShadow} from '../../brand';
import {clamp, useSpringIn} from '../../lib/anim';
import {useSafe} from '../../lib/safe';
import {BrandBox} from '../BrandBox';
import {Base, SceneBg, Tone} from './common';


const Tag: React.FC<{text: string; color?: 'primary' | 'white' | 'dark'; size?: number; delay?: number; tilt?: number}> = ({text, color = 'primary', size = 46, delay = 0, tilt = 0}) => {
  const safe = useSafe();
  const s = useSpringIn(delay);
  return (
    <div style={{transform: `scale(${0.8 + 0.2 * s}) rotate(${tilt}deg)`, opacity: Math.min(1, s * 2)}}>
      <BrandBox color={color} depth={10 * safe.u} extrude={s} padding="0.12em 0.4em">
        <span style={{fontSize: size * safe.u, fontWeight: 900, whiteSpace: 'nowrap', fontFamily: fonts.display}}>{glue(text)}</span>
      </BrandBox>
    </div>
  );
};

const card = (u: number, radius = 26): React.CSSProperties => ({
  position: 'relative',
  border: edge(8 * u),
  borderRadius: radius * u,
  boxShadow: hardShadow(16 * u),
  boxSizing: 'content-box',
  overflow: 'hidden',
  background: colors.white,
});

/* ------------------------------------------------------------------------------------------------ */

export type ThreadBeat = {
  /** when the camera starts moving here, as a fraction (0–1) of the scene */
  at: number;
  /** camera centre and zoom, in fractions of the screenshot */
  x: number;
  y: number;
  zoom: number;
  /** name tag under the card while this beat is active */
  label?: string;
  sub?: string;
  /** marker rectangles over the key words, in fractions of the screenshot */
  marks?: {x: number; y: number; w: number; h: number}[];
  /** where the logo-poster cursor clicks (fractions of the screenshot) */
  click?: {x: number; y: number};
};

const DEFAULT_BEATS: ThreadBeat[] = [
  {at: 0.2, x: 0.42, y: 0.1, zoom: 1.4, label: 'Mark Zuckerberg', sub: 'Meta', marks: [{x: 0.43, y: 0.098, w: 0.3, h: 0.036}], click: {x: 0.5, y: 0.116}},
  {at: 0.6, x: 0.5, y: 0.87, zoom: 1.04, label: 'John Ternus', sub: 'Apple', marks: [{x: 0.03, y: 0.862, w: 0.33, h: 0.036}], click: {x: 0.2, y: 0.88}},
];

/** A screenshot of a post and its reply: card drops in, the camera pushes into each post in turn. */
export const ThreadZoom: React.FC<Base & {src: string; aspect?: number; beats?: ThreadBeat[]; tone?: Tone}> = ({src, aspect = 595 / 626, beats = DEFAULT_BEATS, tone = 'paper', durationInFrames: d}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const enter = useSpringIn(0, {damping: 14});
  const cw = Math.min(safe.w * 0.97, (safe.h - 170 * safe.u) * aspect);
  const ch = cw / aspect;
  const MOVE = 11;
  // camera: walk through the beats; each eases from the previous state to its own over MOVE frames
  let cam = {x: 0.5, y: 0.5, zoom: 1};
  let active = -1;
  beats.forEach((b, i) => {
    const f0 = b.at * d;
    if (frame < f0) return;
    active = i;
    const p = interpolate(frame, [f0, f0 + MOVE], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
    cam = {x: cam.x + (b.x - cam.x) * p, y: cam.y + (b.y - cam.y) * p, zoom: cam.zoom + (b.zoom - cam.zoom) * p};
  });
  // keep the picture covering the card: translate so (x, y) is centred, clamped to the edges
  const z = cam.zoom;
  const tx = Math.min(0, Math.max(cw - cw * z, cw / 2 - cam.x * cw * z));
  const ty = Math.min(0, Math.max(ch - ch * z, ch / 2 - cam.y * ch * z));
  const top = Math.max(0, (safe.h - ch - 130 * safe.u) / 2);
  return (
    <SceneBg tone={tone}>
      <div style={{position: 'absolute', left: safe.x, top: safe.y, width: safe.w, height: safe.h}}>
        <div style={{position: 'absolute', left: (safe.w - cw) / 2, top, transform: `translateY(${(1 - enter) * 150}px) rotate(${(1 - enter) * -5}deg)`, opacity: Math.min(1, enter * 2)}}>
          <div style={{...card(safe.u), width: cw, height: ch}}>
            <div style={{position: 'absolute', left: 0, top: 0, width: cw, height: ch, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${z})`}}>
              <Img src={staticFile(src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
              {beats.map((b, bi) => {
                const f0 = b.at * d + MOVE - 2;
                return (
                  <React.Fragment key={bi}>
                    {(b.marks ?? []).map((m, mi) => {
                      const p = interpolate(frame, [f0 + mi * 5, f0 + mi * 5 + 8], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
                      return <div key={mi} style={{position: 'absolute', left: m.x * cw, top: m.y * ch, width: m.w * cw * p, height: m.h * ch, background: 'rgba(211,72,61,0.38)', mixBlendMode: 'multiply', borderRadius: 4 * safe.u}} />;
                    })}
                    {b.click ? <Cursor at={b.click} start={f0 + 3} cw={cw} ch={ch} u={safe.u / z} /> : null}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
        {beats.map((b, i) =>
          b.label && i === active ? (
            <div key={i} style={{position: 'absolute', left: 0, right: 0, top: top + ch + 70 * safe.u, display: 'flex', justifyContent: 'center', gap: 16 * safe.u}}>
              <Tag text={b.label} color="primary" size={50} delay={Math.round(b.at * d) + 8} />
              {b.sub ? <Tag text={b.sub} color="white" size={50} delay={Math.round(b.at * d) + 13} /> : null}
            </div>
          ) : null,
        )}
      </div>
    </SceneBg>
  );
};

/** The logo-poster cursor: glides in, lands on the target and clicks (a ring pulses). Sized in screenshot pixels. */
const Cursor: React.FC<{at: {x: number; y: number}; start: number; cw: number; ch: number; u: number}> = ({at, start, cw, ch, u}) => {
  const frame = useCurrentFrame();
  const go = interpolate(frame, [start, start + 10], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const click = interpolate(frame, [start + 10, start + 22], [0, 1], clamp);
  const x = at.x * cw + (1 - go) * 150 * u;
  const y = at.y * ch + (1 - go) * 110 * u;
  const press = interpolate(frame, [start + 10, start + 13, start + 17], [1, 0.82, 1], clamp);
  return (
    <>
      {click > 0 && click < 1 ? <div style={{position: 'absolute', left: at.x * cw, top: at.y * ch, width: 120 * u * click, height: 120 * u * click, marginLeft: -60 * u * click, marginTop: -60 * u * click, borderRadius: '50%', border: `${6 * u}px solid ${colors.primary}`, opacity: 1 - click}} /> : null}
      <Icon
        name="cursor"
        height={88 * u}
        style={{position: 'absolute', left: x, top: y, transform: `translate(-18%, -6%) scale(${press})`, opacity: Math.min(1, go * 3)}}
      />
    </>
  );
};

/* ------------------------------------------------------------------------------------------------ */

type Reel = {src: string; label: string; sub?: string; trim?: number; aspect?: number};

const ReelCardView: React.FC<{reel: Reel; width: number; delay: number; tilt: number; from: 'left' | 'right'; tagSide: 'left' | 'right'}> = ({reel, width, delay, tilt, from, tagSide}) => {
  const safe = useSafe();
  const {fps} = useVideoConfig();
  const s = useSpringIn(delay, {damping: 13});
  const h = width / (reel.aspect ?? 1);
  return (
    <div style={{position: 'relative', width, height: h, transform: `translateX(${(from === 'left' ? -1 : 1) * (1 - s) * 900}px) rotate(${tilt * (0.4 + 0.6 * s)}deg)`, opacity: Math.min(1, s * 3)}}>
      <div style={{...card(safe.u, 22), width, height: h}}>
        <OffthreadVideo src={staticFile(reel.src)} muted trimBefore={Math.round((reel.trim ?? 0) * fps)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <div style={{position: 'absolute', bottom: -34 * safe.u, [tagSide]: -14 * safe.u, display: 'flex', flexDirection: 'column', alignItems: tagSide === 'left' ? 'flex-start' : 'flex-end', gap: 8 * safe.u}}>
        <Tag text={reel.label} color="primary" size={46} delay={delay + 8} tilt={tagSide === 'left' ? -2 : 2} />
        {reel.sub ? <Tag text={reel.sub} color="white" size={36} delay={delay + 13} tilt={tagSide === 'left' ? 1 : -1} /> : null}
      </div>
    </div>
  );
};

/** Two people (or one) as video cards: tossed in from opposite sides, tagged, with a joiner between them. */
export const ReelDuo: React.FC<Base & {a: Reel; b?: Reel; joiner?: string; tone?: Tone}> = ({a, b, joiner = '×', tone = 'paper'}) => {
  const safe = useSafe();
  const w = safe.w * (b ? 0.64 : 0.8);
  const hA = w / (a.aspect ?? 1);
  const hB = b ? w / (b.aspect ?? 1) : 0;
  const total = b ? hA + hB - 110 * safe.u : hA;
  const top = Math.max(0, (safe.h - total - 70 * safe.u) / 2);
  const j = useSpringIn(26, {damping: 10});
  return (
    <SceneBg tone={tone}>
      <div style={{position: 'absolute', left: safe.x, top: safe.y, width: safe.w, height: safe.h}}>
        <div style={{position: 'absolute', left: b ? 0 : (safe.w - w) / 2, top}}>
          <ReelCardView reel={a} width={w} delay={0} tilt={-3} from="left" tagSide="left" />
        </div>
        {b ? (
          <div style={{position: 'absolute', right: 0, top: top + hA - 110 * safe.u}}>
            <ReelCardView reel={b} width={w} delay={10} tilt={3} from="right" tagSide="right" />
          </div>
        ) : null}
        {b ? (
          <div style={{position: 'absolute', left: safe.w * 0.5, top: top + hA - 110 * safe.u - 70 * safe.u, transform: `translate(-50%, 0) scale(${0.4 + 0.6 * j}) rotate(${(1 - j) * 40}deg)`, opacity: Math.min(1, j * 2)}}>
            <BrandBox color="dark" depth={12 * safe.u} extrude={j} padding="0.05em 0.35em">
              <span style={{fontSize: 90 * safe.u, fontWeight: 900, fontFamily: fonts.display}}>{joiner}</span>
            </BrandBox>
          </div>
        ) : null}
      </div>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

/** App windows drop one onto another; an agent (robot icon) plugs into the stack; a badge lands. */
export const WindowStack: React.FC<Base & {windows: {label: string; icon?: string}[]; badge?: string; agent?: boolean; tone?: Tone}> = ({windows, badge, agent = true, tone = 'paper'}) => {
  const safe = useSafe();
  const n = Math.min(4, windows.length);
  const ww = safe.w * 0.74;
  const wh = Math.min(250 * safe.u, (safe.h - 220 * safe.u) / (n * 0.72 + 0.3));
  const step = wh * 0.72;
  const top0 = Math.max(0, (safe.h - (step * (n - 1) + wh) - 150 * safe.u) / 2);
  const bot = useSpringIn(8 + n * 9 + 14, {damping: 12});
  const rob = useSpringIn(8 + n * 9 + 4, {damping: 9});
  const frame = useCurrentFrame();
  return (
    <SceneBg tone={tone}>
      <div style={{position: 'absolute', left: safe.x, top: safe.y, width: safe.w, height: safe.h}}>
        {windows.slice(0, n).map((w, i) => {
          const s = useSpringIn(6 + i * 9, {damping: 13});
          const x = (safe.w - ww) / 2 + (i % 2 === 0 ? -1 : 1) * safe.w * 0.06;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: top0 + i * step, width: ww, height: wh, transform: `translateY(${(1 - s) * -900}px) rotate(${(i % 2 === 0 ? -2 : 2) * (0.4 + 0.6 * s)}deg)`, opacity: Math.min(1, s * 3), zIndex: i}}>
              <div style={{...card(safe.u, 20), width: '100%', height: '100%', boxSizing: 'border-box'}}>
                <div style={{height: 52 * safe.u, background: colors.dark, display: 'flex', alignItems: 'center', gap: 10 * safe.u, paddingLeft: 18 * safe.u}}>
                  {[colors.primary, '#F5C451', '#6BD16B'].map((c) => (
                    <div key={c} style={{width: 18 * safe.u, height: 18 * safe.u, borderRadius: '50%', background: c, border: `${2 * safe.u}px solid ${colors.white}`}} />
                  ))}
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 28 * safe.u, padding: `${14 * safe.u}px ${28 * safe.u}px`, height: `calc(100% - ${52 * safe.u}px)`}}>
                  {w.icon ? <Icon name={w.icon} height={Math.min(130 * safe.u, wh * 0.5)} /> : null}
                  <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 10 * safe.u}}>
                    <span style={{fontSize: 70 * safe.u, fontWeight: 900, letterSpacing: '-0.02em', fontFamily: fonts.display, lineHeight: 1}}>{glue(w.label)}</span>
                    <div style={{height: 14 * safe.u, width: '80%', background: '#D9D4C8', borderRadius: 7 * safe.u}} />
                    <div style={{height: 14 * safe.u, width: '56%', background: '#E6E1D5', borderRadius: 7 * safe.u}} />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        {agent ? (
          <>
            <svg width={safe.w} height={safe.h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              {windows.slice(0, n).map((_, i) => {
                const y = top0 + i * step + wh * 0.5;
                const x1 = (safe.w + ww) / 2 + (i % 2 === 0 ? -1 : 1) * safe.w * 0.06 + 14 * safe.u;
                const x2 = safe.w - 110 * safe.u;
                const p = interpolate(frame, [8 + n * 9 + 8 + i * 3, 8 + n * 9 + 18 + i * 3], [0, 1], clamp);
                return <line key={i} x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y + ((top0 + step * (n - 1) / 2 + wh / 2) - y) * p * 0.6} stroke={colors.line} strokeWidth={6 * safe.u} strokeDasharray={`${14 * safe.u} ${12 * safe.u}`} strokeLinecap="round" />;
              })}
            </svg>
            <Icon name="robot" height={190 * safe.u} style={{position: 'absolute', right: 10 * safe.u, top: top0 + (step * (n - 1)) / 2 - 20 * safe.u, transform: `scale(${0.3 + 0.7 * rob}) rotate(${(1 - rob) * -20}deg)`, opacity: Math.min(1, rob * 2)}} />
          </>
        ) : null}
        {badge ? (
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 10 * safe.u, display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - bot) * 100}px)`, opacity: Math.min(1, bot * 2)}}>
            <BrandBox color="primary" depth={14 * safe.u} extrude={bot} padding="0.14em 0.45em">
              <span style={{fontSize: 56 * safe.u, fontWeight: 900, fontFamily: fonts.display}}>{glue(badge)}</span>
            </BrandBox>
          </div>
        ) : null}
      </div>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

/** An app wireframe; badges fly in from the sides and stamp onto it one by one: "the AI added all this". */
export const AutoBadges: React.FC<Base & {app?: string; badges: string[]; title?: string; tone?: Tone}> = ({app = 'Your app', badges, title, tone = 'paper'}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const n = Math.min(4, badges.length);
  const enter = useSpringIn(0, {damping: 14});
  const cw = safe.w * 0.76;
  const ch = Math.min(safe.h - 280 * safe.u, cw * 1.05);
  const top = Math.max(0, (safe.h - ch - 120 * safe.u) / 2 - 20 * safe.u);
  const left = (safe.w - cw) / 2;
  const rowY = (i: number) => ch * (0.36 + (i * 0.52) / Math.max(1, n));
  return (
    <SceneBg tone={tone}>
      <div style={{position: 'absolute', left: safe.x, top: safe.y, width: safe.w, height: safe.h}}>
        <div style={{position: 'absolute', left, top, width: cw, height: ch, transform: `scale(${0.85 + 0.15 * enter})`, opacity: Math.min(1, enter * 2)}}>
          <div style={{...card(safe.u, 24), width: '100%', height: '100%', boxSizing: 'border-box'}}>
            <div style={{height: 70 * safe.u, background: colors.dark, display: 'flex', alignItems: 'center', paddingLeft: 24 * safe.u}}>
              <span style={{color: colors.white, fontSize: 36 * safe.u, fontWeight: 800, fontFamily: fonts.display}}>{app}</span>
            </div>
            {[0, 1, 2].map((r) => (
              <div key={r} style={{margin: `${26 * safe.u}px ${30 * safe.u}px 0`, height: 46 * safe.u, borderRadius: 10 * safe.u, background: '#ECE7DB', width: r === 2 ? '55%' : 'auto'}} />
            ))}
            <div style={{margin: `${34 * safe.u}px ${30 * safe.u}px 0`, height: 62 * safe.u, width: 220 * safe.u, borderRadius: 12 * safe.u, background: colors.dark}} />
          </div>
          {badges.slice(0, n).map((b, i) => {
            const d = 12 + i * 14;
            const s = useSpringIn(d, {damping: 11, stiffness: 190});
            const side = i % 2 === 0 ? -1 : 1;
            const stamp = interpolate(frame, [d + 6, d + 12], [0, 1], clamp);
            return (
              <div key={i} style={{position: 'absolute', left: side < 0 ? -safe.w * 0.1 : 'auto', right: side > 0 ? -safe.w * 0.1 : 'auto', top: rowY(i), transform: `translateX(${side * (1 - s) * 800}px) rotate(${side * (1 - s) * 14 + side * 2}deg) scale(${1 + 0.12 * (1 - stamp) * stamp})`, opacity: Math.min(1, s * 3), zIndex: 5}}>
                <BrandBox color={i % 2 === 0 ? 'white' : 'primary'} depth={12 * safe.u} extrude={stamp} padding="0.12em 0.4em">
                  <span style={{display: 'inline-flex', alignItems: 'center', gap: 14 * safe.u, fontSize: 46 * safe.u, fontWeight: 900, fontFamily: fonts.display, whiteSpace: 'nowrap'}}>
                    <span style={{display: 'inline-block', width: 52 * safe.u, height: 52 * safe.u, lineHeight: `${46 * safe.u}px`, textAlign: 'center', background: colors.dark, color: colors.white, borderRadius: 10 * safe.u, fontSize: 40 * safe.u}}>✓</span>
                    {glue(b)}
                  </span>
                </BrandBox>
              </div>
            );
          })}
        </div>
        {title ? (
          <div style={{position: 'absolute', left: 0, right: 0, top: top + ch + 60 * safe.u, display: 'flex', justifyContent: 'center'}}>
            <Tag text={title} color="dark" size={50} delay={12 + n * 14 + 4} />
          </div>
        ) : null}
      </div>
    </SceneBg>
  );
};

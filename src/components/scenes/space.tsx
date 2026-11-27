/**
 * Space scenes: things drawn in code that live out there. Deterministic: every value is a function
 * of useCurrentFrame() (no Math.random / Date).
 */
import React from 'react';
import {Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, glue, LOCALE} from '../../brand';
import {clamp, useSpringIn} from '../../lib/anim';
import {useSafe} from '../../lib/safe';
import {BrandBox} from '../BrandBox';
import {Base, SceneBg, Tone, TONE, fmt} from './common';

const EXTREME = Easing.bezier(0.85, 0, 0.15, 1);
const T: React.FC<{size: number; weight?: number; color?: string; children: React.ReactNode}> = ({size, weight = 800, color, children}) => (
  <span style={{fontFamily: fonts.display, fontSize: size, fontWeight: weight, color, lineHeight: 1.1, letterSpacing: '-0.01em', whiteSpace: 'nowrap'}}>{children}</span>
);

/** The probe, drawn in a 400 × 240 box: dish, bus, RTG boom, science boom, antenna mast. Unit = px of that box. */
export const Probe: React.FC<{stroke: string; fill: string; accent: string}> = ({stroke, fill, accent}) => (
  <g stroke={stroke} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round">
    {/* RTG boom with three generators (the point of the story) */}
    <line x1={250} y1={120} x2={385} y2={70} fill="none" />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={298 + i * 26} y={74 - i * 9 - 10} width={20} height={20} rx={3} fill={accent} transform={`rotate(-20 ${308 + i * 26} ${74 - i * 9})`} />
    ))}
    {/* science boom */}
    <line x1={240} y1={140} x2={300} y2={215} fill="none" />
    <circle cx={303} cy={219} r={9} fill={fill} />
    {/* bus */}
    <path d="M205 92 L252 92 L270 120 L252 148 L205 148 L187 120 Z" fill={fill} />
    {/* dish, facing back to Earth */}
    <path d="M190 40 Q120 120 190 200 Q60 150 60 120 Q60 90 190 40 Z" fill={fill} />
    <line x1={190} y1={120} x2={60} y2={120} stroke={stroke} strokeWidth={3} />
    {/* low-gain mast */}
    <line x1={228} y1={92} x2={228} y2={38} fill="none" />
    <circle cx={228} cy={34} r={6} fill={accent} />
  </g>
);

// ─────────────────────────────────────────────────────────────────────────────────────────────
/**
 * VoyagerFlight: the Voyager probe glides through a starfield (stars stream past in three parallax layers,
 * a dashed trail grows behind it) while a distance counter runs to `distance` and a years counter to `years`.
 * A badge lands at the end ("≈ 1 light day").
 */
export const VoyagerFlight: React.FC<
  Base & {distance?: number; unit?: string; years?: number; since?: string; note?: string; label?: string; tone?: Tone}
> = ({distance = 25, unit = 'bn km', years = 50, since = '1977', note = '≈ 1 light day', label = 'Voyager 1', tone = 'dark', durationInFrames}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const safe = useSafe();
  const t = TONE[tone];
  const s = (safe.isShort ? 84 : 58) * safe.u;

  // stars: three layers, faster = closer; wrap horizontally
  const stars = Array.from({length: 90}, (_, i) => {
    const layer = i % 3;
    const speed = [1.2, 2.6, 5.2][layer];
    const x0 = random(`vx${i}`) * width;
    const y = random(`vy${i}`) * height;
    const x = (((x0 - frame * speed) % width) + width) % width;
    const r = [1.6, 2.4, 3.6][layer] * safe.u * (0.7 + random(`vr${i}`) * 0.6);
    const tw = 0.55 + 0.45 * Math.sin(frame / 6 + i * 1.7);
    return {x, y, r, o: [0.45, 0.7, 1][layer] * tw};
  });

  // probe path: enters from the left, settles centre-right, then drifts with a gentle bob
  const cx = safe.x + safe.w * 0.5;
  const cy = safe.y + safe.h * 0.34;
  const enter = interpolate(frame, [0, durationInFrames * 0.35], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const px = cx + (1 - enter) * -safe.w * 0.75 + Math.sin(frame / 38) * 14 * safe.u;
  const py = cy + Math.sin(frame / 21) * 12 * safe.u - (1 - enter) * -70 * safe.u;
  const rot = -6 + Math.sin(frame / 30) * 2;
  const scale = (safe.isShort ? 1.35 : 1) * safe.u * 1.6;

  // counters
  const dist = interpolate(frame, [durationInFrames * 0.12, durationInFrames * 0.7], [0, distance], {...clamp, easing: EXTREME});
  const yrs = interpolate(frame, [durationInFrames * 0.12, durationInFrames * 0.62], [0, years], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const boxIn = useSpringIn(Math.round(durationInFrames * 0.1));
  const noteIn = useSpringIn(Math.round(durationInFrames * 0.74));
  const trail = interpolate(frame, [0, durationInFrames * 0.5], [0, 1], clamp);
  const ink = tone === 'paper' || tone === 'primary' ? colors.line : colors.white;
  const bodyFill = tone === 'paper' || tone === 'primary' ? colors.white : colors.paper;

  const row = safe.y + safe.h * 0.6;
  return (
    <div style={{position: 'absolute', inset: 0, background: colors.dark, overflow: 'hidden'}}>
      <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
        {stars.map((st, i) => (
          <circle key={i} cx={st.x} cy={st.y} r={st.r} fill={ink} opacity={st.o * 0.9} />
        ))}
        {/* dashed trail behind the probe */}
        <line
          x1={px - 150 * scale}
          y1={py + 6 * scale}
          x2={px - 150 * scale - safe.w * 0.7 * trail}
          y2={py + 6 * scale}
          stroke={colors.primary}
          strokeWidth={8 * safe.u}
          strokeDasharray={`${26 * safe.u} ${22 * safe.u}`}
          strokeLinecap="round"
          opacity={0.9}
        />
        <g transform={`translate(${px} ${py}) rotate(${rot}) scale(${scale}) translate(-200 -120)`}>
          <Probe stroke={colors.line} fill={bodyFill} accent={colors.primary} />
        </g>
      </svg>

      {/* label above the probe */}
      <div style={{position: 'absolute', left: px, top: py - 150 * scale * 0.9, transform: 'translate(-50%, -100%)', opacity: boxIn}}>
        <BrandBox color="white" depth={8 * safe.u} stroke={5 * safe.u}>
          <T size={s * 0.7} weight={900}>{glue(label)} · {since}</T>
        </BrandBox>
      </div>

      {/* counters */}
      <div style={{position: 'absolute', left: safe.x, width: safe.w, top: row, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 * safe.u}}>
        <div style={{transform: `translateY(${(1 - boxIn) * 60}px)`, opacity: boxIn}}>
          <BrandBox color="primary" depth={18 * safe.u}>
            <T size={s * 1.5} weight={900}>{glue(`${fmt(dist, distance % 1 ? 1 : 0, LOCALE)} ${unit}`)}</T>
          </BrandBox>
        </div>
        <div style={{display: 'flex', gap: 18 * safe.u, alignItems: 'center', opacity: boxIn}}>
          <BrandBox color="white" depth={10 * safe.u} stroke={5 * safe.u}>
            <T size={s * 0.8} weight={900}>{glue(`${Math.round(yrs)} rokov`)}</T>
          </BrandBox>
          <div style={{transform: `scale(${noteIn})`, transformOrigin: 'left center', opacity: noteIn}}>
            <BrandBox color="dark" depth={10 * safe.u} stroke={5 * safe.u}>
              <T size={s * 0.8} weight={900} color={colors.white}>{glue(note)}</T>
            </BrandBox>
          </div>
        </div>
      </div>
    </div>
  );
};

export const SPACE_SCENES = {VoyagerFlight};

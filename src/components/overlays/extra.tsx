/**
 * More on-face overlays (single speaker). Same rules as index.tsx: placed in the free band above the head by
 * OverlayFrame, built from BrandBox + the 2026 icons, deterministic. Document changes in references/components.md.
 */
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {colors, edge, fonts, glue, hardShadow} from '../../brand';
import {clamp, useExit, useProgress, useSpringIn} from '../../lib/anim';
import {useSafe} from '../../lib/safe';
import {Icon} from '../Icon';
import {BoxColor, BrandBox} from '../BrandBox';
import {Anchor, Base, DropIn, Pos} from './shared';

/** One big 3D icon on a paper sticker that drops in and lands with a tilt, plus an optional short label. "a cloud", "a chip", "an AI". */
export const IconBurst: React.FC<Base & {icon: string; text?: string; color?: BoxColor; position?: Pos}> = ({icon, text, color = 'white', position = 'top', durationInFrames}) => {
  const safe = useSafe();
  const wob = Math.sin(useCurrentFrame() / 9) * 1.5;
  return (
    <Anchor position={position}>
      <DropIn durationInFrames={durationInFrames} style={{rotate: `${-5 + wob}deg`}}>
        {(ex) => (
          <BrandBox color={color} extrude={ex} depth={20 * safe.u} padding={`${14 * safe.u}px ${30 * safe.u}px`}>
            <Icon name={icon} height={(text ? 190 : 230) * safe.u} />
          </BrandBox>
        )}
      </DropIn>
      {text ? (
        <DropIn durationInFrames={durationInFrames} delay={7}>
          {(ex) => (
            <BrandBox color="primary" extrude={ex} depth={12 * safe.u} stroke={5 * safe.u}>
              <span style={{fontSize: 52 * safe.u, fontWeight: 900}}>{glue(text)}</span>
            </BrandBox>
          )}
        </DropIn>
      ) : null}
    </Anchor>
  );
};

/** News tape: a black band tilted a few degrees, a red tag ("NOVINKA") and a text marquee. For a fresh announcement or a headline. */
export const NewsTicker: React.FC<Base & {text: string; tag?: string; position?: Pos}> = ({text, tag = 'NOVINKA', position = 'top', durationInFrames}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const s = useSpringIn(0, {damping: 16});
  const exit = useExit(durationInFrames);
  const h = 108 * safe.u;
  const run = `${glue(text)}   ·   `.repeat(8);
  const pxPerFrame = 5 * safe.u;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: safe.anchorY(position), left: -40 * safe.u, width: safe.width + 80 * safe.u, height: h, transform: `rotate(-2.5deg) translateX(${(1 - s) * -110}%)`, opacity: exit, transformOrigin: 'center'}}>
        <div style={{position: 'absolute', inset: 0, background: colors.dark, border: edge(6 * safe.u), boxShadow: hardShadow(14 * safe.u), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
          <div style={{whiteSpace: 'nowrap', fontFamily: fonts.display, fontWeight: 900, fontSize: h * 0.46, color: colors.white, transform: `translateX(${-((frame * pxPerFrame) % (safe.width * 0.8)) + h * 4.4}px)`}}>{run}</div>
        </div>
        <div style={{position: 'absolute', left: safe.x, top: -10 * safe.u, bottom: -10 * safe.u, background: colors.primary, border: edge(6 * safe.u), padding: `0 ${26 * safe.u}px`, display: 'flex', alignItems: 'center', fontFamily: fonts.display, fontWeight: 900, fontSize: h * 0.46, letterSpacing: '0.04em'}}>{tag}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Speech bubble with a tail for quoting someone ("AI is overhyped"), plus a name tag. Not a transcript of the captions: pick the sharpest ≤ 8 words. */
export const QuoteBubble: React.FC<Base & {text: string; who?: string; side?: 'left' | 'right'; position?: Pos}> = ({text, who, side = 'left', position = 'top', durationInFrames}) => {
  const safe = useSafe();
  const t = 20 * safe.u;
  return (
    <Anchor position={position} align={side === 'left' ? 'flex-start' : 'flex-end'} gap={14}>
      <DropIn durationInFrames={durationInFrames} style={{margin: `0 ${24 * safe.u}px`}}>
        {(ex) => (
          <div style={{position: 'relative', maxWidth: safe.w - 60 * safe.u}}>
            <BrandBox color="white" extrude={ex} depth={18 * safe.u} padding={`${14 * safe.u}px ${30 * safe.u}px`}>
              <span style={{fontSize: 64 * safe.u, fontWeight: 900, lineHeight: 1.08}}>“{glue(text)}”</span>
            </BrandBox>
            <svg width={t * 2.4} height={t * 2} viewBox="0 0 48 40" style={{position: 'absolute', top: '100%', [side]: 36 * safe.u, marginTop: -6 * safe.u, transform: side === 'right' ? 'scaleX(-1)' : undefined}}>
              <path d="M2 0 L2 38 L40 0" fill={colors.white} stroke={colors.line} strokeWidth="5" strokeLinejoin="round" />
              <path d="M5 0 H38" stroke={colors.white} strokeWidth="8" />
            </svg>
          </div>
        )}
      </DropIn>
      {who ? (
        <DropIn durationInFrames={durationInFrames} delay={8} style={{margin: `${18 * safe.u}px ${30 * safe.u}px 0`}}>
          {(ex) => (
            <BrandBox color="primary" extrude={ex} depth={10 * safe.u} stroke={5 * safe.u}>
              <span style={{fontSize: 38 * safe.u, fontWeight: 900}}>{who}</span>
            </BrandBox>
          )}
        </DropIn>
      ) : null}
    </Anchor>
  );
};

/** A bar that fills to a value with a label and a counting percent: risk, battery, hype, trust. `value` 0–100. */
export const MeterBar: React.FC<Base & {label: string; value: number; suffix?: string; color?: BoxColor; position?: Pos}> = ({label, value, suffix = ' %', color = 'primary', position = 'top', durationInFrames}) => {
  const safe = useSafe();
  const p = useProgress(6, Math.max(14, Math.min(34, durationInFrames * 0.45)));
  const w = safe.w * 0.9;
  return (
    <Anchor position={position} gap={14}>
      <DropIn durationInFrames={durationInFrames}>
        {(ex) => (
          <BrandBox color="dark" extrude={ex} depth={14 * safe.u} stroke={5 * safe.u}>
            <span style={{fontSize: 48 * safe.u, fontWeight: 900}}>{glue(label)}</span>
          </BrandBox>
        )}
      </DropIn>
      <DropIn durationInFrames={durationInFrames} delay={4}>
        {(ex) => (
          <BrandBox color="white" extrude={ex} depth={14 * safe.u} padding={0} style={{width: w}}>
            <div style={{position: 'relative', height: 96 * safe.u, overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${value * p}%`, background: color === 'dark' ? colors.line : colors.primary, borderRight: edge(6 * safe.u)}} />
              <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: fonts.display, fontWeight: 900, fontSize: 64 * safe.u, fontVariantNumeric: 'tabular-nums', color: colors.line, WebkitTextStroke: `${6 * safe.u}px ${colors.white}`, paintOrder: 'stroke fill'}}>
                {Math.round(value * p)}
                {suffix}
              </div>
            </div>
          </BrandBox>
        )}
      </DropIn>
    </Anchor>
  );
};

/** A label box with a thick hand-drawn-style arrow pointing left, right or down at the thing being said (a device, a number elsewhere in the picture). */
export const Pointer: React.FC<Base & {text: string; to?: 'left' | 'right' | 'down'; color?: BoxColor; position?: Pos}> = ({text, to = 'down', color = 'primary', position = 'top', durationInFrames}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [4, 16], [0, 1], clamp);
  const bob = Math.sin(Math.floor(frame / 2) / 4) * 8 * safe.u;
  const A = 150 * safe.u;
  const arrow = (
    <svg width={A} height={A} viewBox="0 0 100 100" style={{overflow: 'visible', transform: `translate(${to === 'down' ? 0 : (to === 'left' ? -1 : 1) * bob}px, ${to === 'down' ? bob : 0}px)`}}>
      {to === 'down' ? (
        <>
          <path d="M50 4 L50 86 M22 58 L50 90 L78 58" fill="none" stroke={colors.line} strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
          <path d="M50 4 L50 86 M22 58 L50 90 L78 58" fill="none" stroke={colors.primary} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
        </>
      ) : (
        <g transform={to === 'left' ? 'scale(-1 1) translate(-100 0)' : undefined}>
          <path d="M4 50 L86 50 M58 22 L90 50 L58 78" fill="none" stroke={colors.line} strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
          <path d="M4 50 L86 50 M58 22 L90 50 L58 78" fill="none" stroke={colors.primary} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
        </g>
      )}
    </svg>
  );
  const label = (
    <DropIn durationInFrames={durationInFrames}>
      {(ex) => (
        <BrandBox color={color} extrude={ex} depth={16 * safe.u}>
          <span style={{fontSize: 70 * safe.u, fontWeight: 900}}>{glue(text)}</span>
        </BrandBox>
      )}
    </DropIn>
  );
  const exit = useExit(durationInFrames);
  return (
    <Anchor position={position} gap={6}>
      <div style={{display: 'flex', flexDirection: to === 'down' ? 'column' : 'row', alignItems: 'center', gap: 10 * safe.u, opacity: exit}}>
        {to === 'left' ? arrow : null}
        {label}
        {to === 'right' ? arrow : null}
        {to === 'down' ? arrow : null}
      </div>
    </Anchor>
  );
};

export const EXTRA_OVERLAYS: Record<string, React.FC<any>> = {IconBurst, NewsTicker, QuoteBubble, MeterBar, Pointer}; // eslint-disable-line @typescript-eslint/no-explicit-any

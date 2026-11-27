/**
 * Split-screen overlays: graphics for the stacked two-speaker layout. They live ON THE SEAM between the two
 * halves (and in the outer corners), so both people stay visible. OverlayFrame renders them in split-screen
 * stretches (the on-face overlays are skipped there) and passes `speaker` ('top' | 'bottom') = who is talking.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, fonts, glue} from '../../brand';
import {useExit, useSpringIn} from '../../lib/anim';
import {useSafe} from '../../lib/safe';
import {Icon} from '../Icon';
import {BrandBox} from '../BrandBox';
import {Base, DropIn} from './shared';
import {GROWN_SAMPLES} from '../grown';

const GROWN_SPLIT = GROWN_SAMPLES.filter((g) => g.kind === 'split').map((g) => g.name);

type Speaker = 'top' | 'bottom';

/** Box centred on the seam: a brand box that straddles the line between the two people. */
const OnSeam: React.FC<{children: React.ReactNode; dy?: number}> = ({children, dy = 0}) => {
  const {height} = useVideoConfig();
  const safe = useSafe();
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: height / 2 + dy * safe.u, left: safe.x, width: safe.w, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>{children}</div>
    </AbsoluteFill>
  );
};

/** "A vs B": two name chips either side of a red VS block on the seam. The talking one is red, the other white. */
export const VsSeam: React.FC<Base & {left: string; right: string; vs?: string; speaker?: Speaker}> = ({left, right, vs = 'VS', speaker, durationInFrames}) => {
  const safe = useSafe();
  const l = useSpringIn(0);
  const r = useSpringIn(3);
  const m = useSpringIn(7, {damping: 9, stiffness: 220});
  const exit = useExit(durationInFrames);
  const size = 54 * safe.u;
  return (
    <OnSeam>
      <div style={{display: 'flex', alignItems: 'center', gap: 14 * safe.u, opacity: exit}}>
        <div style={{transform: `translateX(${(1 - l) * -120}%)`}}>
          <BrandBox color={speaker === 'top' ? 'primary' : 'white'} extrude={l} depth={14 * safe.u} stroke={5 * safe.u}>
            <span style={{fontSize: size, fontWeight: 900}}>{glue(left)}</span>
          </BrandBox>
        </div>
        <div style={{transform: `scale(${m}) rotate(${-6 * m}deg)`}}>
          <BrandBox color="dark" extrude={m} depth={14 * safe.u} stroke={5 * safe.u}>
            <span style={{fontSize: size * 0.9, fontWeight: 900}}>{vs}</span>
          </BrandBox>
        </div>
        <div style={{transform: `translateX(${(1 - r) * 120}%)`}}>
          <BrandBox color={speaker === 'bottom' ? 'primary' : 'white'} extrude={r} depth={14 * safe.u} stroke={5 * safe.u}>
            <span style={{fontSize: size, fontWeight: 900}}>{glue(right)}</span>
          </BrandBox>
        </div>
      </div>
    </OnSeam>
  );
};

/** A tape across the whole seam: black band, optional 3D icon and a scrolling topic ("Topic: chip prices"). Covers almost nothing, and it names the subject. */
export const SeamTicker: React.FC<Base & {text: string; icon?: string}> = ({text, icon, durationInFrames}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const {width} = useVideoConfig();
  const s = useSpringIn(0, {damping: 18});
  const exit = useExit(durationInFrames);
  const h = 92 * safe.u;
  const run = `${glue(text)}   ·   `.repeat(8);
  return (
    <OnSeam>
      <div style={{position: 'relative', width, height: h, marginLeft: -safe.x, transform: `scaleX(${s})`, opacity: exit}}>
        <div style={{position: 'absolute', inset: 0, background: colors.dark, borderTop: `${5 * safe.u}px solid ${colors.white}`, borderBottom: `${5 * safe.u}px solid ${colors.white}`, overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
          <div style={{whiteSpace: 'nowrap', fontFamily: fonts.display, fontWeight: 900, fontSize: h * 0.5, color: colors.white, paddingLeft: icon ? h * 1.5 : 0, transform: `translateX(${-((frame * 4 * safe.u) % (width * 0.7))}px)`}}>{run}</div>
        </div>
        {icon ? (
          <div style={{position: 'absolute', left: safe.x, top: -h * 0.45}}>
            <Icon name={icon} height={h * 1.5} />
          </div>
        ) : null}
        <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 16 * safe.u, background: colors.primary}} />
      </div>
    </OnSeam>
  );
};

/** Name plates on the seam, one at each outer side: the talking person's plate is red and lifts, the listener's is white. Use once per split-screen, at its start. */
export const NameTags: React.FC<Base & {top: string; bottom: string; speaker?: Speaker}> = ({top, bottom, speaker, durationInFrames}) => {
  const safe = useSafe();
  const a = useSpringIn(0);
  const b = useSpringIn(4);
  const exit = useExit(durationInFrames);
  const size = 44 * safe.u;
  const plate = (name: string, active: boolean, s: number, up: boolean) => (
    <div style={{transform: `translateX(${(1 - s) * (up ? -130 : 130)}%) translateY(${up ? (active ? -6 : 0) : active ? 6 : 0}px)`}}>
      <BrandBox color={active ? 'primary' : 'white'} extrude={s} depth={(active ? 14 : 8) * safe.u} stroke={5 * safe.u}>
        <span style={{fontSize: size, fontWeight: 900}}>{name}</span>
      </BrandBox>
    </div>
  );
  return (
    <OnSeam>
      <div style={{width: safe.w, display: 'flex', flexDirection: 'column', gap: 22 * safe.u, opacity: exit}}>
        <div style={{alignSelf: 'flex-start', marginBottom: 14 * safe.u}}>{plate(top, speaker === 'top', a, true)}</div>
        <div style={{alignSelf: 'flex-end'}}>{plate(bottom, speaker === 'bottom', b, false)}</div>
      </div>
    </OnSeam>
  );
};

/** One compact word or number on the seam (a tilted-free KeywordPop sized for the seam). */
export const SeamBadge: React.FC<Base & {text: string; sub?: string; color?: 'primary' | 'white' | 'dark'}> = ({text, sub, color = 'primary', durationInFrames}) => {
  const safe = useSafe();
  return (
    <OnSeam>
      <div style={{display: 'flex', alignItems: 'center', gap: 16 * safe.u}}>
        <DropIn durationInFrames={durationInFrames}>
          {(ex) => (
            <BrandBox color={color} extrude={ex} depth={16 * safe.u}>
              <span style={{fontSize: 70 * safe.u, fontWeight: 900}}>{glue(text)}</span>
            </BrandBox>
          )}
        </DropIn>
        {sub ? (
          <DropIn durationInFrames={durationInFrames} delay={6}>
            {(ex) => (
              <BrandBox color="white" extrude={ex} depth={10 * safe.u} stroke={5 * safe.u}>
                <span style={{fontSize: 36 * safe.u, fontWeight: 800}}>{glue(sub)}</span>
              </BrandBox>
            )}
          </DropIn>
        ) : null}
      </div>
    </OnSeam>
  );
};

export const SPLIT_OVERLAYS: Record<string, React.FC<any>> = {VsSeam, SeamTicker, NameTags, SeamBadge}; // eslint-disable-line @typescript-eslint/no-explicit-any
/** Overlay names that OverlayFrame draws on the seam during split-screen (everything else is skipped there). */
export const SEAM_OVERLAY_NAMES = new Set([...Object.keys(SPLIT_OVERLAYS), ...GROWN_SPLIT]);

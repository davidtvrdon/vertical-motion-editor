import React, {useContext} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {colors, dropShadow, fonts} from '../brand';
import {clamp} from '../lib/anim';
import type {Cut, Look} from '../types';
import {FootageLook, SceneLook} from './Look';
import {InsetOverride, useSafe} from '../lib/safe';
import {SceneBg, SCENES} from './scenes';
import {RAW_SCENES} from './scenes/media';
import {BackdropContext, BrandContext, brandTone} from './scenes/common';
import {PosterIconsContext} from './scenes/poster';

const IN = 8;
const OUT = 6;

/** Collage colour system: map luminance onto two brand colours (like After Effects' Tint). */
const TintFilter: React.FC<{id: string; mode: 'duo' | 'primary'}> = ({id, mode}) => {
  // darks → the dark colour, highlights → paper ('duo') or the primary colour ('primary')
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const hi = rgb(mode === 'duo' ? colors.paper : colors.primary);
  const lo = rgb(colors.dark);
  return (
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <filter id={id} colorInterpolationFilters="sRGB">
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={`${lo[0]} ${hi[0]}`} />
          <feFuncG type="table" tableValues={`${lo[1]} ${hi[1]}`} />
          <feFuncB type="table" tableValues={`${lo[2]} ${hi[2]}`} />
        </feComponentTransfer>
      </filter>
    </svg>
  );
};

const Media: React.FC<{cut: Cut; durationInFrames: number}> = ({cut, durationInFrames}) => {
  const brand = useContext(BrandContext);
  const tintId = `t${React.useId().replace(/:/g, '')}`;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames);
  const motion = cut.motion ?? (cut.type === 'image' ? 'in' : 'none');
  const move =
    motion === 'in'
      ? `scale(${1 + 0.12 * p})`
      : motion === 'out'
        ? `scale(${1.12 - 0.12 * p})`
        : motion === 'left'
          ? `scale(1.15) translateX(${4 - 8 * p}%)`
          : motion === 'right'
            ? `scale(1.15) translateX(${-4 + 8 * p}%)`
            : 'none';

  if (cut.type === 'scene') {
    const Scene = SCENES[cut.scene ?? ''];
    if (!Scene) {
      return (
        <AbsoluteFill style={{background: colors.primary, color: colors.line, fontSize: 60, padding: 80}}>
          Unknown scene: {cut.scene}
        </AbsoluteFill>
      );
    }
    return (
      <BackdropContext.Provider value={cut.bg}>
        <PosterIconsContext.Provider value={{icons: cut.icons, seed: Math.round(cut.start * 3)}}>
          <Scene {...(cut.props ?? {})} {...(brand ? {tone: brandTone((cut.props as {tone?: string} | undefined)?.tone)} : {})} durationInFrames={durationInFrames} />
        </PosterIconsContext.Provider>
      </BackdropContext.Provider>
    );
  }
  if (!cut.src) {
    return <AbsoluteFill style={{background: colors.line}} />;
  }
  const panX = cut.pan ? (cut.pan[0] + (cut.pan[1] - cut.pan[0]) * Easing.inOut(Easing.cubic)(Math.min(1, p))) * 100 : undefined;
  const style: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', objectPosition: panX != null ? `${panX}% 50%` : undefined, transform: move, filter: [cut.tint ? `url(#${tintId})` : '', cut.brightness ? `brightness(${cut.brightness}) contrast(1.08)` : ''].filter(Boolean).join(' ') || undefined};
  const tint = cut.tint ? <TintFilter id={tintId} mode={cut.tint} /> : null;
  if (cut.fit === 'contain') {
    const poster = cut.bg === 'poster'; // poster look: keep the card above the caption band
    const inner: React.CSSProperties = {maxWidth: '88%', maxHeight: poster ? '47%' : '70%', objectFit: 'contain', transform: move, filter: dropShadow(16)};
    return (
      <BackdropContext.Provider value={cut.bg}>
        <PosterIconsContext.Provider value={{icons: cut.icons, seed: Math.round(cut.start * 3)}}>
          <SceneBg tone="paper">
            <AbsoluteFill style={{alignItems: 'center', justifyContent: poster ? 'flex-start' : 'center', paddingTop: poster ? '17%' : 0}}>
              {cut.type === 'image' ? (
                <Img src={staticFile(cut.src)} style={inner} />
              ) : (
                <OffthreadVideo src={staticFile(cut.src)} muted trimBefore={Math.round((cut.trim ?? 0) * fps)} playbackRate={cut.rate ?? 1} style={inner} />
              )}
            </AbsoluteFill>
          </SceneBg>
        </PosterIconsContext.Provider>
      </BackdropContext.Provider>
    );
  }
  if (cut.type === 'image') {
    return (
      <AbsoluteFill style={{background: colors.line, overflow: 'hidden'}}>
        {tint}
        <Img src={staticFile(cut.src)} style={style} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{background: colors.line, overflow: 'hidden'}}>
      {tint}
      <OffthreadVideo
        src={staticFile(cut.src)}
        muted
        trimBefore={Math.round((cut.trim ?? 0) * fps)}
        playbackRate={cut.rate ?? 1}
        style={style}
      />
    </AbsoluteFill>
  );
};

/**
 * "Zdroj: …" tag. Lives inside the cut's own wrapper, so a whip/slide/box carries it with the picture (a tag drawn
 * above everything would sit on the next shot while the wipe is still running). Scenes: bottom of the scene area,
 * just above the caption band. Footage / images: top right of the safe area, away from the logo (top left) and
 * the captions (bottom).
 */
const SourceTag: React.FC<{text: string; scene: boolean}> = ({text, scene}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const o = interpolate(frame, [4, 10], [0, 1], clamp);
  const size = (safe.isShort ? 30 : 24) * safe.u;
  const pos: React.CSSProperties = scene ? {left: safe.x, bottom: safe.height - safe.y - safe.h} : {right: safe.width - safe.x - safe.w, top: safe.y};
  return (
    <div style={{position: 'absolute', ...pos, opacity: o, maxWidth: safe.w * 0.8}}>
      <span
        style={{
          display: 'inline-block',
          background: 'rgba(17,17,17,0.88)',
          color: colors.white,
          fontFamily: fonts.body,
          fontWeight: 600,
          fontSize: size,
          lineHeight: 1.2,
          padding: `${0.25 * size}px ${0.5 * size}px`,
          letterSpacing: '0.01em',
        }}
      >
        Zdroj: {text}
      </span>
    </div>
  );
};

/** Scenes keep the caption band (bottom of the safe area) free, so captions never collide with graphics. */
const CaptionBand: React.FC<{on?: boolean; children: React.ReactNode}> = ({on, children}) => {
  const safe = useSafe();
  if (!on) return <>{children}</>;
  const band = safe.isShort ? safe.h * 0.035 + 190 * safe.u : 110 * safe.u;
  return <InsetOverride insets={{bottom: safe.insets.bottom + band}}>{children}</InsetOverride>;
};

/** A full-frame insert that covers the talking head (b-roll clip, image or animated scene). */
export const Cutaway: React.FC<{cut: Cut; durationInFrames: number; look?: Required<Look> | null; captionBand?: boolean}> = ({cut, durationInFrames, look, captionBand}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = cut.transition ?? 'cut';
  const inP = interpolate(frame, [0, IN], [0, 1], {...clamp, easing: Easing.bezier(0.05, 0.9, 0.1, 1)});
  const outP = interpolate(frame, [durationInFrames - OUT, durationInFrames], [0, 1], {...clamp, easing: Easing.bezier(0.9, 0, 0.95, 0.1)});

  let wrap: React.CSSProperties = {};
  let flash = 0;
  let squares = -1;
  if (t === 'whip') {
    const x = (1 - inP) * 100 - outP * 100;
    const blur = Math.abs((1 - inP) + outP) > 0.02 ? 18 * Math.max(1 - inP, outP) : 0;
    wrap = {transform: `translateX(${x}%)`, filter: blur ? `blur(${blur}px)` : undefined};
  } else if (t === 'slide') {
    wrap = {transform: `translateY(${(1 - inP) * 100}%)`};
  } else if (t === 'zoom') {
    wrap = {transform: `scale(${1.35 - 0.35 * inP + 0.2 * outP})`, opacity: Math.min(inP * 1.5, 1 - outP)};
  } else if (t === 'flash') {
    flash = interpolate(frame, [0, 5], [1, 0], clamp);
  } else if (t === 'iris') {
    // circle opens from the centre (and closes at the end): the "click" reveal
    const r = Math.max(1 - inP, outP);
    wrap = {clipPath: `circle(${(1 - r) * 78}% at 50% 50%)`};
  } else if (t === 'dip') {
    flash = -interpolate(frame, [0, 4], [0.55, 0], clamp);
  } else if (t === 'dots') {
    // halftone wipe (2026): a grid of dots swells until it fills the frame, and shrinks away again on the way out.
    // Own timing (slower than the other transitions) so the dots are actually seen.
    const kin = interpolate(frame, [0, 13], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
    const kout = interpolate(frame, [durationInFrames - 9, durationInFrames], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
    const k = Math.min(kin, 1 - kout);
    if (k < 0.995) {
      const pitch = 64 * (Math.min(width, height) / 1080);
      const r = Math.max(0, k) * pitch * 0.76;
      const mask = `radial-gradient(circle at center, #000 ${r}px, transparent ${r + 1.2}px)`;
      wrap = {WebkitMaskImage: mask, maskImage: mask, WebkitMaskSize: `${pitch}px ${pitch}px`, maskSize: `${pitch}px ${pitch}px`};
    }
  } else if (t === 'squares') {
    // growing squares: a square grows out of the bottom-left corner until it covers the frame, with two outline
    // squares (primary, secondary) running just ahead of its edge; reversed on the way out.
    const kin = interpolate(frame, [0, 12], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
    const kout = interpolate(frame, [durationInFrames - 8, durationInFrames], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
    const k = Math.min(kin, 1 - kout);
    if (k < 0.999) {
      const side = Math.hypot(width, height) * 1.02 * k;
      wrap = {clipPath: `inset(${Math.max(0, height - side)}px ${Math.max(0, width - side)}px 0 0)`};
      squares = side;
    }
  } else if (t === 'box') {
    const inset = (1 - inP) * 42;
    const outInset = outP * 42;
    const i = Math.max(inset, outInset);
    wrap = {clipPath: `inset(${i}% ${i}% ${i}% ${i}% round ${i > 0.5 ? 12 : 0}px)`};
  }

  return (
    <AbsoluteFill>
      <AbsoluteFill style={wrap}>
        {cut.raw || (cut.type === 'scene' && RAW_SCENES.has(cut.scene ?? '')) ? (
          <CaptionBand on={captionBand && cut.type === 'scene'}>
            <Media cut={cut} durationInFrames={durationInFrames} />
          </CaptionBand>
        ) : look && cut.type === 'scene' ? (
          <SceneLook look={look}>
            <CaptionBand on={captionBand}>
              <Media cut={cut} durationInFrames={durationInFrames} />
            </CaptionBand>
          </SceneLook>
        ) : look ? (
          <FootageLook look={look}>
            <Media cut={cut} durationInFrames={durationInFrames} />
          </FootageLook>
        ) : (
          <CaptionBand on={captionBand && cut.type === 'scene'}>
            <Media cut={cut} durationInFrames={durationInFrames} />
          </CaptionBand>
        )}
        {cut.source ? (
          <CaptionBand on={captionBand && cut.type === 'scene'}>
            <SourceTag text={cut.source} scene={cut.type === 'scene'} />
          </CaptionBand>
        ) : null}
      </AbsoluteFill>
      {squares >= 0
        ? [1.12, 1.26].map((k, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 0,
                bottom: 0,
                width: squares * k,
                height: squares * k,
                boxSizing: 'border-box',
                border: `${10 * (Math.min(width, height) / 1080)}px solid ${i === 0 ? colors.primary : colors.secondary}`,
                pointerEvents: 'none',
              }}
            />
          ))
        : null}
      {flash > 0 ? <AbsoluteFill style={{background: 'white', opacity: flash}} /> : null}
      {flash < 0 ? <AbsoluteFill style={{background: 'black', opacity: -flash}} /> : null}
    </AbsoluteFill>
  );
};

/**
 * 2026 poster look: the beige dotted sheet and the 3D isometric icons from the brand logo poster
 * (code-drawn, theme-coloured icons from src/components/Icon.tsx).
 *
 *  - `Poster`   backdrop layer ("poster"): drifting dot lattice + icons floating, bobbing and tilting at the edges.
 *  - `Icon3D`   one icon as an image (height-based).
 *  - `PosterIconsContext`  which icons the backdrop floats (per cut: `cut.icons`) and a seed so cuts differ.
 */
import React, {createContext} from 'react';
import {AbsoluteFill, Img, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon} from '../Icon';

export type PosterIcons = {icons?: string[]; seed?: number; /** slot indexes to leave empty (e.g. 0 = top-left, where the channel logo sits) */ skip?: number[]};
export const PosterIconsContext = createContext<PosterIcons>({});

/** Names: see ICON_NAMES in src/components/Icon.tsx. */
export const DEFAULT_ICONS = ['robot', 'chip', 'server', 'terminal', 'cloud', 'wifi', 'laptop', 'mic', 'phone', 'headphones'];

export const Icon3D: React.FC<{name: string; size: number; style?: React.CSSProperties}> = ({name, size, style}) => (
  <Icon name={name} height={size} style={style} />
);

// Where the icons float: mostly the margins, so scene content in the middle stays readable. [x, y] as fractions of the frame.
const SLOTS: [number, number][] = [
  [0.13, 0.075],
  [0.87, 0.105],
  [0.075, 0.3],
  [0.93, 0.34],
  [0.08, 0.5],
  [0.92, 0.52],
  [0.13, 0.87],
  [0.88, 0.85],
  [0.36, 0.95],
  [0.65, 0.955],
];
// NB: nothing floats between ~0.60 and ~0.78 of the height on shorts: that is where the captions sit.

export const Poster: React.FC<{bg: string; fg: string; dark: boolean}> = ({fg, dark}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const {icons = DEFAULT_ICONS, seed = 0, skip = []} = React.useContext(PosterIconsContext);
  const u = Math.min(width, height) / 1080;
  const t = frame / fps;
  const gap = 54 * u;
  const dot = dark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.17)';
  const list = icons.length ? icons : DEFAULT_ICONS;
  // fewer slots on 16:9
  const slots = width > height ? SLOTS.filter((_, i) => i % 2 === 0).map(([x, y]) => [x, 0.1 + y * 0.8] as [number, number]) : SLOTS;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, ${dot} ${3.2 * u}px, transparent ${4.4 * u}px)`,
          backgroundSize: `${gap}px ${gap}px`,
          backgroundPosition: `${frame * 0.45 * u}px ${frame * 0.3 * u}px`,
        }}
      />
      {slots.map(([sx, sy], i) => {
        if (skip.includes(i)) return null;
        const r = (k: string) => random(`poster-${seed}-${i}-${k}`);
        const name = list[(i + seed) % list.length];
        const size = (0.15 + r('s') * 0.06) * Math.min(width, height) * (width > height ? 1.6 : 1);
        const phase = r('p') * Math.PI * 2;
        const pop = spring({frame: frame - i * 3, fps, config: {damping: 10, stiffness: 140, mass: 0.8}});
        const bob = Math.sin(t * 1.15 + phase) * 0.012 * height;
        const sway = Math.sin(t * 0.55 + phase) * 0.012 * width;
        const rot = (r('r') - 0.5) * 34 + Math.sin(t * 0.9 + phase) * 6;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: sx * width,
              top: sy * height,
              transform: `translate(-50%, -50%) translate(${sway}px, ${bob}px) rotate(${rot}deg) scale(${pop})`,
              opacity: 0.96,
              filter: dark ? 'none' : `drop-shadow(0 ${6 * u}px 0 ${fg === '#000000' ? 'rgba(0,0,0,0.06)' : 'transparent'})`,
            }}
          >
            <Icon3D name={name} size={size} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

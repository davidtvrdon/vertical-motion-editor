import React from 'react';
import {colors, theme} from '../brand';

/**
 * Flat "3D" icons drawn in code: a face in white or the primary colour, outlined in the theme's line colour, with an
 * offset extrusion behind it (none for the soft style). They follow the active theme, so they always match your brand.
 * Used by the icon scenes (IconFlow, IconStat), the IconPop / IconBurst overlays and the `icons`, `iconfield` and
 * `poster` backdrops. Unknown names fall back to `chip`.
 */
export const ICON_NAMES = [
  'battery', 'bell', 'bulb', 'chat', 'chat-dots', 'chat-red', 'chip', 'cloud', 'cursor', 'gamepad', 'globe', 'headphones', 'heart',
  'laptop', 'logo', 'mic', 'monitor', 'phone', 'play', 'play-red', 'robot', 'server', 'terminal', 'watch', 'wifi',
] as const;
export type IconName = (typeof ICON_NAMES)[number];

type Part = {d: string; fill?: 'face' | 'accent' | 'line' | 'none'; stroke?: boolean};

// 100 × 100 artboard; shapes are kept inside 8..92 so the extrusion fits.
const P: Record<IconName, Part[]> = {
  battery: [{d: 'M12 32 h66 v36 h-66 Z'}, {d: 'M78 42 h8 v16 h-8 Z', fill: 'line'}, {d: 'M18 38 h34 v24 h-34 Z', fill: 'accent', stroke: false}],
  bell: [{d: 'M50 12 C30 12 24 30 24 46 L22 66 H78 L76 46 C76 30 70 12 50 12 Z'}, {d: 'M40 70 a10 10 0 0 0 20 0 Z', fill: 'accent'}],
  bulb: [{d: 'M50 10 C30 10 20 26 22 40 C24 52 34 58 36 66 H64 C66 58 76 52 78 40 C80 26 70 10 50 10 Z', fill: 'accent'}, {d: 'M36 70 h28 v8 h-28 Z M40 80 h20 v8 h-20 Z'}],
  chat: [{d: 'M12 18 h76 v48 h-40 l-18 16 v-16 h-18 Z'}],
  'chat-dots': [{d: 'M12 18 h76 v48 h-40 l-18 16 v-16 h-18 Z'}, {d: 'M30 42 a5 5 0 1 0 0.1 0 Z M50 42 a5 5 0 1 0 0.1 0 Z M70 42 a5 5 0 1 0 0.1 0 Z', fill: 'line', stroke: false}],
  'chat-red': [{d: 'M12 18 h76 v48 h-40 l-18 16 v-16 h-18 Z', fill: 'accent'}],
  chip: [{d: 'M24 24 h52 v52 h-52 Z'}, {d: 'M36 36 h28 v28 h-28 Z', fill: 'accent'},
    {d: 'M32 12 v12 M44 12 v12 M56 12 v12 M68 12 v12 M32 76 v12 M44 76 v12 M56 76 v12 M68 76 v12 M12 32 h12 M12 44 h12 M12 56 h12 M12 68 h12 M76 32 h12 M76 44 h12 M76 56 h12 M76 68 h12', fill: 'none'}],
  cloud: [{d: 'M26 74 C14 74 10 64 12 56 C14 46 24 42 30 44 C32 30 44 22 56 24 C68 26 74 36 74 44 C84 44 90 52 88 62 C86 70 80 74 72 74 Z', fill: 'accent'}],
  cursor: [{d: 'M24 12 L76 54 L54 58 L66 84 L56 88 L44 62 L28 76 Z', fill: 'face'}],
  gamepad: [{d: 'M14 40 C14 30 22 26 30 26 H70 C78 26 86 30 86 40 L90 66 C92 76 80 80 74 70 L66 60 H34 L26 70 C20 80 8 76 10 66 Z'}, {d: 'M30 38 v16 M22 46 h16', fill: 'none'}, {d: 'M66 40 a4 4 0 1 0 0.1 0 Z M74 48 a4 4 0 1 0 0.1 0 Z', fill: 'accent'}],
  globe: [{d: 'M50 12 a38 38 0 1 0 0.1 0 Z', fill: 'face'}, {d: 'M50 12 C34 26 34 74 50 88 C66 74 66 26 50 12 M14 50 H86 M20 32 H80 M20 68 H80', fill: 'none'}],
  headphones: [{d: 'M18 58 C18 30 32 16 50 16 C68 16 82 30 82 58', fill: 'none'}, {d: 'M12 54 h16 v30 h-16 Z M72 54 h16 v30 h-16 Z', fill: 'accent'}],
  heart: [{d: 'M50 84 L18 52 C6 40 12 18 30 18 C40 18 46 24 50 32 C54 24 60 18 70 18 C88 18 94 40 82 52 Z', fill: 'accent'}],
  laptop: [{d: 'M22 20 h56 v42 h-56 Z'}, {d: 'M28 26 h44 v30 h-44 Z', fill: 'accent', stroke: false}, {d: 'M10 66 h80 l-6 12 h-68 Z'}],
  logo: [{d: 'M14 30 h72 v40 h-72 Z', fill: 'accent'}, {d: 'M14 70 h72 l-8 10 h-72 Z', fill: 'line'}],
  mic: [{d: 'M38 12 h24 v40 a12 12 0 0 1 -24 0 Z', fill: 'accent'}, {d: 'M28 46 C28 62 38 70 50 70 C62 70 72 62 72 46 M50 70 v14 M36 86 h28', fill: 'none'}],
  monitor: [{d: 'M12 16 h76 v50 h-76 Z'}, {d: 'M18 22 h64 v38 h-64 Z', fill: 'accent', stroke: false}, {d: 'M42 66 h16 v12 h-16 Z M30 80 h40 v6 h-40 Z'}],
  phone: [{d: 'M30 10 h40 a6 6 0 0 1 6 6 v68 a6 6 0 0 1 -6 6 h-40 a6 6 0 0 1 -6 -6 v-68 a6 6 0 0 1 6 -6 Z'}, {d: 'M30 20 h40 v56 h-40 Z', fill: 'accent', stroke: false}],
  play: [{d: 'M50 12 a38 38 0 1 0 0.1 0 Z'}, {d: 'M42 34 L66 50 L42 66 Z', fill: 'line', stroke: false}],
  'play-red': [{d: 'M50 12 a38 38 0 1 0 0.1 0 Z', fill: 'accent'}, {d: 'M42 34 L66 50 L42 66 Z', fill: 'face', stroke: false}],
  robot: [{d: 'M22 32 h56 v44 h-56 Z'}, {d: 'M48 18 h4 v14 h-4 Z M50 14 a5 5 0 1 0 0.1 0 Z', fill: 'accent'}, {d: 'M36 48 a5 5 0 1 0 0.1 0 Z M64 48 a5 5 0 1 0 0.1 0 Z', fill: 'line', stroke: false}, {d: 'M38 64 h24', fill: 'none'}],
  server: [{d: 'M18 12 h64 v24 h-64 Z M18 38 h64 v24 h-64 Z M18 64 h64 v24 h-64 Z'}, {d: 'M66 22 a4 4 0 1 0 0.1 0 Z M66 48 a4 4 0 1 0 0.1 0 Z M66 74 a4 4 0 1 0 0.1 0 Z', fill: 'accent', stroke: false}, {d: 'M26 24 h24 M26 50 h24 M26 76 h24', fill: 'none'}],
  terminal: [{d: 'M10 18 h80 v64 h-80 Z'}, {d: 'M10 18 h80 v12 h-80 Z', fill: 'line'}, {d: 'M22 44 L34 54 L22 64 M40 66 h20', fill: 'none'}, {d: 'M76 22 a3 3 0 1 0 0.1 0 Z', fill: 'accent', stroke: false}],
  watch: [{d: 'M36 8 h28 v18 h-28 Z M36 74 h28 v18 h-28 Z', fill: 'line'}, {d: 'M26 24 h48 a6 6 0 0 1 6 6 v40 a6 6 0 0 1 -6 6 h-48 a6 6 0 0 1 -6 -6 v-40 a6 6 0 0 1 6 -6 Z'}, {d: 'M50 36 v16 l10 6', fill: 'none'}],
  wifi: [{d: 'M14 42 C34 22 66 22 86 42 M26 56 C40 44 60 44 74 56 M38 68 C46 62 54 62 62 68', fill: 'none'}, {d: 'M50 78 a6 6 0 1 0 0.1 0 Z', fill: 'accent', stroke: false}],
};

export const Icon: React.FC<{name: string; height: number; style?: React.CSSProperties}> = ({name, height, style}) => {
  const parts = P[(ICON_NAMES as readonly string[]).includes(name) ? (name as IconName) : 'chip'];
  const soft = theme.box.style === 'soft';
  const fillOf = (f: Part['fill']) => (f === 'accent' ? colors.primary : f === 'line' ? colors.line : f === 'none' ? 'none' : colors.white);
  const sw = soft ? 4 : 5;
  const depth = soft ? 0 : 6;
  return (
    <svg viewBox="0 0 100 100" style={{height, width: height, display: 'block', overflow: 'visible', ...(soft ? {filter: `drop-shadow(0 ${height * 0.04}px ${height * 0.06}px rgba(0,0,0,0.25))`} : {}), ...style}}>
      {depth ? (
        <g transform={`translate(${depth} ${depth})`}>
          {parts.map((p, i) => (p.fill === 'none' ? null : <path key={i} d={p.d} fill={colors.line} stroke={colors.line} strokeWidth={sw} strokeLinejoin="round" />))}
        </g>
      ) : null}
      {parts.map((p, i) => (
        <path key={i} d={p.d} fill={fillOf(p.fill)} stroke={p.stroke === false ? 'none' : colors.line} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
      ))}
    </svg>
  );
};

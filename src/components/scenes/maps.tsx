/**
 * CountryMap: a real map (Natural Earth borders via world-atlas, public domain) framed on a region,
 * in the flat brand print style: white land, black borders, the named countries turn red / get hit /
 * get ruled out exactly when they are said (`at`, seconds from the scene start). Optional routes
 * draw an arc between two countries (a delivery, a signal, a strike path).
 * Use it whenever a clip names concrete countries or regions ("Saudi Arabia, UAE and Bahrain",
 * "France, Germany… nothing close to us").
 */
import React from 'react';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoArea, geoCentroid, geoMercator, geoPath} from 'd3-geo';
import type {Feature, FeatureCollection, Geometry} from 'geojson';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';
import {colors, fonts, glue} from '../../brand';
import {clamp} from '../../lib/anim';
import {useSafe} from '../../lib/safe';
import {BrandBox} from '../BrandBox';
import {Base, SceneBg, Tone} from './common';

const EXTREME = Easing.bezier(0.85, 0, 0.15, 1);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const topo = world as any;
const COUNTRIES = (feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry, {name: string}>).features;

/** Slovak names → Natural Earth names. English names work as they are. */
const ALIAS: Record<string, string> = {
  'saudi arabia': 'Saudi Arabia', 'sae': 'United Arab Emirates', 'united arab emirates': 'United Arab Emirates',
  bahrajn: 'Bahrain', katar: 'Qatar', 'iran': 'Iran', irak: 'Iraq', kuvajt: 'Kuwait', omán: 'Oman', jemen: 'Yemen', izrael: 'Israel',
  francúzsko: 'France', nemecko: 'Germany', slovensko: 'Slovakia', česko: 'Czechia', 'austria': 'Austria', poľsko: 'Poland',
  maďarsko: 'Hungary', taliansko: 'Italy', španielsko: 'Spain', portugalsko: 'Portugal', írsko: 'Ireland', 'united kingdom': 'United Kingdom',
  holandsko: 'Netherlands', belgicko: 'Belgium', švajčiarsko: 'Switzerland', dánsko: 'Denmark', švédsko: 'Sweden', nórsko: 'Norway',
  fínsko: 'Finland', ukrajina: 'Ukraine', rumunsko: 'Romania', chorvátsko: 'Croatia', slovinsko: 'Slovenia', grécko: 'Greece',
  usa: 'United States of America', čína: 'China', japonsko: 'Japan', india: 'India', rusko: 'Russia',
};
/** [lonMin, latMin, lonMax, latMax] */
const VIEWS: Record<string, [number, number, number, number]> = {
  gulf: [36, 16, 60, 31],
  europe: [-10, 36, 30, 58],
  'central-europe': [4, 44, 26, 55],
  world: [-170, -58, 190, 80],
};

/** Centroid of the largest polygon (France's centroid would otherwise land in the Atlantic because of French Guiana). */
const mainland = (f: Feature<Geometry>): Feature<Geometry> => {
  if (f.geometry.type !== 'MultiPolygon') return f;
  const polys = f.geometry.coordinates.map((c) => ({type: 'Feature', properties: {}, geometry: {type: 'Polygon', coordinates: c}}) as Feature<Geometry>);
  return polys.reduce((a, b) => (geoArea(b) > geoArea(a) ? b : a));
};

const find = (name: string) => {
  const n = ALIAS[name.toLowerCase()] ?? name;
  return COUNTRIES.find((c) => c.properties.name.toLowerCase() === n.toLowerCase());
};

const EU27 = ['Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'Ireland', 'Italy', 'Latvia', 'Lithuania', 'Luxembourg', 'Malta', 'Netherlands', 'Poland', 'Portugal', 'Romania', 'Slovakia', 'Slovenia', 'Spain', 'Sweden'];

type Mark = {country: string; label?: string; at?: number; style?: 'highlight' | 'hit' | 'no' | 'pin'; dx?: number; dy?: number};
type Route = {from: string; to: string; at?: number; label?: string; dy?: number};

export const CountryMap: React.FC<
  Base & {view?: string | [number, number, number, number]; marks: Mark[]; routes?: Route[]; title?: string; tone?: Tone; dim?: boolean}
> = ({view = 'europe', marks: rawMarks, routes = [], title, tone = 'paper', durationInFrames}) => {
  // "EU" expands to the 27 member states; its label sits on Germany
  const marks = rawMarks.flatMap((m) =>
    /^(eú|eu)$/i.test(m.country) ? EU27.map((c) => ({...m, country: c, label: c === 'Germany' ? m.label : undefined})) : [m],
  );
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const safe = useSafe();
  const bbox = typeof view === 'string' ? VIEWS[view] ?? VIEWS.europe : view;
  const top = safe.y + (title ? 150 : 40) * safe.u;
  const proj = geoMercator().fitExtent(
    [
      [safe.x, top],
      [safe.x + safe.w, safe.y + safe.h - 20 * safe.u],
    ],
    {type: 'MultiPoint', coordinates: [[bbox[0], bbox[1]], [bbox[2], bbox[3]]]},
  );
  const path = geoPath(proj);
  const reveal = interpolate(frame, [0, 10], [0, 1], {...clamp, easing: EXTREME});
  const dark = tone === 'dark' || tone === 'secondary';
  const at = (m: {at?: number}, i: number) => (m.at != null ? m.at * fps : durationInFrames * (0.2 + (0.55 * i) / Math.max(1, marks.length)));
  const lab = (safe.isShort ? 64 : 50) * safe.u;
  const marked = new Map<string, {m: Mark; i: number}>();
  marks.forEach((m, i) => {
    const f = find(m.country);
    if (f) marked.set(f.properties.name, {m, i});
  });
  const pt = (name: string): [number, number] | null => {
    const f = find(name);
    if (!f) return null;
    const p = proj(geoCentroid(mainland(f as Feature<Geometry>)));
    return p ? [p[0], p[1]] : null;
  };
  const sw = 2.2 * safe.u;
  return (
    <SceneBg tone={tone}>
      <svg width={width} height={height} style={{position: 'absolute', inset: 0, opacity: reveal, transform: `scale(${1.04 - 0.04 * reveal})`, transformOrigin: '50% 50%'}}>
        <defs>
          <pattern id="cmHatch" width={12 * safe.u} height={12 * safe.u} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={12 * safe.u} height={12 * safe.u} fill={colors.dark} />
            <line x1="0" y1="0" x2="0" y2={12 * safe.u} stroke={colors.primary} strokeWidth={5 * safe.u} />
          </pattern>
        </defs>
        {COUNTRIES.map((c) => {
          const d = path(c as Feature);
          if (!d) return null;
          const mk = marked.get(c.properties.name);
          const on = mk ? interpolate(frame, [at(mk.m, mk.i), at(mk.m, mk.i) + 5], [0, 1], {...clamp, easing: EXTREME}) : 0;
          const style = mk?.m.style ?? 'highlight';
          const fill =
            on > 0.5
              ? style === 'hit'
                ? 'url(#cmHatch)'
                : style === 'no'
                  ? colors.grey
                  : colors.primary
              : dark
                ? colors.paper
                : colors.white;
          return <path key={c.properties.name} d={d} fill={fill} stroke={colors.line} strokeWidth={mk && on > 0.5 ? sw * 2.4 : sw} strokeLinejoin="round" />;
        })}
        {routes.map((r, i) => {
          const a = pt(r.from);
          const b = pt(r.to);
          if (!a || !b) return null;
          const t0 = (r.at ?? durationInFrames / fps / 2) * fps;
          const p = interpolate(frame, [t0, t0 + 14], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          const mx = (a[0] + b[0]) / 2;
          const my = Math.min(a[1], b[1]) - Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35;
          const d = `M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}`;
          // head position on the quadratic curve
          const q = (t: number) => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * mx + t ** 2 * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * my + t ** 2 * b[1]];
          const [hx, hy] = q(p);
          return (
            <g key={i} opacity={p > 0 ? 1 : 0}>
              <path d={d} fill="none" stroke={colors.line} strokeWidth={9 * safe.u} strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - p} strokeLinecap="round" />
              <path d={d} fill="none" stroke={colors.primary} strokeWidth={5 * safe.u} strokeDasharray="1 1" pathLength={1} strokeDashoffset={1 - p} strokeLinecap="round" />
              <circle cx={hx} cy={hy} r={13 * safe.u} fill={colors.primary} stroke={colors.line} strokeWidth={4 * safe.u} />
            </g>
          );
        })}
        {marks.map((m, i) => {
          const p = pt(m.country);
          if (!p || (m.style !== 'pin' && m.style !== 'hit')) return null;
          const since = frame - at(m, i);
          if (since < 0) return null;
          return [0, 1, 2].map((k) => {
            const w = ((since + k * 10) % 30) / 30;
            return <circle key={`${i}-${k}`} cx={p[0]} cy={p[1]} r={10 * safe.u + w * 70 * safe.u} fill="none" stroke={colors.primary} strokeWidth={5 * safe.u} opacity={(1 - w) * 0.9} />;
          });
        })}
        {marks.map((m, i) => {
          const p = pt(m.country);
          if (!p || m.style !== 'hit') return null;
          const since = frame - at(m, i);
          if (since < 0) return null;
          // impact burst: a jagged star that punches out, then settles
          const k = interpolate(since, [0, 4, 12], [0.2, 1.25, 1], clamp);
          const r1 = 46 * safe.u * k;
          const pts = Array.from({length: 16}, (_, j) => {
            const a = (j / 16) * Math.PI * 2;
            const r = j % 2 ? r1 * 0.45 : r1;
            return `${p[0] + Math.cos(a) * r},${p[1] + Math.sin(a) * r}`;
          }).join(' ');
          return <polygon key={`b${i}`} points={pts} fill={colors.white} stroke={colors.line} strokeWidth={5 * safe.u} strokeLinejoin="round" />;
        })}
      </svg>
      {marks.map((m, i) => {
        const p = pt(m.country);
        if (!p || !m.label) return null;
        const t0 = at(m, i) + 3;
        const s = interpolate(frame, [t0, t0 + 7], [0, 1], {...clamp, easing: EXTREME});
        if (s <= 0) return null;
        const x = Math.max(safe.x + 120 * safe.u, Math.min(safe.x + safe.w - 120 * safe.u, p[0] + (m.dx ?? 0) * safe.u));
        const y = p[1] + (m.dy ?? -70) * safe.u;
        return (
          <div key={`l${i}`} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * s})`, opacity: s, zIndex: 3}}>
            <BrandBox color={m.style === 'no' ? 'white' : m.style === 'hit' ? 'dark' : 'primary'} depth={10 * safe.u} stroke={5 * safe.u} padding="0.08em 0.3em">
              <span style={{fontFamily: fonts.display, fontSize: lab, fontWeight: 900, whiteSpace: 'nowrap'}}>
                {m.style === 'no' ? '✕ ' : ''}
                {glue(m.label)}
              </span>
            </BrandBox>
          </div>
        );
      })}
      {routes.map((r, i) => {
        const a = pt(r.from);
        const b = pt(r.to);
        if (!a || !b || !r.label) return null;
        const t0 = (r.at ?? durationInFrames / fps / 2) * fps + 10;
        const s = interpolate(frame, [t0, t0 + 7], [0, 1], {...clamp, easing: EXTREME});
        const mx = (a[0] + b[0]) / 2;
        const my = Math.min(a[1], b[1]) - Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.35;
        return (
          <div key={`r${i}`} style={{position: 'absolute', left: mx, top: my + (r.dy ?? -60) * safe.u, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * s})`, opacity: s, zIndex: 4}}>
            <BrandBox color="white" depth={8 * safe.u} stroke={5 * safe.u} padding="0.08em 0.3em">
              <span style={{fontFamily: fonts.display, fontSize: lab * 0.8, fontWeight: 800, whiteSpace: 'nowrap'}}>{glue(r.label)}</span>
            </BrandBox>
          </div>
        );
      })}
      {title ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: safe.y + 10 * safe.u, display: 'flex', justifyContent: 'center', zIndex: 5, opacity: reveal}}>
          <BrandBox color="dark" depth={12 * safe.u}>
            <span style={{fontFamily: fonts.display, fontSize: lab * 1.05, fontWeight: 900}}>{glue(title)}</span>
          </BrandBox>
        </div>
      ) : null}
    </SceneBg>
  );
};

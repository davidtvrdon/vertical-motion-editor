/**
 * Original, story-specific scenes built from the 3D poster icons (not catalog templates):
 *  Meltdown  a freezer icon: ice cubes melt away while the temperature counts up
 *  AdStrike  a TV icon: ad tags land on it, get struck through one by one, the TV ends up clean
 *  IconGrid  a faded grid of icons (the plan: "thousands") with a few lit up (the reality)
 */
import React from 'react';
import {Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {colors, edge, glue, hardShadow} from '../../brand';
import {clamp, useSpringIn} from '../../lib/anim';
import {useSafe} from '../../lib/safe';
import {BrandBox} from '../BrandBox';
import {Center, Drop, SceneBg, type Base, type Tone} from './common';
import {Icon3D} from './poster';

const ease = Easing.out(Easing.cubic);

/* ------------------------------------------------------------------------------------------------ */

export const Meltdown: React.FC<Base & {icon?: string; from?: number; to?: number; unit?: string; label?: string; caption?: string; tone?: Tone}> = ({
  icon = 'server',
  from = -18,
  to = 50,
  unit = '°C',
  label = 'everything went wrong',
  caption,
  tone = 'paper',
  durationInFrames: d,
}) => {
  const frame = useCurrentFrame();
  const safe = useSafe();
  const pop = useSpringIn(0, {damping: 10});
  const p = interpolate(frame, [d * 0.12, d * 0.78], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const temp = Math.round(from + (to - from) * p);
  const hot = temp >= 0;
  const size = (safe.isShort ? 420 : 300) * safe.u;
  const cube = 62 * safe.u;
  const cubes = Array.from({length: 7}, (_, i) => {
    const a = (-0.95 + (i / 6) * 1.9) * Math.PI * 0.62 - Math.PI / 2; // an arc above the icon
    return {x: Math.cos(a) * size * 0.62, y: Math.sin(a) * size * 0.5 - size * 0.12, at: 0.18 + (i % 4) * 0.13 + random(`cube${i}`) * 0.08, rot: (random(`cr${i}`) - 0.5) * 40};
  });
  const labelIn = interpolate(frame, [d * 0.8, d * 0.88], [0, 1], clamp);
  return (
    <SceneBg tone={tone}>
      <Center gap={26}>
        <div style={{position: 'relative', width: size * 1.7, height: size * 1.25, transform: `scale(${pop})`}}>
          <div style={{position: 'absolute', left: '50%', top: '54%', transform: 'translate(-50%, -50%)'}}>
            <Icon3D name={icon} size={size} />
          </div>
          {cubes.map((c, i) => {
            const m = interpolate(p, [c.at, c.at + 0.28], [0, 1], clamp);
            const drop = m * m * size * 0.55;
            return (
              <React.Fragment key={i}>
                <div
                  style={{
                    position: 'absolute',
                    left: `calc(50% + ${c.x}px)`,
                    top: `calc(50% + ${c.y + drop}px)`,
                    width: cube,
                    height: cube,
                    marginLeft: -cube / 2,
                    marginTop: -cube / 2,
                    background: colors.white,
                    border: edge(5 * safe.u),
                    borderRadius: 12 * safe.u,
                    boxShadow: hardShadow(6 * safe.u),
                    transform: `rotate(${c.rot}deg) scale(${1 - m * 0.95})`,
                    opacity: 1 - m * 0.6,
                  }}
                />
                {m > 0.15 ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: `calc(50% + ${c.x}px)`,
                      top: `calc(50% + ${c.y + drop + cube * 0.7}px)`,
                      width: 20 * safe.u,
                      height: 28 * safe.u,
                      marginLeft: -10 * safe.u,
                      background: colors.primary,
                      border: edge(4 * safe.u),
                      borderRadius: '50% 50% 50% 50% / 62% 62% 38% 38%',
                      opacity: Math.max(0, 1 - m),
                    }}
                  />
                ) : null}
              </React.Fragment>
            );
          })}
        </div>
        <Drop delay={4} from="bottom">
          {(ex) => (
            <BrandBox color={hot ? 'primary' : 'white'} extrude={ex} depth={24 * safe.u} stroke={9 * safe.u}>
              <span style={{fontSize: (safe.isShort ? 170 : 120) * safe.u, fontWeight: 900, fontVariantNumeric: 'tabular-nums'}}>
                {glue(`${temp < 0 ? '−' : ''}${Math.abs(temp)} ${unit}`)}
              </span>
            </BrandBox>
          )}
        </Drop>
        {caption ? (
          <BrandBox color="white" depth={0} stroke={5 * safe.u} padding="0.08em 0.3em">
            <span style={{fontSize: 44 * safe.u, fontWeight: 800}}>{glue(caption)}</span>
          </BrandBox>
        ) : null}
        <div style={{opacity: labelIn, transform: `translateY(${(1 - labelIn) * 30}px)`}}>
          <BrandBox color="dark" depth={14 * safe.u} stroke={6 * safe.u}>
            <span style={{fontSize: (safe.isShort ? 66 : 50) * safe.u, fontWeight: 900}}>{glue(label)}</span>
          </BrandBox>
        </div>
      </Center>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

export const AdStrike: React.FC<Base & {icon?: string; tags?: string[]; finalLabel?: string; tone?: Tone}> = ({
  icon = 'monitor',
  tags = ['REKLAMA', 'SPONSORED', 'AKCIA'],
  finalLabel = 'ad-free',
  tone = 'paper',
  durationInFrames: d,
}) => {
  const frame = useCurrentFrame();
  const safe = useSafe();
  const pop = useSpringIn(0, {damping: 11});
  const size = (safe.isShort ? 500 : 340) * safe.u;
  const spots: [number, number, number][] = [
    [-0.46, -0.36, -8],
    [0.4, -0.02, 6],
    [-0.38, 0.4, -4],
  ];
  const fin = interpolate(frame, [d * 0.74, d * 0.84], [0, 1], {...clamp, easing: Easing.out(Easing.back(2))});
  const fs = (safe.isShort ? 68 : 48) * safe.u;
  return (
    <SceneBg tone={tone}>
      <Center gap={34}>
        <div style={{position: 'relative', width: size * 1.5, height: size * 1.1}}>
          <div style={{position: 'absolute', left: '50%', top: '50%', transform: `translate(-50%, -50%) scale(${pop * (1 + 0.06 * fin)})`}}>
            <Icon3D name={icon} size={size} />
          </div>
          {tags.slice(0, 3).map((t, i) => {
            const land = 6 + i * 11;
            const lp = interpolate(frame, [land, land + 9], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.6))});
            const strikeAt = d * 0.4 + i * 9;
            const sp = interpolate(frame, [strikeAt, strikeAt + 8], [0, 1], clamp);
            const gone = interpolate(frame, [d * 0.66 + i * 4, d * 0.78 + i * 4], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
            const [sx, sy, rot] = spots[i];
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: `calc(50% + ${sx * size}px)`,
                  top: `calc(50% + ${sy * size}px)`,
                  transform: `translate(-50%, -50%) translateY(${(1 - lp) * -260 + gone * 520}px) rotate(${rot + gone * 24}deg) scale(${0.4 + 0.6 * lp})`,
                  opacity: lp * (1 - gone),
                }}
              >
                <BrandBox color={i === 1 ? 'white' : 'primary'} depth={14 * safe.u} stroke={7 * safe.u}>
                  <span style={{fontSize: fs * 0.62, fontWeight: 900, whiteSpace: 'nowrap'}}>{glue(t)}</span>
                </BrandBox>
                <div style={{position: 'absolute', left: '-6%', top: '48%', width: `${112 * sp}%`, height: 11 * safe.u, background: colors.dark, borderRadius: 8 * safe.u, transform: `rotate(${-4 + i * 3}deg)`, transformOrigin: 'left center'}} />
              </div>
            );
          })}
          {/* check badge: the TV is clean */}
          <div style={{position: 'absolute', right: '8%', top: '4%', transform: `scale(${fin}) rotate(${(1 - fin) * -40}deg)`}}>
            <div style={{width: 130 * safe.u, height: 130 * safe.u, borderRadius: '50%', background: colors.primary, border: edge(9 * safe.u), boxShadow: hardShadow(9 * safe.u), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg width={76 * safe.u} height={76 * safe.u} viewBox="0 0 24 24">
                <path d="M4 12.5l5 5L20 6.5" fill="none" stroke={colors.white} strokeWidth={4.2} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>
        <div style={{opacity: fin, transform: `translateY(${(1 - fin) * 36}px)`}}>
          <BrandBox color="dark" depth={16 * safe.u} stroke={7 * safe.u}>
            <span style={{fontSize: fs * 1.05, fontWeight: 900}}>{glue(finalLabel)}</span>
          </BrandBox>
        </div>
      </Center>
    </SceneBg>
  );
};

/* ------------------------------------------------------------------------------------------------ */

export const IconGrid: React.FC<Base & {icon?: string; total?: number; hot?: number; title?: string; allLabel?: string; hotLabel?: string; tone?: Tone}> = ({
  icon = 'robot',
  total = 50,
  hot = 2,
  title,
  allLabel = 'plan: thousands',
  hotLabel = 'reality: ~20',
  tone = 'paper',
  durationInFrames: d,
}) => {
  const frame = useCurrentFrame();
  const safe = useSafe();
  const cols = 10;
  const rows = Math.ceil(total / cols);
  const cell = Math.min(safe.w / cols, (safe.isShort ? 92 : 70) * safe.u);
  const s = cell * 0.82;
  // lit tiles: spread through the middle rows so the eye has to find them
  const hotIdx = new Set(Array.from({length: hot}, (_, k) => Math.floor(total * 0.42) + k * 7));
  const hp = interpolate(frame, [d * 0.5, d * 0.64], [0, 1], {...clamp, easing: Easing.out(Easing.back(2.2))});
  const allIn = interpolate(frame, [d * 0.16, d * 0.28], [0, 1], clamp);
  const hotIn = interpolate(frame, [d * 0.62, d * 0.74], [0, 1], clamp);
  const fs = (safe.isShort ? 60 : 44) * safe.u;
  return (
    <SceneBg tone={tone}>
      <Center gap={30}>
        {title ? (
          <Drop>
            {(ex) => (
              <BrandBox color="dark" extrude={ex} depth={12 * safe.u}>
                <span style={{fontSize: fs, fontWeight: 900}}>{glue(title)}</span>
              </BrandBox>
            )}
          </Drop>
        ) : null}
        <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gridAutoRows: `${cell}px`, width: cell * cols, height: cell * rows, placeItems: 'center'}}>
          {Array.from({length: total}, (_, i) => {
            const r = Math.floor(i / cols);
            const c = i % cols;
            const inP = interpolate(frame, [(r + c) * 1.1, (r + c) * 1.1 + 9], [0, 1], {...clamp, easing: ease});
            const isHot = hotIdx.has(i);
            const lit = isHot ? hp : 0;
            return (
              <div
                key={i}
                style={{
                  position: 'relative',
                  transform: `scale(${inP * (1 + 0.95 * lit)})`,
                  opacity: isHot ? 0.28 + 0.72 * lit : 0.28,
                  filter: isHot && lit > 0.2 ? 'none' : 'grayscale(1)',
                  zIndex: isHot ? 2 : 1,
                }}
              >
                <Icon3D name={icon} size={s} />
                {isHot ? (
                  <div style={{position: 'absolute', left: '50%', top: '52%', width: s * 1.25, height: s * 1.25, marginLeft: -s * 0.625, marginTop: -s * 0.625, border: `${4 * safe.u}px solid ${colors.primary}`, borderRadius: '50%', opacity: lit, transform: `scale(${0.6 + 0.4 * lit})`}} />
                ) : null}
              </div>
            );
          })}
        </div>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 * safe.u}}>
          <div style={{opacity: allIn, transform: `translateY(${(1 - allIn) * 24}px)`}}>
            <BrandBox color="white" depth={10 * safe.u} stroke={6 * safe.u}>
              <span style={{fontSize: fs * 0.8, fontWeight: 900}}>{glue(allLabel)}</span>
            </BrandBox>
          </div>
          <div style={{opacity: hotIn, transform: `translateY(${(1 - hotIn) * 24}px) scale(${0.9 + 0.1 * hotIn})`}}>
            <BrandBox color="primary" depth={14 * safe.u} stroke={7 * safe.u}>
              <span style={{fontSize: fs, fontWeight: 900}}>{glue(hotLabel)}</span>
            </BrandBox>
          </div>
        </div>
      </Center>
    </SceneBg>
  );
};

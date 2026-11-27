/**
 * Scenes built from big code-drawn icons (src/components/Icon.tsx), coloured by the active theme.
 *  IconFlow  a chain of big icons joined by labelled arrows (cause → effect, a process)
 *  IconStat  one big icon with a number counting up beside a label
 * Backgrounds come from the poster backdrop (beige dot lattice with floating icons).
 */
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {fonts, glue, LOCALE} from '../../brand';
import {clamp, useSpringIn} from '../../lib/anim';
import {useSafe} from '../../lib/safe';
import {BrandBox} from '../BrandBox';
import {Center, Drop, fmt, SceneBg, TONE, type Base, type Tone} from './common';
import {Icon3D} from './poster';

type FlowNode = {icon: string; label: string};

/** A popping icon: scales in with a small overshoot and wobble, then bobs. */
const PopIcon: React.FC<{name: string; size: number; delay?: number}> = ({name, size, delay = 0}) => {
  const frame = useCurrentFrame();
  const s = useSpringIn(delay, {damping: 9, stiffness: 170});
  const wob = Math.sin((frame - delay) / 5) * (1 - Math.min(1, s)) * 14;
  const bob = Math.sin(frame / 14 + delay) * 4;
  return (
    <div style={{transform: `translateY(${bob}px) rotate(${wob}deg) scale(${s})`, opacity: Math.min(1, s * 2)}}>
      <Icon3D name={name} size={size} />
    </div>
  );
};

export const IconFlow: React.FC<Base & {nodes: FlowNode[]; labels?: string[]; title?: string; highlight?: number; tone?: Tone}> = ({nodes, labels = [], title, highlight, tone = 'paper', durationInFrames}) => {
  const frame = useCurrentFrame();
  const safe = useSafe();
  const t = TONE[tone];
  const vertical = safe.isShort;
  const n = nodes.length;
  const step = Math.max(6, Math.min(16, Math.floor((durationInFrames * 0.6) / Math.max(1, n))));
  const base = title ? 6 : 0;
  // vertical shorts: 2 nodes get big icons, 4 get small ones
  const icon = (vertical ? {2: 290, 3: 205, 4: 150}[Math.min(4, Math.max(2, n)) as 2 | 3 | 4] : 190) * safe.u;
  const font = (vertical ? {2: 84, 3: 70, 4: 58}[Math.min(4, Math.max(2, n)) as 2 | 3 | 4] : 54) * safe.u;
  const arrow = (vertical ? (n > 3 ? 56 : 84) : 120) * safe.u;
  const sw = 10 * safe.u;
  const hl = highlight ?? n - 1;
  return (
    <SceneBg tone={tone}>
      <Center gap={16}>
        {title ? (
          <Drop>
            {(ex) => (
              <BrandBox color="dark" extrude={ex} depth={12 * safe.u}>
                <span style={{fontSize: font * 0.85, fontWeight: 900}}>{glue(title)}</span>
              </BrandBox>
            )}
          </Drop>
        ) : null}
        <div style={{display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center'}}>
          {nodes.map((nd, i) => {
            const at = base + i * step;
            const p = interpolate(frame, [at + step * 0.5, at + step * 1.3], [0, 1], clamp);
            return (
              <React.Fragment key={i}>
                <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 * safe.u}}>
                  <PopIcon name={nd.icon} size={icon} delay={at} />
                  <Drop delay={at + 3} from="bottom">
                    {(ex) => (
                      <BrandBox color={i === hl ? 'primary' : 'white'} extrude={ex} depth={14 * safe.u} stroke={6 * safe.u}>
                        <span style={{fontSize: font, fontWeight: 900}}>{glue(nd.label)}</span>
                      </BrandBox>
                    )}
                  </Drop>
                </div>
                {i < n - 1 ? (
                  <div style={{position: 'relative', width: vertical ? sw * 8 : arrow, height: vertical ? arrow : sw * 8, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <svg width={vertical ? sw * 6 : arrow} height={vertical ? arrow : sw * 6} style={{overflow: 'visible'}}>
                      {vertical ? (
                        <>
                          <line x1={sw * 3} y1={0} x2={sw * 3} y2={(arrow - sw * 3) * p} stroke={t.fg} strokeWidth={sw} strokeLinecap="round" />
                          {p > 0.9 ? <polygon points={`${sw * 0.5},${arrow - sw * 3.5} ${sw * 5.5},${arrow - sw * 3.5} ${sw * 3},${arrow}`} fill={t.fg} /> : null}
                        </>
                      ) : (
                        <>
                          <line x1={0} y1={sw * 3} x2={(arrow - sw * 3) * p} y2={sw * 3} stroke={t.fg} strokeWidth={sw} strokeLinecap="round" />
                          {p > 0.9 ? <polygon points={`${arrow - sw * 3.5},${sw * 0.5} ${arrow - sw * 3.5},${sw * 5.5} ${arrow},${sw * 3}`} fill={t.fg} /> : null}
                        </>
                      )}
                    </svg>
                    {labels[i] ? (
                      <div style={{position: 'absolute', ...(vertical ? {left: '66%', top: '50%', transform: 'translateY(-50%)'} : {top: '-70%', left: '50%', transform: 'translateX(-50%)'}), whiteSpace: 'nowrap', opacity: p}}>
                        <BrandBox color="dark" depth={0} stroke={4 * safe.u} padding="0.08em 0.3em">
                          <span style={{fontSize: Math.max(font * 0.5, 40 * safe.u), fontWeight: 800}}>{glue(labels[i])}</span>
                        </BrandBox>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </React.Fragment>
            );
          })}
        </div>
      </Center>
    </SceneBg>
  );
};

export const IconStat: React.FC<Base & {icon: string; value: number; prefix?: string; suffix?: string; label?: string; decimals?: number; locale?: string; from?: number; tone?: Tone}> = ({
  icon,
  value,
  prefix = '',
  suffix = '',
  label,
  decimals = 0,
  locale = LOCALE,
  from = 0,
  tone = 'paper',
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const safe = useSafe();
  const t = TONE[tone];
  const p = interpolate(frame, [6, Math.max(14, durationInFrames * 0.6)], [0, 1], {...clamp, easing: (x) => 1 - Math.pow(1 - x, 3)});
  const cur = from + (value - from) * p;
  const size = (safe.isShort ? 190 : 130) * safe.u;
  return (
    <SceneBg tone={tone}>
      <Center gap={30}>
        <PopIcon name={icon} size={(safe.isShort ? 360 : 260) * safe.u} />
        <Drop delay={4} from="bottom">
          {(ex) => (
            <BrandBox color={t.box === 'white' ? 'white' : 'primary'} extrude={ex} depth={26 * safe.u} stroke={9 * safe.u}>
              <span style={{fontSize: size, fontWeight: 900, fontFamily: fonts.display, fontVariantNumeric: 'tabular-nums'}}>
                {glue(`${prefix}${fmt(cur, decimals, locale)}${suffix}`)}
              </span>
            </BrandBox>
          )}
        </Drop>
        {label ? (
          <Drop delay={10} from="bottom">
            {(ex) => (
              <BrandBox color="white" extrude={ex} depth={12 * safe.u} stroke={6 * safe.u}>
                <span style={{fontSize: size * 0.34, fontWeight: 800}}>{glue(label)}</span>
              </BrandBox>
            )}
          </Drop>
        ) : null}
      </Center>
    </SceneBg>
  );
};

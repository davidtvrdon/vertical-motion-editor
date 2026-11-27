import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {colors, edge, glue} from '../../brand';
import {clamp, useSpringIn} from '../../lib/anim';
import {useSafe} from '../../lib/safe';
import {Icon} from '../Icon';
import {BrandBox} from '../BrandBox';
import {Base, Center, Drop, SceneBg, Tone, TONE} from '../scenes/common';

/** A shelf of isometric icons (devices, services); one is picked: the rest dim to 25 % while the picked one scales up, tilts and gets a red label. Shows "which one out of many". */
export const SpotlightShelf: React.FC<Base & {icons: string[]; pick?: number; label?: string; tone?: Tone}> = ({icons, pick = 0, label, tone = 'paper', durationInFrames}) => {
  const safe = useSafe();
  const frame = useCurrentFrame();
  const t = TONE[tone];
  // the pick happens at ~45 % of the cut: stagger in, hold, then the choice (cut on the action)
  const choose = Math.max(14, Math.round(durationInFrames * 0.45));
  const k = interpolate(frame, [choose, choose + 8], [0, 1], {...clamp, easing: Easing.bezier(0.85, 0, 0.15, 1)});
  const n = Math.min(icons.length, 6);
  const gap = Math.min(220 * safe.u, (safe.w - 40 * safe.u) / n);
  const h = Math.min(190 * safe.u, gap * 0.95);
  const ink = t.fg;
  return (
    <SceneBg tone={tone}>
      <Center gap={60}>
        <div style={{position: 'relative', width: gap * n, height: h * 2.4, display: 'flex', justifyContent: 'center', alignItems: 'flex-end'}}>
          {icons.slice(0, n).map((name, i) => {
            const s = useSpringIn(i * 4, {damping: 11});
            const picked = i === pick;
            const sc = picked ? 1 + 0.55 * k : 1 - 0.1 * k;
            return (
              <div key={name + i} style={{width: gap, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', transform: `translateY(${(1 - s) * -160 * safe.u - (picked ? 40 * safe.u * k : 0)}px) scale(${sc}) rotate(${picked ? -7 * k : 0}deg)`, opacity: Math.min(1, s * 2) * (picked ? 1 : 1 - 0.75 * k), zIndex: picked ? 2 : 1}}>
                <Icon name={name} height={h} />
              </div>
            );
          })}
        </div>
        <div style={{width: gap * n + 40 * safe.u, height: 14 * safe.u, background: ink, border: edge(5 * safe.u), marginTop: -50 * safe.u}} />
        {label ? (
          <div style={{opacity: k, transform: `scale(${0.7 + 0.3 * k})`}}>
            <Drop delay={choose + 4}>
              {(ex) => (
                <BrandBox color={t.box} extrude={ex} depth={24 * safe.u} stroke={8 * safe.u}>
                  <span style={{fontSize: 100 * safe.u, fontWeight: 900}}>{glue(label)}</span>
                </BrandBox>
              )}
            </Drop>
          </div>
        ) : null}
      </Center>
    </SceneBg>
  );
};

# Extending the library

Also possible: a new **style preset** (see `style-guide.md` → Adding a preset), a new outro style (`src/components/PostRoll.tsx`), a new backdrop (`src/components/scenes/backdrops.tsx`).

The engine gets better by **adding templates**, not by improvising each time.

## Grow the library (the quick way)
`python3 scripts/grow_library.py new <PascalName> --kind scene|overlay|split --project <name> --idea "…" --when "…"` scaffolds a working
starter in `src/components/grown/`, registers it everywhere (Remotion maps, validator, Gallery) and adds it to the generated
`grown-library.md`. Write the real animation, `npm run typecheck`, render its Gallery still and `python3 scripts/grow_library.py check`.
SKILL.md §9 is the loop; the manual steps below are for components that belong in the core files.

## Add a scene or overlay
1. Write the component in `src/components/scenes/index.tsx` (full-frame) or `src/components/overlays/index.tsx` (on the face). Rules:
   - signature `React.FC<Base & {...props}>`, where `durationInFrames` is always passed
   - position via `useSafe()` (`safe.x/y/w/h`, `safe.anchorY(pos)`, `safe.u` scale unit), never hard-coded pixels
   - text on `<BrandBox>`, colours from `colors` (semantic tokens; never hex values), outlines/shadows via `edge()` / `hardShadow()` / `dropShadow()`, `glue()` on anything with numbers
   - entrances with `useSpringIn`, exits with `useExit`, following the motion language (style-guide.md)
   - deterministic: no `Math.random()`, no `Date`. Everything is a function of `useCurrentFrame()`.
2. Register it in the `SCENES` / `OVERLAYS` map at the bottom of the file.
3. Add the name to `SCENES` / `OVERLAYS` in `scripts/common.py` (validator).
4. Add sample props to `src/Gallery.tsx` and check it in Studio or with `npx remotion still src/index.ts GalleryShort out.png --frame=N`. Check it under at least two presets (`python3 scripts/apply_brand.py --preset block`, then `clean`) and restore yours afterwards.
5. Document it in `references/components.md` (props + when to use).
6. `npm run typecheck`.

## Recreate a style from a reference video
Whole-video style (rhythm, captions, transitions and every graphic): the `match-video-style` skill (`scripts/style_ref.py`). For one effect:
1. `python3 scripts/ingest_references.py <folder-with-the-clip>` produces contact sheets at 2 fps plus shot-change timestamps.
2. For precise motion, extract a dense burst around the moment: `ffmpeg -ss 12.0 -t 1.5 -i ref.mp4 -vf fps=15,scale=480:-2,tile=5x5 burst.jpg`.
3. Describe it as layers (bg / mid / fg), timings in frames and easing, then build it as a component with the theme tokens (don't copy the reference's branding).
4. Save it as a reusable template (steps above) and note the source in `motion-principles.md` → Part B.

## Ideas not built yet
- Automatic per-speaker reframing for two-shot video (face tracking → `focusTrack`; `shot_map.py` already maps who is on screen)
- Screen-recording zoom-and-pan component for app demos
- Music bed library + ducking under the voice
- **FreezeFrame**: the picture stops on a frame, a short white flash, punch-in 1.0 → 1.12, saturation drops, corner brackets close on the subject, a small pause chip appears. For "look at this moment".
- **SplitVerdict**: two halves with a divider that drops first; the "bad" half desaturated and tinted, the "good" half in full colour, a label and a number in each, one shared stamp on the divider.
- **PanelGrid**: three panels rising staggered; each lights up on the word that names it. For "three things" when the items have pictures.
- **Data moves for BarChart / GrowthCurve**: the axis appears when the unit is first said; bars re-sort into a ranking (encoding morph); a dashed empty slot for the next value nobody knows yet; a scale switch from one value to the series.
- **KnifeCut**: a thin line crosses an element and it collapses to its midline. For cuts, removed features, layoffs.
- **TheException**: a grid of identical elements snapping on the beat while one moves linearly and off-grid. For the outlier.
- **Flash-card acceleration**: one big word per card for 2–9 frames, alternating with shorter and shorter picture cuts, into the payoff.
- **Hook variants**: one finished body × several hook openers → one video per hook, for A/B tests; match each hook's loudness to the body and verify the joined files in a second player.
- **Timestamped review page**: the render plus a scrubber where the reviewer pins notes to exact frames, read back by the next session.
- **Per-frame rule checks on the final MP4**: sample ~1 fps plus every graphic's midpoint and check text inside the platform UI zones and graphics over a visible face, on the rendered pixels.
- **Inspection packet** for one timestamp: contact sheet, waveform with the cut marked, the words around it and the audio levels, as one image.

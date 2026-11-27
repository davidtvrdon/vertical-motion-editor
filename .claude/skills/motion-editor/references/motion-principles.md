# Motion principles

Working rules for the edit. Part A is the baseline (standard short-form practice). Part B is a list of techniques that make motion
graphics feel crafted rather than computerised; it grows as the user studies their own reference videos
(skill `learn-motion-references`). When B contradicts A, **B wins**, because it comes from the user's chosen teachers.

## A. Baseline

### Go further than the words
- Don't just put the spoken words on screen. **Build scenes**: animated schematics, systems that assemble themselves, little worlds (a chat window that types, a machine that processes input, a map, a timeline that fills in, objects that move and interact).
- Each cutaway should add **information or a metaphor** the words alone don't give: *how* it works, *what* it looks like, *what* changes.
- Prefer multi-step build-ups (element 1 lands, then 2 connects to it, then the result appears) over single title cards. KineticTitle / KeywordPop are seasoning, not the meal.
- When no component fits, build a new one (`extending.md`) instead of falling back to text.

### Say it, show it
- **What is said = what is seen, at the same moment.** A visual that lands on its word builds trust, while one that lands a second late reads as random. Use word timestamps and start visuals 0–3 frames *before* the word's `s`.
- One idea per cutaway. If you need two ideas, you need two cutaways.

### Rhythm (shorts)
- Change something on screen every **~2–3 s**: a cutaway, a reframe (zoom snap), or an overlay entering. Static talking head > 4 s loses viewers.
- Cutaways 1.5–3 s (hard max 5 s). Returning to the face with a **new framing** (1.0 ↔ 1.12 ↔ 1.18) hides the jump and resets attention.
- Vary the rhythm: 2.6 / 3.4 / 2.8 / 3.2 s feels human, 3.0 / 3.0 / 3.0 feels like a machine.
- **The hook is sacred**: the first 2.5 s show the face and a HookTitle that states the payoff or the tension ("A laptop for $699?"). No logo intro on shorts.
- End on the face with the payoff or CTA. Don't cut away in the last ~2 s.

### Layered depth
- Scenes read better with three planes: **background** (colour + the theme's drifting shapes), **midground** (the information: number, list, image), **foreground** accents (a label box, a sticker). Our `SceneBg` + brand boxes already do this, so keep the midground to one focal element.
- Move planes at different speeds (slow bg drift, springy mid, snappy fg) for parallax without 3D.

### Timing & easing (30 fps)
- Entrances 6–10 frames with a spring (slight overshoot). Exits 4–6 frames, ease-in. Nothing lingers after its sentence ends.
- Stagger related elements 4–8 frames apart (title → value → label).
- Counting numbers: finish by ~35 % of on-screen time.
- Hold readable text at least **0.8 s + 0.25 s per word**.

### Text
- ≤ 4 words per overlay (hook ≤ 6). Don't duplicate the captions: overlays **name** the concept, captions **say** the sentence.
- One highlight colour per frame (the primary colour). Never two boxes of equal weight fighting.

### Sound
- Every visual cut that moves (whip / slide / zoom / box) gets a whoosh starting ~4 frames early, kept quiet (70 % of sfxVolume). **Overlays get no sound** by default (a pop/boing on every graphic gets annoying; `audio.overlaySfx` turns it on). Silence is fine between.
- SFX sit well under the voice. If you notice the SFX, it's too loud.

### B-roll
- **Use b-roll whenever you can find a clip that's relevant to what's said.** Search properly, with several concrete queries. A generic clip that only matches the mood reads as filler, so when nothing relevant exists, use a motion graphic instead.
- Literal first ("server" → servers), then metaphorical only if literal doesn't exist ("inflation" → price tags, shopping cart).
- Avoid visible faces looking into camera (competes with the host), watermarks, other brands' logos, text in other languages.
- Prefer motion inside the clip (hands, traffic, screens scrolling) over static shots.

### What to avoid
- Letting the AI "wing it" gives mixed results. **Templates + rules** give consistency, which is why this skill has a fixed component library and levels.
- The fastest improvement loop: find a style you like → recreate it as a component → save as template → reuse (see `extending.md`).
- For shorts cut from a long video: pick **one topic** per short, keep the sentences whole (never cut words), and pace faster than the original.

## B. Learned from the reference library

Techniques collected from motion-design tutorials. What is already built into the engine is marked **[built]**, with the component or plan field;
the rest is a to-do list for new components (`extending.md`). Add your own with the `learn-motion-references` skill.

- **Normalize textures for overlay/soft-light**: desaturate and centre them on 50 % grey, or they shift the colours underneath. White-background textures → darken modes (multiply); black-background → lighten modes (screen). **[built]** PaperTexture multiply, Halftone/Grain overlay on grey noise
- **Texture scale must feel physical.** Most textures are too big: tile them smaller, and judge their scale against a real object (the "quarter trick"). **[built]** halftone cell ≈ 7 px at 1080 wide
- **Authentic scans** (a real magazine texture through a high-pass filter) beat synthetic ones, and slight colour misregistration on text sells print. **[built]** chromatic aberration; scanned textures in not built yet
- **Texture beats flat colour.** A flat solid background reads as a PowerPoint slide. Layer a subtle texture (paper, halftone, grain) over every graphic. **[built]** `SceneLook` in `Look.tsx`, `plan.look.texture`
- **Stack textures in three frequency lanes:** lows (paper mottling / light leaks), mids (halftone), highs (grain / dust). One lane alone looks fake. **[built]** PaperTexture + Halftone + Grain
- **Halftone dots** make an image feel printed and alive. Dark = big dense dots, light = small sparse ones. Blend overlay, strength via curves. **[built]**
- **Moiré:** a fine halftone plus slow camera movement makes the texture "dance" on stills. **[built]** the Halftone drifts slowly
- **Never pure white, never pure black.** Nothing in reality is. Paper is slightly translucent and warm/cool tinted. Pull highlights down ~10 %. **[built]** brand `paper` #F4F1EC / `ink` #111111
- **Gate weave + exposure flicker**, the two imperfections of old film printing, fight the "computerized" look. **[built]** `look.jitter`
- **Animate on twos** (posterize time to 12 fps) for an organic, stop-motion feel. Applies to graphics, not to the talking head. **[built]** `look.onTwos`
- **Soft/sharp tug of war:** a 2 px blur plus an unsharp mask on top gives the ink-bleed and scan artefacts of physical prints. not built yet
- **Print decay / risograph:** roughen edges, letterpress noise, slight ink spread, misregistered colour passes. Use for nostalgic or editorial moments, not everywhere. not built yet

### B2. Footage & photos
- **Vintage TV frame**: placing footage inside an old TV frame (plus RGB split and screen texture) makes it feel intentional and dated. not built yet
- **Light/shadow overlay drifting slowly across a photo** adds depth to flat images. not built yet
- **Gate weave works on stills too.** A tiny position wiggle plus exposure flicker stops a photo reading as a static JPEG. **[built]** apply `SceneLook` jitter; images get the slow push
- **Homogenize the footage.** B-roll from different cameras gets the same grain, aberration, vignette and colour treatment, so everything reads as one film. **[built]** `FootageLook`, `look.footage`
- **Documentary photo stack:** fringe blur at the edges, film dust, a vignette that guides the eye, and a slow zoom so the photo feels filmed. **[built]** vignette + `motion: "in"` on image cuts
- **Tint photos into the palette** (duotone): images from different sources become one collage, and tinting plus halftone hides low-quality images. **[built]** cut `tint: "duo" | "red"`
- **Layered editorial backgrounds** instead of solids: topic images, tinted dark-grey to near-white, low contrast, plus texture. partly built (`SceneBg` + CircuitTraces); photo backgrounds are in not built yet
- **2.5D parallax:** split a photo into fore/mid/background and dolly slowly. not built yet (needs cut-out assets)
- **Screen treatment** for anything that "lives on a screen": scan lines, a slow rolling dark band, a phosphor colour cast, a slight refresh flicker. **[built]** `ScreenTreatment` (used in ChatMock)
- **Animated shadow pattern** (a window/tree shadow drifting, blurred, linear-burn) makes static scenes feel filmed. not built yet

### B3. Motion & cutting
- **Documents and archival pages**: a page turn animated at 8 fps feels hand-animated. not built yet
- **Collage assembly**: cut one image into overlapping fragments with text and shapes woven between them, with texture variance per layer. not built yet
- **Extreme ease curves**: fast acceleration, fast deceleration. They give excitement. **[built]** `EXTREME` bezier in Cutaway and schematics
- **Cut the curve:** cut at the point of highest velocity. Momentum carries across the cut and it disappears. Keep the same direction of motion across it. **[built]** whip/slide/zoom transitions peak at the cut
- **Cut on action:** punch in or out while something is moving (a bar rising, a line drawing). A cut on stillness feels jarring. → rule: put zoom snaps on words where something is animating, never on a frozen frame
- **Smooth, long ease-outs** (1–2 s) for camera moves on stills.
- **Focus hunting:** a rack-focus blur shift sells depth on flat compositions. not built yet
- **Snap jitter, not smooth wiggle.** Collage elements should jump between held positions, not float. **[built]** jitter is held on twos
- **Edge boil:** hand-drawn lines should shimmer slightly every frame (roughen plus turbulent displace with an animated seed). **[built]** `Scribble` reseeds its displacement on twos
- **Tapered pen lines:** trim-path lines with a tapered end, turbulent displace, and a pencil/photocopy edge. **[built]** `Scribble` (round caps + displacement)
- **Ink reveal:** reveal artwork through a spreading ink matte (choker plus roughen edges, animated). Use it for "something being uncovered". not built yet

### B4. Guiding the eye
- **Rebus layouts:** weave images or icons into the text, replacing words and matching their scale and baseline. Ordinary words become visual. not built yet (KineticTitle with inline icons)
- **Map animations:** desaturated map, regions traced and tinted in overlay, a burn-film reveal, texture on top. not built yet (MapScene)
- **The eye goes to the highest contrast first.** For a callout, lower the contrast of everything except the target, optionally with a mechanical click. not built yet (contrast-callout on the face/b-roll)
- **Focus dimming in lists**: earlier items step back when the next one lands, so only one thing is bright. **[built]** ListScene, DecisionCard, Blockers, ReleaseRace
- **Highlighter behind the key words** (a felt-marker swipe in the primary colour). **[built]** `Marker`, `KineticTitle highlightStyle: "marker"`
- **The invisible teacher's hand:** circles, arrows and underlines drawn on at the moment the word is said. **[built]** `Scribble`
- **Radio waves / pulses** mark a location or a callout without extra animation. not built yet
- **Monospaced number counters**, so digits don't jitter while counting. **[built]** BigNumber uses tabular numerals
- **One text animation at a time**, built from presets, so it stays sophisticated rather than busy. → rule: never two animated text elements entering in the same 0.5 s

### B5. Sound
- **Tactile sound design:** paper rustles, felt marker, film-camera snaps, clicks. Sounds you can *feel*, layered low. → keep extremely quiet. A "boing" on every graphic gets annoying, so the default stays whoosh-only (see A. Sound)
- **Build sounds from layers** of textures (wind + ambience + a close detail), not one literal sample.
- **Marimba / educational music bed**: it doesn't compete with the voice, it's emotionally neutral, and it signals "information". Optional `audio.music` at ~0.05–0.07.

### B6. Identity
- **A recurring motif** (colour, pattern, sound) makes the work recognisably yours. For you that's the brand box, the colours, the font and the theme's backdrop: use them in every scene.
- **Save the look as a preset** and reuse it; perfect the effect stack once. **[built]** `plan.look` defaults + the component library

## C. Lessons from code-rendered news and data films

Source: the directing and technique guides of the Lemo-Opuscar style library (github.com/lemomo-ai/lemo-opuscar, docs CC BY-NC 4.0),
mainly its news, caption, data-storytelling and Swiss-type styles. Ideas restated and adapted to short talking-head edits, not copied;
rules already enforced by code are marked **[built]**. Where Part A or B says otherwise, A/B win.

### C1. Facts (see SKILL.md §2c)
- **The order of a fact**: what happened (picture or claim) → how big (the number) → who says so (the document, the source tag) → what it means (the consequence, back on the face). Skip a step only on purpose.
- **Wording follows the source, not the speaker.** Softer is fine, stronger never. **[built]** validator asks for `source` + `facts.md`
- **Counting animations only for rhetorical numbers.** A count-up on a real price shows prices that never existed. **[built]** `count: false`, BarChart labels show only real values
- **A schematic is not data.** Shapes that explain a trend (curve, gauge) carry no invented tick values or axis numbers.

### C2. Reading and pace
- **Reading time sets the clock, not the cut.** Text needs roughly letters ÷ 15 + a base of ~1.5 s when read silently; our overlays name what's being said, so ~0.8 s base is enough. **[built]** validator warning
- **Captions may run across cuts.** The picture can change every 1.5 s while the caption line changes at its own reading pace.
- **Accelerate by shortening shots, not by speeding up motion**: 3 → 2.5 → 2 → 1.5 s cutaways into the payoff reads as a build; everything moving faster just reads as nervous.
- **One breath per short**: a single held moment (the face after the turn, ~2–3 s with no overlay) before or after the payoff. A short at one even speed feels machine-made, the same way 3.0 / 3.0 / 3.0 s cuts do (Part A).
- **A strong action within ~0.5 s of every cut**, and nothing flat for more than ~1 s inside a cutaway: a counter, a line drawing, a highlighter sweep or a slow push keeps it alive.

### C3. Transition and render hygiene
- **Start the animation before the cut.** A scene whose first frame is empty background reads as a glitch; its first element should already be (partly) there on frame 1. Check with `review.mjs --edges`. **[built]** the review flag
- **What belongs to a shot moves with it.** A label, source line or lower third drawn above everything stays on the old headline while a wipe already shows the next picture. **[built]** the source tag sits inside the cut's transition
- **Masks hide fully at progress 0.** Text that rises out of a clip rectangle must start completely below its edge, or its top peeks out before it moves.
- **Fixed-width digits** for anything that counts. **[built]** tabular numerals
- **Visual onsets land on whole frames**; a start between frames flickers on export. Snap times to `round(t × fps) / fps`.
- **Whisper pads the first word of a phrase** (its start is often early) and sometimes merges or splits words: snap visuals to the second word or to a measured pause when the first word's start looks long.

### C4. Sound
- **Silence before the payoff.** A short near-silence (music ducked, no SFX) right before the key line makes the line land; the first sound after it should matter.
- **Every sound belongs to something visible.** No SFX for things the viewer can't see happen. (Overlays stay silent anyway: Part A.)
- **Don't put a hit on top of a key word.** A whoosh or thud that lands on the spoken number masks it; shift it to the gap before the word.
- **Long form: let sound cross the cut** (J-cut: the next segment's voice starts under the end of the previous picture; L-cut: the reverse). It hides chapter seams better than a sting.
- **Loudness is checked on the file**: about −14 LUFS integrated, true peak ≤ −1 dBTP. **[built]** `final_check.sh`

### C5. Data grammar (for BarChart, GrowthCurve, timelines, new data scenes)
- **The axis arrives when the unit is first said**, not before.
- **One mark = one fact**, placed on the word that names it.
- **Change the encoding to reveal the whole**: bars that re-sort into a ranking, a single value that becomes one of many (scale switch). Never extrapolate past the real data; a dashed empty slot shows the value nobody knows yet.
- **Comparisons stay until every item has been fully visible ≥ ~2 s.**
- **Rotate or move first, then label.** Moving and labelling at once reads as noise.

### C6. Variety menus (pick per video, rotate across a batch)
- **Openings** (after the HookTitle on the face): the biggest number as the first cutaway; the source headline highlighted (`DocumentHighlight`); a freeze on the event with the question.
- **Structures**: inverted pyramid with a turn (bad number → "really?" → the document says otherwise → why); a list of three that turns on the third; a countdown of numbers ending on the one that matters.
- **Endings** (on the face, Part A): back to the hook's number, now re-read; the last graphic's key point as the closing line; a two-part verdict.
- **Design moves with a meaning**: a knife line that cuts an element away (budget cuts, a removed feature); the one element that breaks the grid (the outlier, the rebel); everything re-flowing around a change, nearest first (a reorganisation).

## D. Lessons from a production short-form editing pipeline

Source: the skills of github.com/mrpaidsocial/mrpaidsocial-video-editor-agent (no licence: ideas restated,
nothing copied). Sound rules are in `sound.md`; QA and revision rules in SKILL.md §2a and §6b.

### D1. Landing graphics
- **Land on the content word, never on a function word.** A graphic that appears on "a", "the", "that" reads
  as random; tie it to the noun it shows (our rule: start 0–3 frames before the word's `s`, Part A).
- **Measure the face band on this footage, from its worst moment.** Where overlays may go depends on the
  lowest eye line across the whole take, not on a typical frame or on a reference video's layout.
  **[built]** `analyze_faces.py` + the renderer's free band
- **Full-frame takeovers need motion.** A full-screen card that holds still for a second reads as a frozen
  video (and trips freeze detection): give it a slow drift (scale 1 → 1.03 over its window) or a build.
  **[built]** scenes push in or build; `final_check.sh` warns on frozen picture

### D2. Cutting talking heads
- **Pauses are capped, not deleted.** A natural cut keeps ~0.10–0.15 s of each pause; butt-joined phrases
  sound robotic and bump. **[built]** `splice_source.py --tighten` keeps 2 × 0.15 s
- **Breathy pauses count as dead air.** Room tone and breaths at −28 to −36 dB read as gaps but pass a
  −38/−40 dB silence detector; use an envelope (50 ms RMS) as well. **[built]** `--lull`, `seam_check.py`,
  `final_check.sh`
- **Never cut into a speech onset.** The first consonant of the next word is the most audible thing a cut
  can damage; keep at least one frame before it. **[built]** range edges round outward to whole frames
- **Hide a jump cut under something.** A join lands best on an existing cut, a punch-in, or the frame a
  graphic enters (the motion takes the eye for ~10 frames). Mid-shot with nothing over it, expect a visible
  jump and cover it with a zoom snap (our punch-ins) or accept it for fast pacing.
- **One edit list against the original.** Every revision changes the ranges and re-cuts from the source;
  never cut an already-cut file (re-encode generations, drifting frame grid, unmappable times).
  **[built]** `splice_source.py` always cuts `source_window.mp4`

### D3. Screens and pages as material
- **Capture web pages at a narrow viewport (~600–650 px)** so the page reflows to its mobile layout: the text
  is then readable in a vertical frame, which a cropped desktop capture never is.
- **A tall screenshot scrolled in the frame beats a screen recording** for a web page: sharper, frame-exact,
  no compression or seek problems.
- **Sweep junk before capture**: cookie banners, chat widgets, login prompts, system dialogs. Look at every
  captured frame; they survive more often than expected.
- **Public social posts render through the platform's own embed page** (no login, no personal feed in the
  frame).

## E. Learned from HyperFrames (HeyGen's open-source HTML video framework)

Source: github.com/heygen-com/hyperframes (README, `skills/hyperframes/SKILL.md`, `references/motion.md`, `captions.md`). Its authors say the numbers are measured frame by frame from their own launch films and are defaults, not laws. We render with Remotion, so we take the **craft rules**, not the architecture (HTML + GSAP timelines). Everything below is applied in the components, the validator or this skill's workflow.

### E1. Motion craft
- **Ease by role, not one ease for everything.** Arrivals `expo.out` / `power4.out` (our `Easing.bezier(0.05, 0.9, 0.1, 1)` in Cutaway); camera moves and colour floods `power2.inOut`; exits and zoom-throughs `power3.in`. "The same ease at 0.5 s on everything is the flat default."
- **Arrive slow, leave clean.** Landing takes longer than leaving; exits are 40–50 % shorter than entrances (ours: 8 in, 6 out).
- **Springs by damping ratio:** 1.0 never bounces, 0.7–0.85 premium, 0.4–0.6 playful, below 0.3 cartoon. Position and scale may bounce; **opacity and colour never do.**
- **Overlap:** the next element starts when the previous is 30–50 % done. Stagger: letters ~1 frame, words 60–120 ms, list items 40–80 ms.
- **A landed title is dead still.** No breathing/floating loops, no sliding after landing. Vary entrances inside one video: not every element fades and slides up. (`IconBurst` wobbles ±1.5° only because it is a sticker.)
- **Hold long enough to read**; the last line at least 2 s. `validate_plan.py` warns from ≈ letters ÷ 15 + 0.8 s (Part C2; it replaced HyperFrames' 0.5 s + 0.3 s per word, which was calibrated on English).
- **Cut at the fastest frame of a move**, with matching direction and speed on both sides (already rule B3).
- **Hold 0.3–0.75 s before a payoff** (the number, the reveal), then land it.
- **Transitions are caused by something on screen** and a film uses 3–5 kinds: zoom through a button, an object that becomes the world, colour flood, whip, **iris from a click** (`transition: iris`), **dip cut** (`transition: dip`), blur swap. Worlds never crossfade.
- **Anti-list ("defaults that look generated"):** breathing loops standing in for motion; titles that keep drifting after landing; every scene entering the same way; every element fading and sliding up; bounce on UI; click rings; the same scene three times.
- **Change requests → tuning:** "too fast" → slow every zoom/pan to 0.7×; "the titles move" → land them and hold still; "feels like slides" → enter through an object that is already on screen.

### E2. Captions and transcript
- Word data is one word per entry `{w, s, e}`; never two words in one timed entry. Match to the transcript by **position, not text**.
- **Groups:** 2–3 words for high energy, 3–5 conversational, 4–6 calm; break on sentence end, a pause ≥ 150 ms or the word limit; one group visible at a time; start 0.1–0.3 s into the speech rather than exactly on it; hard-kill a group at its end so a stale caption never lingers.
- **Transcript sanity (built into `transcribe.py`):** Whisper invents "Thank you." over silence, so low-confidence words that start in a silent stretch (ffmpeg `silencedetect` −35 dB, 0.6 s) are dropped; a transcript with > 20 % music/garbage tokens triggers a warning.
- Captions go where the face is not: portrait about 600–700 px from the bottom, landscape 80–120 px; never over the speaker's face. Blend by backdrop: dark → screen, mid → overlay, light → normal; a scrim of 30–40 % only where needed.

### E3. Layout audit (what we adopted from `hyperframes check`)
- Safe areas: **90 % action-safe, 80 % title-safe** on long-form; platform insets on shorts (safe-zones.md).
- Run an automated pass before a render: `validate_plan.py` (names, text limits, hold time, overlap, split-screen rules, retired tones/backdrops) + `review.mjs --safe` stills. Intended overlaps are opt-outs with a reason (`props.free`, `props.panel`, `props.seam`), like HyperFrames' `data-layout-allow-overlap`.
- Edit by stable names: one caption layer, copy and media swappable by props (our `plan.json`), never hard-coded in components.

### E4. Not adopted (and why)
HTML/GSAP composition, Lottie/Three.js/shader transitions, the `npx hyperframes add` registry, and `frame.md` as a file format. Our equivalents are Remotion components, the generated `grown-library.md` and `design-spec.md`. HyperFrames' own README calls itself "inspired by Remotion": its value for us is the craft guidance above, and ideas for future blocks (camera shake, before/after wipe, agent cursor, caption wipe styles), which the library-growth loop (SKILL.md §9) can pick up one per run.

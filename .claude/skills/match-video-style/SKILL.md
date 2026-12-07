---
name: match-video-style
description: Take ONE video the user likes (a YouTube, Instagram or TikTok link, or a file) and rebuild its editing style for the user's own video in the user's own brand - same rhythm, caption treatment, zooms, transitions and kinds of motion graphics, but the user's colours, fonts, logo, footage and words. Measures the reference, writes a style card, maps each graphic to an existing component or builds a new one with the theme tokens, then edits with video-motion-graphics-ai-editor using that card. Triggers - "make it look like this video", "copy the style of this reel", "edit mine like this", "match this video", "do the motion graphics like in this video", "here's a video I like", a pasted video link next to a video to edit.
---

# Match a video's style

The user shows you a video they like and wants **their** video edited the same way. You copy the **technique**
(rhythm, structure, caption treatment, how graphics move and what they show) and rebuild it with the user's theme,
footage and words. You never copy the creator's logo, name, artwork, footage, music, script or on-screen wording.

```
link / file ─► style_ref.py add (download, contact sheets, shot list, transcript, measured pace)
            ─► you study it and fill the style card (rhythm, captions, motion, a beat list of graphics)
            ─► map every graphic to a component, build the missing ones in the theme (grow_library.py)
            ─► video-motion-graphics-ai-editor with quick_plan.py --style <card>
            ─► style_ref.py compare + review stills next to the reference
```

Engine location: inside this repo, or the folder in `ENGINE_DIR` next to this file when the skill was installed elsewhere.
Python: `source .venv/bin/activate` first.

## 0. Rights and expectations (say this once, briefly)

- Downloading is only for **personal study** of a video the user is allowed to study. If they are unsure, ask them to
  download it themselves and give you the file.
- Tell the user what they get: the same *feel* in their brand, not a clone. Graphics that need the creator's assets
  (their photos, their 3D renders, their characters) become the closest thing the engine can draw, or a new component.
- No video to edit yet? Do steps 1–3 now, and the card is ready for the next edit (`style_ref.py list`).

## 1. Measure

```bash
python3 scripts/style_ref.py add "<url or file>" --name <short-slug>      # --language en to skip auto-detect
```
Needs `yt-dlp` for links (installed by setup; else `.venv/bin/pip install yt-dlp`). Instagram and some TikToks need a
login: if the download fails, ask the user to save the video and pass the file.

It writes `knowledge/styles/<slug>/`: `overview.jpg` (16 frames over the whole video), `sheet-NN.jpg` (4×4 tiles at
2 fps, tile k of sheet n = `(n*16 + k) * 0.5` s), `shots.jpg` (one frame per shot, in order; index = `shots[]` in
`style.json`), `transcript.txt`, `style.json` (the card: measured numbers filled in, the rest `TODO`) and `style.md`.

## 2. Study and fill the card

Look at **everything**: `overview.jpg` first (the arc), then `shots.jpg` (what each shot is), then every sheet. For
any motion that matters (an entrance, a transition, a counter), zoom in:
```bash
ffmpeg -ss <t> -t 1.2 -i "<local file from style.json>" -vf fps=15,scale=480:-2,tile=6x3 knowledge/styles/<slug>/burst-<t>.jpg
```
Then fill `style.json` (keep it valid JSON; `style.md` is the readable summary of the same card):

| field | what to write |
|---|---|
| `shots[].kind` | `head` (speaker), `punch` (speaker, new framing), `broll`, `graphic` (full-frame motion graphic), `screen`, `text` |
| `rhythm` | correct the measured guess from the shot kinds: `head` = typical speaker stretch, `insert` = typical cutaway, `maxInsert`, `hook` = seconds before the first cutaway, `endHold` |
| `captions` | `style`: the closest of `outline` (bold, outlined, emphasis box), `white` (white, black outline), `plain` (uppercase, airy), `clean` (soft shadow); `maxWords` per line (int); `position`, `case`, `emphasis`, `notes` in words |
| `zooms` | `pattern` in words; `scales`: the punch-in cycle as numbers, e.g. `[1.15, 1.0, 1.25]` (1.0 = back to wide) |
| `transitions.mix` | counts per transition, mapped to ours: `{"cut": 8, "whip": 3, "zoom": 1}` (`cut whip zoom flash slide box iris dip dots squares`) |
| `cutawayShare` | share of runtime not on the speaker (0–1) |
| `sceneBg` | `auto`, `classic`, `field` or `poster`: the closest of our scene backgrounds |
| `hook`, `structure` | how the first 3 s grab attention; the arc (hook → problem → points → payoff → CTA) with times |
| `graphics` | the **beat list**, one entry per graphic: `{"t": "0:04.5", "dur": 1.8, "what": "number counts up to 3x, huge, centred", "why": "makes the claim concrete", "kind": "scene\|overlay", "component": "BigNumber", "props": {...}, "motion": "pops in 6 frames, overshoot"}`. `component` is one of ours (`references/components.md` of the editor) or `NEW:<PascalName>` |
| `sound` | whooshes on which transitions, hits on reveals, music level, silences |
| `outro` | how it ends (the user's own outro replaces theirs) |
| `keep` | 3–6 bullet rules that carry the feel, concrete and numeric ("a graphic every 2–3 s", "captions 2 words, centre") |

Set `"status": "studied"` when no `TODO` is left (`python3 scripts/style_ref.py list` counts them).
Show the user the card in a few lines (what makes it work, the pace, the graphics you will reuse or build) before editing.

## 3. Build the missing graphics

For every `NEW:<Name>` beat that would be used again (or that is central to the look), build a component **in the
user's theme**, never in the reference's colours or typeface:
```bash
python3 scripts/grow_library.py new <PascalName> --kind scene|overlay --project <project> \
  --idea "<what it shows, from the beat>" --when "<when to use it>"
```
Write the real animation in `src/components/grown/<PascalName>.tsx` following the editor's `references/extending.md`
(tokens from `src/brand.ts`, `useSafe()` positions, `useSpringIn`/`useExit`, deterministic). Reproduce the reference's
**motion** (timing in frames, easing, order of elements) from the bursts, not its look. Then `npm run typecheck`,
render its Gallery still, `python3 scripts/grow_library.py check`, and replace `NEW:<Name>` in the card with `<Name>`.
A one-off beat that an existing component covers well enough: map it, don't build.

## 4. Edit with the card

Follow `video-motion-graphics-ai-editor` (onboarding check, project, transcription, clean speech) and plan with the style:
```bash
python3 scripts/quick_plan.py <project> --style <slug>
```
That applies the card's rhythm, transition cycle, zoom scales, caption style and scene background, and prints the beat
list. Fill the slots as the editor's §3 says, choosing graphics **from the beat list** wherever the user's words fit the
same kind of beat (a number → the card's number treatment, a comparison → its comparison treatment). The content
always comes from the user's video: never put the reference's claims or wording on screen.
The editor's rules still apply (pattern budget, reading time, facts and sources, safe zones, the user's outro).

## 5. Check against the reference

```bash
python3 scripts/style_ref.py compare <slug> <project>      # cuts/min, median shot, cutaway share, transitions, captions
node scripts/review.mjs <project> --safe                     # stills of the edit
```
Look at the edit's contact sheet next to the reference's `overview.jpg` and `shots.jpg`: same density of graphics,
same caption weight and position, same pace in the hook? Pace off by more than ~30 %: fix the rhythm in the card and
re-plan (`--force`), or add/remove cutaways. Then render and run the editor's final checks.

## Files

- `scripts/style_ref.py`: `add`, `list`, `show`, `compare`
- `knowledge/styles/<slug>/style.json` + `style.md`: the card (commit these if the user wants; images are gitignored)
- `reference-videos/styles/`: downloaded videos (gitignored, never committed)
- Learning general rules from many videos instead of copying one: skill `learn-motion-references`

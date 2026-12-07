---
name: video-motion-graphics-ai-editor
description: Edit talking-head and spoken video of any shape - vertical shorts (TikTok, Instagram Reels, YouTube Shorts), 4:5 and square feed posts, and 16:9 long form (YouTube, podcasts, talks, courses) - with motion graphics, b-roll, captions, fact/source tags and a branded outro, using Remotion + WhisperX word timestamps. Includes a first-run onboarding (dependencies, the user's own free Pexels API key, brand materials, a visual style, an outro), QA tools that measure the rendered file and every jump cut, and three levels - quick ("just edit this"), medium (a brief with context), advanced (exact clips, images and timestamps). Triggers - "edit this video", "make a short", "make a square/4:5 post", "edit this YouTube video", "add motion graphics", "add b-roll", "quick edit", "cut this for TikTok/Reels", "use this brief", "set up my brand", "install the video editor", "change my style", "change my outro".
---

# Video motion graphics AI editor

You are the editor. The video is **code**: you write `projects/<name>/plan.json` (the edit plan) and Remotion renders
it. You never touch a timeline GUI. WhisperX gives you word timestamps, so every visual lands on the word it
illustrates. The look (colours, font, boxes, backdrops, outro) comes from the user's **brand theme**, not from this file.

```
set up once ─► (clip-scout) ─► new_project ─► transcribe ─► clean speech ─► plan.json ─► pexels fill ─► validate ─► review stills ─► render ─► final_check
(onboarding)    long sources                                                ▲  you write this, by level   │              │ you LOOK at them        │ measure the file
                                                                            └──────────────── fix ◄───────┴──────────────┴─────────────────────────┘
```

Works with any agent that can run shell commands and read images (Claude Code, Codex CLI, …). Run everything from the
repo root. Python scripts run inside the venv: `source .venv/bin/activate` (or `.venv/bin/python`).

## 0. Is it set up? (check every session)

If the current folder has no `scripts/doctor.py`, you are outside the engine repo: this skill was installed globally, and the file
`ENGINE_DIR` next to this SKILL.md holds the repo path. `cd` there first.

```bash
python3 scripts/doctor.py          # add --json for machine-readable output
```
- Anything **required** is red → do the install steps in `references/onboarding.md` §1 (`bash scripts/setup.sh`).
- No `brand/brand.json` (doctor: "brand set up" is optional-red) and the user has not said "use the default" →
  run the **onboarding** (below) before editing anything. It takes a few minutes and makes every video on-brand.
- `PEXELS_API_KEY` missing → b-roll is limited to scenes and the user's own assets. Offer the Pexels step.
- Skim `references/grown-library.md` (ideas earlier runs added) next to `references/components.md` before you plan.

### Onboarding (first run, or "set up my brand" / "change my style" / "change my outro")

Full script with exact questions, commands and what to show: **`references/onboarding.md`**. In short, in this order:

1. **Dependencies**: `bash scripts/setup.sh` (Node, ffmpeg, Python venv with WhisperX). Fix what `doctor.py` reports.
2. **Pexels key**: the *user* creates their own free key at https://www.pexels.com/api/ (sign up → "Your API Key").
   Never use or invent a key, never print it, never commit it. It lives in `.env` (gitignored). Test: `python3 scripts/pexels.py check`.
3. **Branding materials**: name, handle, language of the videos, logo file, brand colours (offer `--suggest-colors` from
   the logo), font (Google Fonts name or a font file). Anything they don't have uses the style's defaults.
4. **Visual style**: run `node scripts/preview_styles.mjs`, open each `out/style-previews/<preset>.jpg` with the Read tool,
   describe the four options (**pulse** default · **block** · **clean** · **editorial**) and let the user choose. Their colours and font
   are applied on top of whichever preset they pick.
5. **Outro**: ask what they want at the end of each video: `logo-card`, `follow-card`, `minimal`, `custom` (their own image or
   clip) or `none`; the call to action text; which platforms and handles; optional sound; duration.
6. **Apply and check**: `python3 scripts/onboard.py …flags…` writes `brand/brand.json` and runs `scripts/apply_brand.py`.
   Show the result: `node scripts/preview_styles.mjs <preset>` and an outro still
   (`npx remotion still src/index.ts PostRoll out/outro.png --frame=45`). Iterate until they are happy.

### 0a. Long source? Scout the clips first (`clip-scout`)

When the source is a long recording (an episode, an interview, a talk) and the user wants clips from it, run the **`clip-scout`**
skill first (`.claude/skills/clip-scout/SKILL.md`). It decides *which* moments are worth editing and verifies every in/out and quote
against the transcript; this skill then decides *how* they look. Each chosen clip becomes its own project. Skip the scout when the
source is already a single clip (≈ ≤ 90 s), when the user pinned exact timestamps (advanced level), or when the whole recording is
the deliverable (a 16:9 edit of a full episode). Say in one line that you skipped it and why.

### 0a2. "Edit it like this video"? Use a style card (`match-video-style`)

When the user gives a video they like (a link or a file) as the model for the edit, follow the `match-video-style` skill:
`python3 scripts/style_ref.py add <link>`, study and fill the card, then plan with `quick_plan.py <name> --style <card>`
and check with `style_ref.py compare`. Existing cards: `python3 scripts/style_ref.py list`. Copy technique, never their assets or words.

### 0b. Clean the speech (default for every clip)

Cut dead air and filler sounds ("ehm", "uh", "um", breaths, a false start that repeats a word) before planning, unless the user
asks to keep the delivery raw. Do it **before** `quick_plan.py`, so slots snap to the cleaned timing.
- **Clip from a longer recording:** `cut_by_words.py` removes every gap between words; `splice_source.py --tighten` only shortens pauses
  (§2, "Clip from a longer recording").
- **A source that is already one clip:** `python3 scripts/tighten.py <name> --max-gap 0.45 --keep-gap 0.25` drops filler tokens and shrinks
  every long gap (Whisper often doesn't transcribe the "eee", so it sits in a gap). A hesitation Whisper glued *into* a word (one 1.2 s
  "that") needs `--cut` ranges: list suspiciously long words and cut the hesitation part. Keep `--keep-gap` ≈ 0.25 s; tighter sounds breathless.
  Re-running starts from `source_untight.mp4`, so run `fix_words.py` after the final tighten.
- Tightening leaves jump cuts (`project.json` → `joins`): `python3 scripts/face_zooms.py <name>` (after the cuts are planned) gives every
  face stretch and every join a new framing, so they read as punch-ins, not glitches.
- Never cut into a word or so tight that the speech sounds rushed; keep a short natural beat (≈ 0.15 s) at sentence ends.
- Report how much time was removed (original vs. final duration).

## 1. Pick the level

| Signal from the user | Level |
|---|---|
| Only a video (+ maybe one line: "quick edit", "make a short out of this") | **quick** |
| A filled `brief.md` or a paragraph of context: topic, audience, key points, CTA, tone | **medium** |
| Exact instructions: timestamps or phrases → specific clips, images or animations; provided asset files; exact texts | **advanced** |

If unsure, use **quick**, say which level you picked, and tell the user a brief would unlock medium.
Don't ask questions in quick mode. In medium/advanced, ask only about real ambiguities, in one batch.

## 1b. Pick the format

| Format | Size | For | Rhythm |
|---|---|---|---|
| `short` (default) | 9:16, 1080×1920 | TikTok, Reels, YouTube Shorts | social: a change every ~3 s, captions on, platform-UI safe zones |
| `portrait` | 4:5, 1080×1350 | Instagram / Facebook / LinkedIn feed posts | social, with an even feed margin (no platform UI on the picture) |
| `square` | 1:1, 1080×1080 | feeds, LinkedIn, ads | social; layouts scale to the shorter frame |
| `long` | 16:9, 1920×1080 | YouTube, podcasts, talks, courses, explainers | calm: cutaways only where they add information, captions off by default |

Pass it to `new_project.py --format …`; the user's words decide ("for Instagram feed" → `portrait`, "for YouTube" → `long`; no hint → `short`).
A source of another shape is cropped around the speaker (`source.focusX`). Everything format-specific is in **`references/formats.md`**.

## 2. Common pipeline

```bash
python3 scripts/new_project.py <name> <video> [--format short|portrait|square|long] [--level quick|medium|advanced]
python3 scripts/transcribe.py <name>          # language = the brand language; --model small (default on CPU) … large-v3 (best)
```
**Always** (every social clip, any source) run the face pass; it gives the renderer the face track for the no-cover rules:
```bash
.venv/bin/python scripts/analyze_faces.py <name>
```
Clips from tools that stack two speakers or burn in their own end card (OpusClip and similar, `references/opusclip.md`):
```bash
python3 scripts/detect_layout.py <name> [--outro-color RRGGBB]   # split-screen stretches + end card → project.json
.venv/bin/python scripts/analyze_faces.py <name>                  # then the face pass: who talks in each split-screen stretch
```
`quick_plan.py` then keeps cutaways/overlays off the end card and drops punch-ins during split-screen.

**No-cover rules (automatic, from `layout.faces` / `layout.speakers`):**
- **An overlay never covers the talking head.** The renderer measures each overlay and fits it into the free band above the hair. When the framing is too tight (a big face), the talking head shrinks into a **framed video card** just enough to open that band, and returns to full frame afterwards. Punch-in zooms pause meanwhile. Short overlays keep the face almost full size; long ones shrink the card more, so **keep a HookTitle to ≤ 2 lines (≈ 30 characters) and KeywordPops to one line + optional sub.**
- **Split-screen (9:16):** an on-face overlay is not drawn there. Use a **seam overlay** (`VsSeam`, `SeamTicker`, `NameTags`, `SeamBadge`: they sit on the seam between the two people) or `props.panel: true` (a panel over the **listener's** half), or put the idea on a full-frame cut.
- **Captions are always on** for social formats, over the face, b-roll and full-screen scenes, inside the safe zone. Scenes keep a band above the bottom safe line free for them. In split-screen the caption sits on the **listener's** side of the seam.
- Speaker detection is a mouth-motion guess. Check one split frame in review; if it's wrong, edit `layout.speakers` in plan.json (`"who": "top" | "bottom"`). To keep the same person in the upper half, set `layout.hostSwap` windows by hand.

Then read `projects/<name>/transcript.txt` and **proofread names**. Whisper misspells brands and names phonetically.
Fix them before planning, since they become captions: `python3 scripts/fix_words.py <name> "chat gee pee tee=ChatGPT"`.
Understand the argument and the one idea worth a clip, before you plan anything.

**Clip from a longer recording:** cut a wide window with ffmpeg, `new_project.py` it, transcribe it **once**, then pick word-exact ranges:
- `python3 scripts/splice_source.py <name> --tighten 0.45 --keep a-b c-d …` (jump cuts, long pauses shortened; add `--lull -32` when breathy
  pauses still drag), or `python3 scripts/cut_by_words.py <name> --spans a-b … --dry` to remove every gap between words (read its list of
  *voiced* gaps: usually fillers, sometimes words Whisper missed; re-run without `--dry`, `--drop` the filler words it wrote down).
- Both always cut from the original window (`source_window.mp4`), so re-run with new ranges rather than cutting a cut. Range edges snap to
  whole frames, and the window's transcript is kept as `transcript_window.json`.
- **Check every join:** `python3 scripts/seam_check.py <name>` must print OK. It reports clipped words, a retake left on both sides of a join,
  dead air and clicks at joins, and the stutters Whisper smooths over. `--probe` re-listens to every word that crosses a join (WhisperX on the
  cut vs. the uncut window) and tells Whisper's padding from a real clip, ~10 s per word. Fix the ranges, splice again, re-check.
- **Don't re-transcribe the spliced file**: Whisper drops and invents words at hard cuts. Map the window's words onto the cut:
  `python3 scripts/map_transcript.py <name>`, then `fix_words.py`.
- Two people on a side-by-side recording: `python3 scripts/shot_map.py <name>` maps who is on screen vs. who speaks; cover every shot of the
  *listener* with a cutaway and set `source.focusTrack` (with a `region` to show one person's half).
  Then `python3 scripts/two_shot_seams.py <name>` lists every side-by-side two-shot (even short ones `shot_map.py` merges away):
  each needs a `focusTrack` entry, or the vertical crop sits on the seam and shows a sliver of both people.

Shorts longer than ~60 s: pick the strongest 30–60 s window with a hook in the first sentence and a complete thought. Pass it as
`--start/--end` to `quick_plan.py`, or set `source.start` + `duration`.

After planning (per level, below):
```bash
python3 scripts/pexels.py fill <name>            # downloads b-roll/photos for cuts with `query` and no `src` (orientation follows the format)
python3 scripts/validate_plan.py <name>          # must print OK; read the warnings too (reading time, sources, repeats)
node scripts/review.mjs <name> --safe --edges    # stills + contact sheets in projects/<name>/review/
```
**Open every `review/sheet-*.jpg` with the Read tool and critique it** using the checklist in §6. `--edges` adds the second and the
last-but-one frame of every cutaway: that is where empty transition frames, half-built scenes and tags left behind by a wipe show up.
Fix the plan and re-review until clean. Then:
```bash
bash scripts/render.sh <name> preview            # optional half-res check
bash scripts/render.sh <name> final              # → projects/<name>/out/<name>-final.mp4
bash scripts/final_check.sh <name>               # loudness, true peak, black/frozen/flash frames, decode errors, dead air, length
```
`final_check.sh` must print OK before the video goes anywhere. Loudness off target or peaks above −1 dBTP: run it again with `--fix`
(−14 LUFS, picture untouched). Black frames are always a bug (a transition that starts empty, a cut past the end of a clip). A frozen-picture
warning is fine only when it's a deliberate still.

**One fix round.** Fix everything the review and the checks find in one go, then check once more. Small things the second check turns up
(a level, a frame) belong to the same round; anything bigger, tell the user in one line when you deliver.

**Outro.** Social clips end with the brand's outro (`plan.postRoll`, component `PostRoll`; set up in the onboarding, details in `references/components.md`).
`quick_plan.py` adds `"postRoll": {"duration": …}` automatically unless the brand's outro style is `none` or the source already
carries its own end card (`layout.outro`). It is appended **after** `duration`, so cuts, overlays and captions never touch it, and the edit's
own audio stops where it begins. Skip it with `quick_plan.py --no-post-roll` or by deleting the key; override per video with
`postRoll.cta`, `postRoll.style`, `postRoll.platforms`. Preview it alone with `npm run studio` → `PostRoll`. Review stills cover only the edit, so
check the end card with `ffmpeg -ss <duration+1> -i out/<name>-final.mp4 -frames:v 1 end.png`.

Report: the output path, the format and level used, a table of cutaways/overlays (time → what), the new library idea of this run (§9),
the `final_check.sh` result (loudness, peak), the Pexels credits (Pexels asks for attribution where practical) and, when the video shows
figures, the sources from `facts.md`.

## 2a. QA rules: measure the file, distrust Whisper

- **Measure the rendered file, never the log or the plan.** Length, streams, loudness and black/frozen frames come from ffprobe/ffmpeg on the MP4 (`final_check.sh`); the picture from frames of the MP4 (`review.mjs` renders the same composition, so it can't see encoding faults: look at a few frames extracted from the final too).
- **Check against the edit's intent, not the output.** Seam checks use the ranges you chose and the words as spoken before cutting (`seam_check.py`); a reference derived from the cut file inherits the very bugs you are looking for.
- **Whisper's blind spots** (plan around them):
  - it **pads word ends into pauses** by 0.1–0.4 s: word ends tell you roughly where a gap is, never how wide it is (the audio envelope does);
  - it **smooths a false start or a doubled phrase into one clean line** ("of a f-, f-, phenomenon" → one long "a"): a word of ≤ 3 letters lasting > 0.6 s is the tell (`seam_check.py` lists them);
  - it **invents connective words at jump cuts** and merges words differently on every run: never re-transcribe a cut and diff it; re-listen to one short window around the join and only ask *is the word there* (`seam_check.py --probe`);
  - **two consecutive words with the same start time** mean the timing is lost there: set the visual from the waveform, not from those times;
  - when two models disagree on a word (a name), re-transcribe a 1–2 s slice with the bigger model and design the graphic around the agreed reading; never alter the speaker's audio to fit a guess.
- **Auto-fix without asking** (then re-render and re-check): a join moved ≤ 0.5 s, a caption retimed to its spoken words, a level change ≤ 3 dB, an exact duplicate removed, a 25–30 ms fade at a click. Anything else (dropping content, restructuring, a creative change) goes to the user with the frame or timestamp. **At most 3 fix → re-render rounds**, then stop and report what is left.

## 2b. The user's own media and the pattern budget

- **Use the user's product media first.** When a folder (`assets/`, a shared drive link) holds product photos or clips, they beat stock and generic scenes. Look at EVERY file (contact sheet) and map files to sentences. If a clip's topic has no media in the folder, say so and use the code-drawn object scenes instead of stock.
- **Show media unaltered** when the source forbids edits (press kits, licensed footage): cuts get `"raw": true`, no `tint`, and the media scenes (`PhotoStack`, `Callouts`, `ZoomLens`, `ScreenClip`, `Lineup`, `DocumentHighlight`, `ThreadZoom`, `ReelDuo`) skip the film look automatically. Scaling, a card, a loupe or a label is fine; recolouring and grain are not. Downscale big photos to ≤ 2200 px and crop progress bars off screen recordings with ffmpeg before use.
- **Pattern budget (hard rule).** Patterns repeat across a batch and stop working: **a scene type appears at most once per video and at most once across the clips edited together**; neighbours also differ in tone. Plan the whole batch first (a table of clip → cut → scene), then fill. Prefer the media and object scenes, and invent a new scene (§9, `references/extending.md`) when no existing one shows the idea.

## 2c. Facts on screen

A wrong number on screen costs more than a dull cutaway. These hold at every level, for every topic that states facts.
- **The screen never says more than the source.** A "request for information" is not an "investigation", "considering" is not "launching", a quarterly figure is not an annual one. When the speaker overstates, the graphic follows the source, not the speaker.
- **A real figure carries its source in the same shot**: `"source": "IDC, Q3 2026"` on the cut, drawn as a small source tag that travels with the transition. Overlays (`StatBadge`) keep `source` as bookkeeping for `facts.md`.
- **Reported, not confirmed** (only a news report says it): the tag or the label says so, `"source": "reported by …"`.
- **No invented in-between values.** Exact figures (prices, results, benchmark scores) use `"count": false` on `BigNumber` / `StatBadge`, so the value lands at once. Count up only round, rhetorical numbers. Don't draw an axis or a scale the data doesn't have; a schematic (`GrowthCurve`, `Gauge`) shows a shape, never fake tick values.
- **Name the reference.** "Doubled" since when? "Cheapest" compared with what? Put the baseline in the label or the title.
- **Footage keeps its own identity.** Illustrative b-roll never gets a place, date or company label it doesn't have.
- **`projects/<name>/facts.md`** (template: `templates/facts.md`): one row per on-screen figure or claim with the source URL and the source's own wording. Fill it while planning; the validator asks for it when the plan shows figures. Report it to the user with the credits.
- **When the source is a document** (article, press release, filing, report), show it: `DocumentHighlight` puts the page on screen with the line highlighted and the number reset in big type.

## 2d. Looks beyond the default

The theme sets the look (`references/style-guide.md`). Two plan-level variants exist for social formats:
- **`"sceneBg": "field"`**: every scene sits on a light moving dot field, alternating with floating icons on it; saturated scene tones turn light. Calm and consistent across a batch.
- **Poster look**: `"sceneBg": "poster"` (dot lattice + floating icons behind every scene, `cut.icons` picks which) plus, for a 9:16 short from a 16:9 source, `"faceCard": {}`: the speaker lives in a framed window the whole time, captions sit below it and overlays in the band above, so nothing ever covers the face. Prefer the icon components there (`IconFlow`, `IconStat`, `IconPop`). Use it when the user wants the face never covered, or asks for this look.
- **Caption styles** (`captions.style`; omit it to follow the theme): `outline` (bold, outlined, active word in the primary colour), `white` (white fill, dark outline, no accent colour: the most legible), `plain` (UPPERCASE, airy tracking, no emphasis; goes with the poster look), `clean` (soft shadow; the default for `long`).

## 3. QUICK: rhythm-first, zero questions

The rule for social formats (`short`, `portrait`, `square`); for `long` see `references/formats.md`:
- **About every 3 s the face cuts away** to b-roll, an image or an animated scene.
- **A cutaway is ≤ 5 s, ideally 1.5–3 s.** Then back to the face, with a new punch-in framing.
- **While the face is on screen there is a motion graphic on top** (keyword, stat, explainer card…), inside the safe zone.
- Hook: the first ~2.5 s stay on the face with a `HookTitle`. The last ~2 s stay on the face with a `CTA` or the payoff.

Steps:
1. `python3 scripts/quick_plan.py <name>` builds the skeleton. Cut slots are snapped to pauses and word starts, with alternating zooms, a `HookTitle` slot and one overlay slot per face stretch. Each slot carries `spoken`, the words said during it.
2. Replace every `"TODO"` in `plan.json`. For each **cut slot**, choose:
   - a **number, price, percentage or multiplier** in `spoken` → `scene: BigNumber` (or `BarChart` if two or more numbers are compared). A real figure → `"count": false` + `"source"` on the cut (§2c)
   - **"the report / the article / the company says…"**, a quoted line, a filing or press release → `scene: DocumentHighlight` with a screenshot of the page
   - **"X vs Y", "instead of", "compared to"** → `scene: Versus`
   - an **enumeration** ("three things", "first, second") → `scene: ListScene`
   - **the key claim of the video** → `scene: KineticTitle` (≤ 7 words)
   - **someone prompting / chatting with an AI** → `scene: ChatMock` with the actual prompt as the message
   - **cause → effect, a process, a chain, "A needs B to…"** → `scene: FlowDiagram` (2–4 short nodes), or `IconFlow` (big icons joined by arrows)
   - **an open question, doubt** → `scene: BigQuestion`
   - **a mechanism** (a system checks/sorts/decides, something speeds up, grows, outgrows, races, is blocked, heads somewhere, rises or falls) → a **schematic scene** from components.md: `DecisionCard`, `SortingPipeline`, `Blockers`, `GrowthCurve` / `IntervalTimeline`, `ReleaseRace`, `Outgrow`, `PredictionCard`, `Trajectory`, `Gauge`. **Aim for at least half the cutaways in a short to be schematics or ChatMock/FlowDiagram.**
   - **a news-style statement** (someone wins/loses, overtakes, lags behind, opens up, goes from a few users to everyone) → a **story scene**: `Verdict`, `RankSwap`, `LaggardRace`, `Hub`, `Crowd`, `OrgChart` (one person over a whole organisation).
   - **a familiar object or place** → a **world scene**: a price → `PriceTag` / `PriceDrop`, a date → `CalendarDate`, countries → `WorldMap` / `CountryMap`, a launch or news → `PhoneNotification` / `Newspaper` / `NewsTicker` (overlay), history → `EventTimeline`, money or a deal → `MoneyFlow` / `Acquisition`, pros and cons → `Balance`, search → `SearchBar`, an upgrade → `BeforeAfter`, a stack → `LayerStack`, battery → `Battery`, code or agents → `Terminal` / `WindowStack`, a table → `Spreadsheet`, a quote from someone → `SocialPost`.
   - **topical kits** (space, the Moon, rockets, Voyager, orbital data centres, AI film-making, and the fresh/topical sets): check `components.md` when the topic matches; their props are text, so they work for any story on that subject.
   - **Backgrounds**: keep `"sceneBg": "auto"` (set by quick_plan) unless the brand uses `field` or `poster` (§2d). Override `bg` on a cut when a backdrop fits the content: `grid` for how it works, `rays` for a winner or reveal, `split` for comparisons, `rings` for announcements, `tape` for news, `icons` for a product or service world.
   - **Keep videos from looking alike**: `validate_plan.py` warns about scenes repeated across recent projects; pick fresh ones where the content allows.
   - Long ideas can span two cutaways with the face in between: continue the same scene (`DecisionCard` / `ChatMock` with `instant`) so it reads as one build-up.
   - a **named product or brand** → `type: image` + the product image if the user provided one, otherwise `ProductShowcase`/`KeywordPop`
   - **B-roll only when you find a clip that is genuinely relevant** to what's said at that moment (the speaker says "editor" → an editor marking up a manuscript; "server room" → servers). Look actively: several queries and `pexels.py search`, not just the first hit. Not relevant: mood-only matches and generic AI stock (robot hands, binary code, random crowds, someone staring out a window). When no relevant clip exists, build a motion graphic from the content instead. There's no quota. Dark stock on a light theme: `"brightness": 1.6–1.9`.
   - After `pexels.py fill`, look at a frame of every clip and reject anything that doesn't pass that test.
   - **Go beyond repeating the words**: build schematics and scenes that show how things work (`references/motion-principles.md` → "Go further than the words"). A cutaway that only shows the spoken sentence as text is the weakest option.
   - Motion rules (`references/motion-principles.md`): cut on action/at the peak of the ease curve, one animated text at a time, focus on one element (earlier ones dim), texture everything (the theme's `look` does it), a landed title is still.
   - Never three identical scene types in a row. Rotate tones (`secondary` → `primary` → `paper` → `dark`).
   - `transition`: mostly `cut`. Use `whip`/`zoom`/`slide` on every 2nd–3rd cutaway for energy, `flash` for a reveal, `iris` after a "click / start" moment, `dip` before a punchline, `dots` (halftone wipe) or `squares` (growing squares from the corner) for a calm section change. Every non-cut transition needs a reason on screen. `box` is the signature reveal, so use it sparingly (1–2× per short).
3. For each **overlay slot** (on the face), prefer an **`Explainer`** when the stretch explains something: a live scene in a card above the face (a `CountryMap` for places, `LayerStack` for infrastructure, `Versus` for "X, not Y", `DecisionCard` for an argument), so the face stays on while the mechanism is shown. Otherwise pick the one thing worth reinforcing: `KeywordPop` (2–3 words, not a verbatim caption), `StatBadge`, `IconBurst` (a thing: cloud, chip, robot…), `NewsTicker` (a fresh announcement), `QuoteBubble` (someone is quoted), `MeterBar` (risk / battery / hype as a value), `Pointer` (look at this), `ListOverlay`, `ProductCard`, `GuestCard` (a guest's name and role on first appearance). Vary them: the same overlay type at most twice per short. If nothing fits, **delete the slot**: an empty face stretch is better than noise. Last slot: `CTA` ("Follow for more", "Full video on YouTube") or the payoff.
4. `captions.emphasis`: 3–6 words (names, numbers, the keyword) that get the highlighted box (`outline` caption style only; `white` and `plain` ignore it).
5. When b-roll is justified, queries must be concrete and visual in English: `"editor red pen editing manuscript"`, not `"productivity"`.

## 4. MEDIUM: brief-guided

Input is `projects/<name>/brief.md` (template: `templates/brief-medium.md`) or context in chat.
1. Read the brief and transcript, then write a 5–10 line **edit concept**: the hook, what the viewer should remember, the visual motifs, and which moments get scenes. Show it to the user only if the brief asks for approval.
2. Run `quick_plan.py` with rhythm options from the brief: pace fast → `--head 2.5 --insert 1.8`, calmer → `--head 4 --insert 2.5`.
3. Fill slots as in quick, but:
   - the brief's **key message** gets a `KineticTitle` or `HookTitle`, and its **keywords** go into `captions.emphasis` and `KeywordPop`s
   - its **sources** go on the figures they back (`source`, `facts.md`)
   - honor **b-roll themes / avoid lists** in every Pexels query
   - use the brief's **CTA** text verbatim
   - move or merge slots so the brief's **must-show moments** land exactly on their words (search `transcript.json` for the word, then use its `s`/`e`)
4. Keep the quick-mode limits (≤ 5 s cutaways on social formats) unless the brief overrides them.

## 5. ADVANCED: exact shot list

Input: `templates/brief-advanced.md` filled in, plus files in `projects/<name>/assets/`.
1. Parse the shot list. Each row is **anchor (timestamp or quoted phrase) → element → content**. Resolve every phrase to times with `transcript.json`: the start is the first word's `s`, and the end is the last word's `e` plus about 0.3 s.
2. Build `plan.json` **by hand** (no quick_plan), or run quick_plan and then overwrite the slots the brief pins. Rows marked `LOCKED` must match exactly. You fill the gaps with medium-level judgement, unless the brief says "only what I listed".
3. Specific Pexels clips: `python3 scripts/pexels.py get <name> <id>`. To browse: `python3 scripts/pexels.py search "<q>"`.
4. User files: copy them into `assets/` (don't symlink files, because Remotion won't serve them). Logos, screenshots and packshots: `fit: "contain"`. Photos and footage: `fit: "cover"`.
5. If the brief asks for a visual that no component covers, **build a new component** (§9, `references/extending.md`), register it, and add it to `references/components.md`, so the library grows.
6. Before rendering, print a table of each LOCKED row → what you placed and when, so the user can verify.

## 6. Review checklist (for every contact sheet)

- Text is inside the safe zone. With `--safe`, the blue areas are platform UI (9:16) or the feed margin, and nothing important may sit there.
- No graphic covers a face (the renderer handles it when `layout.faces` exists; the validator warns when it doesn't). In split-screen stills, seam overlays cover only the shoulder strip and both faces are fully visible; a panel covers the person who is **not** talking. If not, fix `layout.speakers`.
- Captions are visible in every still (face, b-roll, scenes) and inside the safe zone; no scene element sits under them.
- No text over busy b-roll without its box. Nothing is cut off, and no line holds a single orphaned word.
- Numbers are fully counted up by mid-cutaway (or land at once with `count: false`). Units are glued (`$699` / `699 €` never wraps).
- **Every figure has its source tag** in the same shot, and the on-screen wording matches `facts.md`.
- Neighbouring cutaways differ in type and tone, so it doesn't read as the same card three times.
- B-roll matches what is being said at that moment. Clips with watermarks, burned-in text or other people's logos are rejected.
- The language's special characters render (diacritics, umlauts, Cyrillic …). If a glyph is missing, the font lacks it: change `font` in brand.json.
- **Scenes fill the frame.** Scene text must be readable on a phone: when the build-up sits small in the middle with big empty areas, shorten the strings or raise the size (scene text ≈ 70–110 px on 1080 wide).
- **Sample build-up scenes 2–3 times** (`--times` at ~35 %, 65 %, 92 % of each cut). A middle frame alone hides a step that lands late or never.
- **Edge frames** (`--edges`): the second frame of every cutaway already has picture (no empty background, no half-transparent card), and the last-but-one frame isn't still building. A transition that starts empty gets its animation started earlier or a `cut` instead.
- **Reading time**: every text stays until it can be read. The validator warns from ~letters ÷ 15 + 0.8 s; fix by cutting words first, holding longer second. Fast comes from fewer words per screen, not from shorter holds.
- **Nothing flat for more than ~1 s inside a cutaway**: something is building, counting, drawing or pushing in. A finished scene that just sits there is the moment to cut back to the face.
- **Masked or wiped elements don't peek**: text that rises out of a mask is fully hidden at its first frame; a label or tag belonging to a shot moves with that shot's transition.
- **Motion craft** (`motion-principles.md` Part E): a landed title is still; no loops standing in for motion; not every element enters the same way.
- Text on dark tones (`dark`, and `secondary` when it is dark) must be light, never dark on dark. Text colour in the brand colour must contrast with its background.
- Stickers and emoji never sit on a face (in split-screen they easily land on the other speaker's head). When in doubt, leave them out.
- The brand shows: logo/watermark where intended, colours and font consistent, the outro matches what the user chose.

## 6b. Revision rounds (the user's notes)

- **Look before you fix.** Map each note's timestamp to the version the user watched (times move between versions), grab that exact frame or listen to that exact second, and decide what the note means. After the fix, show the same moment from the new render.
- **A note is a calibration, not a single fix.** "Cut the breath here" usually means the whole video's pause standard is too loose: apply it everywhere it fits and say so ("tightened all 6 similar pauses, not just 0:14").
- **Flag, don't widen.** A similar issue they didn't mention gets a one-line offer ("0:38 has the same stumble, milder: cut it too?"), not a silent change. Never re-open a decision they already made.
- **New version = new file.** Never overwrite a delivered render: `out/<name>-final-v2.mp4`, and say what changed in the first lines of the reply.
- **Timing notes** ("not in sync with my voice") are usually Whisper mis-timing (two words sharing a start): set the time from the waveform.
- **Under-delivery is a risk too.** When a cut feels flat, the fix is usually more ambition grounded in the real footage (the picture moving, real screens and products, a scene that builds), not more polish on the same restraint.

## 7. Sources

- **OpusClip and similar clip makers** (they bake in their own captions): `references/opusclip.md`.
- **A long recording** (episode, interview, talk): `clip-scout` first (§0a), then "Clip from a longer recording" in §2.
- **Any other shape than the format you render**: the renderer crops around the speaker; see `references/formats.md`.

## 8. Formats in detail

`references/formats.md`: 9:16, 4:5, 1:1 and 16:9: what each changes (rhythm, captions, safe area, which components to prefer), how
long-form edits differ (chapters, lower thirds, product cards, cutaways only where they add information) and how to add another size.

## 9. Grow the library (default: one new idea per run)

Unless the user opts out, every editing run ends by **adding one new motion-graphic idea** to the library, so the engine keeps
growing and videos stop looking alike.
1. **Find the gap.** While planning you hit a sentence where no existing scene/overlay showed the idea well (you reached for a plain `KineticTitle`, or the same scene twice). It must be **new**: not in `components.md`, not in `grown-library.md` (`grow_library.py list`).
2. **Make it reusable, not video-specific:** a pattern (a shelf, a meter, a tug-of-war), props for the content, ≤ 5 text props, works in every format, built from the theme (`BrandBox`, `Icon`, `edge()` / `hardShadow()`, the motion rules). Kinds: `scene` (full-frame cutaway), `overlay` (on the face), `split` (on the split-screen seam); alternate kinds across runs.
3. **Scaffold and build:**
   ```bash
   python3 scripts/grow_library.py new <PascalName> --kind scene|overlay|split --project <name> \
       --idea "what it shows" --when "the kind of sentence that triggers it" --sample '{"label":"…"}'
   # write the real animation in src/components/grown/<PascalName>.tsx
   npm run typecheck
   npx remotion still src/index.ts GalleryShort out/idea.png --frame=<its gallery frame>   # LOOK at it (Read the png)
   python3 scripts/grow_library.py check
   ```
   The scaffold registers it everywhere (Remotion maps, validator, Gallery, the generated `grown-library.md`). Use it in **this** video if it fits (pattern budget applies), otherwise it is there for the next one.
4. Mention the idea in the report: name, what it shows, when to use it.

## References

- `references/onboarding.md`: the first-run script (dependencies, Pexels key, brand questions, style, outro)
- `references/style-guide.md`: the theme system, the four presets, tokens, type, boxes, motion, copy rules
- `references/formats.md`: 9:16, 4:5, 1:1 and 16:9, long-form editing, adding a size
- `references/components.md`: every scene, overlay, backdrop and transition with props (**check before inventing**)
- `references/grown-library.md`: ideas added by earlier runs (generated)
- `references/plan-schema.md`: the plan.json format and a full example
- `references/safe-zones.md`: platform UI areas, feed margins and layout bands
- `references/motion-principles.md`: timing and easing rules, plus lessons from reference videos (B), news/data films (C), a production pipeline (D) and HTML video frameworks (E)
- `references/sound.md`: mix levels, effect placement and how to verify the mix in dB
- `references/broll-and-assets.md`: Pexels queries, product images, honest footage, licensing
- `references/extending.md`: adding components, presets or templates, the library-growth loop, ideas not built yet
- `references/opusclip.md`
- `templates/`: `brief-medium.md`, `brief-advanced.md`, `facts.md`

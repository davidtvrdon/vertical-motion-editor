# Formats

The engine renders four shapes. Pick one with `new_project.py --format …` (it is stored in `project.json` and `plan.json → format`).
Everything except `long` is a **social clip**: the quick-level rhythm, captions on, the no-cover face logic and the brand outro apply.

| Format | Size | Typical use | Safe area | Default captions |
|---|---|---|---|---|
| `short` | 9:16 · 1080×1920 | TikTok, Instagram Reels, YouTube Shorts | the platforms' UI (`safe-zones.md`, `platform`) | on, theme style |
| `portrait` | 4:5 · 1080×1350 | Instagram / Facebook / LinkedIn feed | even feed margin (70 / 64 / 90 / 64 px) | on, theme style |
| `square` | 1:1 · 1080×1080 | feeds, LinkedIn, ads, carousels with video | even feed margin; layouts scale to 0.8 | on, theme style |
| `long` | 16:9 · 1920×1080 | YouTube, podcasts, talks, courses, explainers | 5 % title-safe | off (`clean` when on) |

Components are designed once and scale with `safe.u` and the safe area, so every scene and overlay works in every format. Check
every scene in review anyway: text that fits a tall frame can be tight in a square one (shorten the strings first, then the size).

## A source of another shape
The renderer crops the source around the speaker: set `source.focusX` (0–1, the face position across the source width; `focusY` for height).
`new_project.py` warns when the source is much wider than the format. Two people side by side in a wide shot do not fit a tall frame: cut
between them with `source.focusTrack` (output-time windows with an `x` each; a `region` keeps one person's half), use `shot_map.py` to find
who is on screen, or record in the target shape. A vertical source rendered as `long` is cropped to a horizontal band of the face:
prefer a social format for it, or record landscape.

## Social formats (`short`, `portrait`, `square`)
Follow the quick/medium/advanced levels in SKILL.md as written. Differences between them:
- **`short`**: the platforms draw their UI over the frame; keep everything inside `safe-zones.md`. Split-screen layouts and the poster look's
  `faceCard` exist only here.
- **`portrait` / `square`**: no platform UI on the picture, so text can sit closer to the edges; captions still keep their band. The frame is shorter,
  so prefer scenes with fewer stacked elements (`BigNumber`, `Versus`, `IconStat`, `DocumentHighlight`) over tall lists, and keep HookTitles to
  one line where you can. Pexels searches use square/portrait orientation automatically.
- Rhythm, pattern budget, facts and QA rules are the same in all three.

## Long form (`long`)
Long form is about **information**, not retention tricks. The face (or the two-shot) is the default; cut away only when a picture says
something the voice can't.

```bash
python3 scripts/new_project.py ep-56 ~/Videos/ep56.mp4 --format long --level medium
python3 scripts/transcribe.py ep-56          # a 60-min large-v3 run on CPU takes a while; --model medium for drafts
```

| Moment in the transcript | Element |
|---|---|
| a new topic ("next up…", news item #n) | `ChapterCard` cutaway, 2.5 s (`number`, `title`) |
| a guest's first appearance / first time speaking | `LowerThird` or `GuestCard` (name, role), 4–5 s |
| a named product | `ProductCard` overlay (5–8 s) while talking about it; `ProductShowcase` cutaway for the hero moment |
| a price or spec, a statistic | `StatBadge` overlay or `BigNumber` cutaway (`count: false` + `source` for real figures) |
| a comparison | `Versus` / `BarChart` cutaway, 4–6 s |
| a mechanism being explained | `Explainer` overlay (a live scene in a card, the speaker stays visible) or a schematic cutaway |
| a place, event or physical thing | b-roll 3–6 s (landscape), `fit: cover` |
| a quote from someone | `QuoteCard`, 4–6 s |
| a screenshot / article / post the hosts talk about | `DocumentHighlight` (an article or filing) or `type: image`, `fit: "contain"` (the user supplies the file) |

Density: one visual event every 20–60 s. Chapters are signposts: a 60-min episode typically has 6–10. Captions are off by default
(`captions.enabled: false`); turn them on (`style: "clean"`) for accessibility or social cut-downs. Cutaways can run up to 8 s.

Workflow:
1. Read `transcript.txt` fully. Write a **chapter list** (timestamp, title ≤ 5 words) and an **asset list** (products, people, data), and show both
   to the user before building at medium/advanced level.
2. Optional skeleton: `python3 scripts/quick_plan.py <name> --format long` (18 s head / 4 s insert defaults), then delete the slots that carry no
   information. For long form it is often simpler to build `cuts[]` directly from the chapter and asset lists.
3. The chapter list doubles as YouTube chapters: output it in `mm:ss Title` format for the description.
4. Facts rules (SKILL.md §2c) apply: `source` on every figure, `facts.md` per episode. In a news round-up **date every story** (the items happened on
   different days): in the chapter card, the lower third or the source tag.
5. Chapter seams: let the next segment's voice start under the end of the previous picture (J-cut) or the reverse (L-cut) instead of a hard stop.
6. Review with `node scripts/review.mjs <name> --edges`; long plans produce many stills, so review in chunks (`--times`).
7. Render. A long render takes a while (roughly real-time × 2–6 depending on the machine): render the `preview` of a 2–3 min section first by
   temporarily setting `source.start` + `duration`. Then `bash scripts/final_check.sh <name>`.

## Adding another size
Add it to `SIZE` in `src/Root.tsx`, `Format` in `src/types.ts`, `insetsFor` / `FORMAT_U` in `src/lib/safe.tsx` (safe area and layout scale) and
`FORMATS` in `scripts/common.py`. Render the Gallery in the new size (`npx remotion render src/index.ts Gallery<Name> …`) and look at every scene.

## Adjusting the look for another use
Everything visual is in the theme (`style-guide.md`). A corporate explainer, a course, a news clip: pick `clean` or `editorial`, set the brand
colours, use `box.style: flat`, lower the `look` values, and keep the scene library: it is not specific to any topic.

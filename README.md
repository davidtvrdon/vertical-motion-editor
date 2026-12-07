# Video Motion Graphics AI Editor

An **AI-agent skill + Remotion engine** that edits talking-head video in **every shape** (9:16 shorts for TikTok, Reels and YouTube Shorts; 4:5 and 1:1 feed posts; 16:9 long form for YouTube, podcasts and courses) the way a motion designer would:
animated scenes that illustrate what's being said, relevant b-roll, word-by-word captions, punch-in cuts on a steady rhythm, and a branded outro.
Works with **Claude Code, Codex CLI, Cursor, Gemini CLI**, or any agent that can run shell commands and look at images.

```
your video ─► (clip-scout picks the best moments) ─► WhisperX word timestamps ─► tighten pauses/fillers ─► agent writes plan.json ─► Pexels b-roll ─► validate ─► review stills ─► Remotion MP4 ─► final check
```

Every visual lands on the word it illustrates. The agent never opens a timeline: the video is code (`plan.json`), rendered by [Remotion](https://www.remotion.dev/).
The look is **yours**: you pick a visual style and bring your logo, colours, font and outro.

## Install (about 10 minutes, once)

**You need:** a computer with [Node.js](https://nodejs.org) 18+ (20 recommended), [ffmpeg](https://ffmpeg.org), Python 3.10–3.13, ~6 GB free disk, and an AI coding agent.
macOS/Linux directly; on Windows use WSL.

```bash
git clone https://github.com/davidtvrdon/video-motion-graphics-ai-editor.git
cd video-motion-graphics-ai-editor
bash scripts/setup.sh        # npm packages, Python venv + WhisperX, sound effects, health check
```

Then open your agent in this folder and say:

> **Set up my brand.**

The agent runs the onboarding (`.claude/skills/video-motion-graphics-ai-editor/references/onboarding.md`) and walks you through:

| step | what happens |
|---|---|
| 1. Dependencies | `scripts/doctor.py` checks everything and tells you the exact command for anything missing |
| 2. **Your Pexels key** | free stock video and photos for b-roll. You create your own key at **https://www.pexels.com/api/** (sign up → "Your API Key") and it is stored in `.env`, which is never committed |
| 3. **Branding materials** | brand name, handle, language, logo (PNG/SVG), colours (it can suggest them from your logo), font (any Google Font, or your own file) |
| 4. **Visual style** | it renders previews of four styles with your brand applied and you choose |
| 5. **Outro** | what closes every short: logo card, follow card with your handles, a minimal call to action, your own image/clip, or nothing; plus the call-to-action text, platforms, sound and length |
| 6. Check | it shows you a style sheet and an outro still, and you tweak until you like them |

Prefer a terminal wizard? `python3 scripts/onboard.py` asks the same questions. Everything is saved in `brand/brand.json` (editable by hand), and `python3 scripts/apply_brand.py` rebuilds the theme.

### The four styles

Preview them any time: `node scripts/preview_styles.mjs` → `out/style-previews/*.jpg`.

| | |
|---|---|
| **pulse** (default) | bold modern pop: rounded cards with hard offset shadows, lime / indigo / ink |
| **block** | neo-brutalist stickers: 3D extruded blocks, thick outlines, yellow / pink / black |
| **clean** | minimal and calm: soft rounded cards, one blue accent; good for business and education |
| **editorial** | magazine / documentary: serif type, paper texture, film grain, vermilion / teal |

Your colours, font and logo are applied on top of whichever style you pick. You can also add presets (`src/theme/presets.json`).

### Optional: use it from any folder

Inside this repo the skill is found automatically (`.claude/skills/`, plus `AGENTS.md` for other agents). To use it from any folder:
`bash scripts/install_skill.sh` (Claude Code) or `bash scripts/install_skill.sh <your agent's skills folder>`.

## Editing a video: three levels

Open your agent in this folder and talk to it.

**Long episode first?** Give the agent the whole podcast or talk and the `clip-scout` skill reads the full transcript, picks the strongest self-contained moments, verifies every timestamp and quote by script, and cuts each one into its own project:
> Find the best clips in ~/Videos/episode-12.mp4.

**Quick** (30–60 s short, no brief). Every ~3 s the face cuts to b-roll or an animation (≤ 5 s), and motion graphics go over the face inside the platform safe zones:
> Quick edit ~/Videos/clip.mov.

**Any shape.** Say the format and the layout, captions and safe zones follow it:
> Quick edit ~/Videos/clip.mov as a 4:5 feed post. · Make a square version. · Add chapter cards and lower thirds to ~/Videos/episode.mp4 (16:9).

**Medium** (context and guidance). The agent creates `projects/<name>/brief.md` from a template for you to fill in, or you write the context in chat:
> Edit ~/Videos/clip.mov, medium level. Audience: beginners. Key message: the base model is great for students, not for pros. Emphasise price and RAM. CTA "Full video on YouTube".

**Advanced** (exact clips, images, texts). Fill the shot-list table in `templates/brief-advanced.md` (phrase → element → file/props, with `LOCKED` rows) and put your files into `projects/<name>/assets/`:
> Edit ~/Videos/clip.mov, advanced. The brief is in projects/clip/brief.md, assets are in the folder.

### Edit it like a video you like (`match-video-style`)

Seen a Reel, Short or TikTok whose editing you love? Paste the link next to your own clip:
> Edit ~/Videos/clip.mov like this one: https://www.instagram.com/reel/…

The agent then:
1. **Measures the reference.** It downloads it with `yt-dlp` and records the cut rhythm, the shot list, the speaking pace and still frames of every shot.
2. **Writes a style card** (`knowledge/styles/<name>/style.md`) and shows it to you, for example:
   > *Fast and punchy: a cut every 1.8 s, the first 2 s on the face, then a graphic or b-roll every 2–3 s. Captions: 2 words, white, uppercase, centred. Punch-ins alternate 1.0 / 1.2. Transitions: mostly hard cuts, a whip every third cutaway. Graphics: a giant counting number for every figure, a two-column comparison, an emoji pop on the punchline.*
3. **Builds any missing graphic** (for example that two-column comparison) as a new component in **your** colours, font and box style.
4. **Edits your clip to the card**: same pace, caption treatment, zooms and kinds of graphics, but your words, your footage, your brand and your outro.
5. **Checks the result** against the reference (pace, cutaway share, transitions) before rendering.

It copies the *technique*, never the creator's logo, footage, music or words. Only use videos you are allowed to study. If a link needs a login (Instagram often does), download the video yourself and give the agent the file instead. Cards are saved, so later you can just say:
> Edit ~/Videos/next-clip.mov in the "punchy-reel" style.

By hand:
```bash
python3 scripts/style_ref.py add "https://www.youtube.com/shorts/…" --name punchy-reel   # or a local file
#   … the agent studies the stills and fills knowledge/styles/punchy-reel/style.json …
python3 scripts/quick_plan.py demo --style punchy-reel      # plan with the card's rhythm, captions, zooms, transitions
python3 scripts/style_ref.py compare punchy-reel demo       # the edit's pace next to the reference's
python3 scripts/style_ref.py list                           # your saved style cards
```

Output: `projects/<name>/out/<name>-final.mp4`, plus the Pexels credits and a `facts.md` with the source of every figure shown on screen. Your outro is appended automatically.

### Manual commands (what the agent runs)
```bash
source .venv/bin/activate
python3 scripts/new_project.py demo ~/Videos/clip.mov --level quick --format short   # short | portrait | square | long
python3 scripts/transcribe.py demo                   # language from your brand; --model small|medium|large-v3
python3 scripts/tighten.py demo                      # cut fillers (um, uh, er …) and dead air, then re-transcribe
python3 scripts/fix_words.py demo "chat gee pee tee=ChatGPT"   # proofread names for the captions
python3 scripts/analyze_faces.py demo                # face track: graphics never cover the face
python3 scripts/quick_plan.py demo                   # rhythm skeleton → projects/demo/plan.json
#   … the agent fills the TODO slots …
python3 scripts/pexels.py fill demo                  # download b-roll for cuts with a query
python3 scripts/validate_plan.py demo              # timing, files, repetition, reading time, sources
node scripts/review.mjs demo --safe                  # stills + contact sheets → projects/demo/review/
python3 scripts/seam_check.py demo                   # listens to every cut for clipped words
bash scripts/render.sh demo final
bash scripts/final_check.sh demo                     # loudness (−14 LUFS), peaks, black frames
npx remotion studio src/index.ts --props=projects/demo/plan.json --public-dir=projects/demo   # scrub interactively
```

## What's inside

- **~150 animated scenes** (numbers, comparisons, schematics, chat windows, world maps, timelines, news cards, space/launch/film kits, icon flows, poster layouts …) and overlays (hook titles, keyword pops, stat badges, lower thirds, explainers, guest cards, CTAs), plus a set of code-drawn icons in your colours. Browse them: `npm run studio` → `GalleryShort` / `GalleryPortrait` / `GallerySquare`. Catalog: `.claude/skills/video-motion-graphics-ai-editor/references/components.md`.
- **Every format**: 9:16, 4:5, 1:1 and 16:9 from the same plan (`references/formats.md`); safe zones, caption size and layout adapt per format.
- **Smart layout**: the face track keeps graphics off the talking head; split-screen clips get graphics on the listener's half; captions stay inside the platform safe zones.
- **Clip scout**: finds and verifies the best moments of a long episode before editing.
- **Match a video you like**: paste a YouTube / Instagram / TikTok link (or a file) and say "edit mine like this". The agent measures its pace, studies its captions, zooms, transitions and graphics, writes a style card, builds any missing graphics in *your* theme and edits your video to that card (`scripts/style_ref.py`, `quick_plan.py --style`). It copies the technique, never the creator's logo, footage, music or words.
- **Clean speech**: filler words and dead air are cut word-exact before planning; `seam_check.py` listens to every cut.
- **A rhythm engine** that snaps cuts to pauses and word starts, plus a validator that checks timing, files and repetition.
- **Film look** (grain, paper texture, gate weave, aberration), tuned per style.
- **Review loop**: the agent renders stills and looks at them before the final render, then checks loudness and black frames after it.
- **Honest facts**: every number on screen carries a source tag, logged in `facts.md`.
- **A growing library**: each run adds one new motion-graphic idea (`scripts/grow_library.py`), so the catalogue keeps growing.

## Dependencies at a glance

| | what | for |
|---|---|---|
| system | Node.js 18+, npm, ffmpeg/ffprobe, Python 3.10–3.13 | everything |
| npm | `remotion`, `@remotion/cli`, `@remotion/bundler`, `@remotion/renderer`, `@remotion/fonts`, `@remotion/media-utils`, `react` 19, `typescript` | rendering |
| npm (maps) | `d3-geo`, `topojson-client`, `world-atlas` | map scenes |
| pip | `whisperx` (PyTorch), `numpy`, `pillow`, `opencv-python-headless`, `yt-dlp` | transcription, analysis, sound effects, reference downloads |
| accounts | a free **Pexels** API key (yours) | b-roll |
| network (once) | npm, pip, Hugging Face (Whisper models), Google Fonts, Remotion's headless Chrome | downloads |

Optional: HuggingFace token (speaker labels), an NVIDIA GPU (fast transcription), `yt-dlp` (installed by setup; downloads reference videos from a link), the OpusClip connector (`references/opusclip.md`).

## Layout

```
.claude/skills/video-motion-graphics-ai-editor/   the editing skill: SKILL.md + references/ (onboarding, style guide, components, schema …) + brief templates
.claude/skills/clip-scout/              skill for picking the best clips from a long episode
.claude/skills/match-video-style/        skill for editing in the style of one video you like
.claude/skills/learn-motion-references/  skill for learning general rules from many reference videos
AGENTS.md  CLAUDE.md                     entry points for other agents / Claude Code
brand/                                   your brand.json (and an example)
src/                                     Remotion: Edit composition, BrandBox, captions, scenes, overlays, outro, theme/
public/brand/                            your logo, fonts, outro media, sound effects (generated)
scripts/                                 pipeline (Python + WhisperX, Node for review stills), doctor, onboarding
projects/<name>/                         one folder per video (media gitignored; brief.md, plan.json, facts.md, scout.json tracked)
```

## Notes
- **Privacy / secrets**: `.env` is gitignored; nothing is sent anywhere except package downloads, Google Fonts, Pexels searches and model downloads. The repo contains no keys.
- **Pexels licence**: free to use; credit the photographer where practical (the agent lists credits after each job). Always follow Pexels' current terms.
- **Fonts**: Google Fonts are open source (mostly SIL OFL). If you supply your own font file, make sure you may use it.
- **Safe zones** are conservative approximations (platforms move their UI): check with `review.mjs --safe`.
- **Rendering** is CPU-bound: a 30 s short takes ~1–3 min on a recent laptop; long form roughly 2–6× real time.
- Every shape: 9:16 shorts, 4:5 and 1:1 feed posts, 16:9 long form (`--format short|portrait|square|long`), see `references/formats.md`.

## License
MIT: see [LICENSE](LICENSE). Remotion has its own [license terms](https://www.remotion.dev/license) (free for individuals and small teams; check yours for commercial use).

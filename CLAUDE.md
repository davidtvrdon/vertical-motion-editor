# Video motion graphics AI editor

Remotion + WhisperX engine, driven by an AI agent, that edits talking-head and spoken video of **any shape**: 9:16 shorts (TikTok / Reels / Shorts), 4:5 and 1:1 feed posts and 16:9 long form, with motion graphics, b-roll, captions, source tags and a branded outro.

- First time here (or no `brand/brand.json`)? Run the onboarding in `.claude/skills/video-motion-graphics-ai-editor/references/onboarding.md`: dependencies, the user's own Pexels key, brand materials, a visual style, an outro.
- Finding the best clips in a long recording → skill `.claude/skills/clip-scout/SKILL.md` (then hands off to the editor).
- Editing a video → skill `.claude/skills/video-motion-graphics-ai-editor/SKILL.md` (quick / medium / advanced levels; formats in `references/formats.md`).
- Editing in the style of one video the user likes (a link or a file) → skill `.claude/skills/match-video-style/SKILL.md` (`scripts/style_ref.py`, then `quick_plan.py --style`).
- Learning general rules from many reference videos → skill `.claude/skills/learn-motion-references/SKILL.md`.
- Edit plans are JSON (`projects/<name>/plan.json`), rendered by the `Edit` composition in `src/`.
- The look comes from the theme: `brand/brand.json` + a preset → `python3 scripts/apply_brand.py` → `src/theme/active.json`. Never hard-code colours in components; use the tokens in `src/brand.ts`.
- Python scripts: `source .venv/bin/activate` first. Node: `npm run typecheck` after changing `src/`.
- Health check: `python3 scripts/doctor.py`. Before a video goes out: `bash scripts/final_check.sh <name>`; spliced clips: `python3 scripts/seam_check.py <name>`.
- Media (videos, downloads, renders) never goes into git. Only `brief.md`, `plan.json`, `facts.md` and the clip-scout `scout.json` / `scout.md` per project.
- Secrets live in `.env` (gitignored). Never commit, print or invent API keys. The Pexels key belongs to the user.

#!/usr/bin/env python3
"""Style references: measure ONE video the user likes, so an edit can follow its style in the user's own brand.

    python3 scripts/style_ref.py add <url-or-file> [--name slug] [--language en] [--no-transcribe]
    python3 scripts/style_ref.py list
    python3 scripts/style_ref.py show <slug>
    python3 scripts/style_ref.py compare <slug> <project>

add      downloads a YouTube / Instagram / TikTok link with yt-dlp (or takes a local file), then writes
         knowledge/styles/<slug>/:
           overview.jpg, sheet-NN.jpg   contact sheets (2 fps), as in ingest_references.py
           shots.jpg                    one frame from the middle of every shot, in order (index = shots[] in style.json)
           transcript.txt               what is said (if whisperx is installed)
           style.json                   the style card: measured numbers filled in, everything else TODO for the agent
           style.md                     the same card for people, plus the beat list the agent writes
         The downloaded video stays in reference-videos/styles/ (gitignored, never committed).
list     style cards and whether the agent has finished them.
show     prints a card's rhythm and what quick_plan.py --style will apply.
compare  the edit's rhythm (cuts/min, shot length, transitions, zooms) next to the reference's.

Use it only for videos the user has the right to study. The card holds TECHNIQUE (rhythm, layout, motion, structure),
never the creator's logo, artwork, footage, music or words: the edit is rebuilt from the user's own material and theme.
"""
import argparse
import json
import re
import shutil
import statistics
import subprocess
import sys
from pathlib import Path

from common import ROOT, ffprobe, fmt_t, load_json, need, project_dir, save_json
from ingest_references import VIDEO_EXT, process, slugify

STYLES = ROOT / "knowledge" / "styles"
DOWNLOADS = ROOT / "reference-videos" / "styles"
TODO = "TODO"

CAPTION_STYLES = ["outline", "white", "plain", "clean"]
TRANSITIONS = ["cut", "whip", "zoom", "flash", "slide", "box", "iris", "dip", "dots", "squares"]


def is_url(s: str) -> bool:
    return bool(re.match(r"https?://", s))


def download(url: str, name: str | None) -> tuple[Path, dict]:
    """Fetch a video with yt-dlp (Python module or CLI). Returns (file, metadata)."""
    DOWNLOADS.mkdir(parents=True, exist_ok=True)
    opts = {
        "format": "bv*[height<=1920][ext=mp4]+ba[ext=m4a]/b[ext=mp4]/bv*+ba/b",
        "merge_output_format": "mp4",
        "outtmpl": str(DOWNLOADS / "%(id)s.%(ext)s"),
        "noplaylist": True,
        "quiet": True,
        "no_warnings": True,
    }
    try:
        import yt_dlp  # type: ignore
    except ImportError:
        yt_dlp = None
    hint = ("If the site needs a login (Instagram, some TikToks) or blocks downloads, save the video yourself "
            "and run: python3 scripts/style_ref.py add <file>")
    if yt_dlp:
        try:
            with yt_dlp.YoutubeDL(opts) as ydl:
                info = ydl.extract_info(url, download=True)
                path = Path(ydl.prepare_filename(info)).with_suffix(".mp4")
        except yt_dlp.utils.DownloadError as e:
            sys.exit(f"download failed: {str(e).splitlines()[0][:400]}\n{hint}")
    elif shutil.which("yt-dlp"):
        out = subprocess.run(
            ["yt-dlp", "-f", opts["format"], "--merge-output-format", "mp4", "--no-playlist", "-o", opts["outtmpl"],
             "--no-simulate", "--print", "%(.{id,title,uploader,channel,webpage_url,upload_date,duration})j",
             "--print", "after_move:filepath", url],
            capture_output=True, text=True,
        )
        if out.returncode:
            sys.exit(f"yt-dlp failed:\n{out.stderr.strip()[-800:]}\n{hint}")
        lines = [l for l in out.stdout.splitlines() if l.strip()]
        info = json.loads(next(l for l in lines if l.startswith("{")))
        path = Path(next(l for l in reversed(lines) if not l.startswith("{")))
    else:
        sys.exit("yt-dlp is not installed: `.venv/bin/pip install yt-dlp` (or `brew install yt-dlp`), "
                 "or download the video yourself and pass the file.")
    if not path.exists():
        cands = sorted(DOWNLOADS.glob(f"{info.get('id', '*')}.*"))
        if not cands:
            sys.exit(f"download finished but no file found for {url}")
        path = cands[0]
    if name:
        final = path.with_name(f"{name}{path.suffix}")
        path.replace(final)
        path = final
    meta = {k: info.get(k) for k in ("title", "uploader", "channel", "webpage_url", "upload_date", "duration")}
    return path, {k: v for k, v in meta.items() if v}


def shot_strip(video: Path, cuts: list[float], duration: float, out: Path) -> int:
    """One frame from the middle of every shot, tiled in order (6 per row). Returns the number of shots."""
    bounds = [0.0] + cuts + [duration]
    mids = [round((a + b) / 2, 2) for a, b in zip(bounds, bounds[1:]) if b - a > 0.05][:96]
    tmp = out.parent / "shots"
    tmp.mkdir(exist_ok=True)
    for i, t in enumerate(mids):
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", str(t), "-i", str(video),
                        "-frames:v", "1", "-vf", "scale=240:-2", str(tmp / f"s-{i:03d}.jpg")], check=True)
    rows = max(1, (len(mids) + 5) // 6)
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(tmp / "s-%03d.jpg"),
                    "-frames:v", "1", "-vf", f"tile=6x{rows}:padding=4:color=gray", str(out)], check=True)
    shutil.rmtree(tmp, ignore_errors=True)
    return len(mids)


def guess_rhythm(shots: list[float], fmt: str) -> dict:
    """First guess for quick_plan.py from the shot lengths; the agent corrects it after watching (head vs cutaway)."""
    if not shots:
        return {}
    med = statistics.median(shots)
    long_ = [s for s in shots if s >= med] or shots
    short_ = [s for s in shots if s < med] or shots
    social = fmt != "long"
    clamp = lambda v, lo, hi: round(min(max(v, lo), hi), 1)
    return {
        "head": clamp(statistics.median(long_), 1.2 if social else 4, 8 if social else 40),
        "insert": clamp(statistics.median(short_), 1.0, 5 if social else 8),
        "maxInsert": clamp(max(short_) * 1.2, 2.0, 6 if social else 10),
        "hook": clamp(shots[0], 1.0, 5 if social else 12),
        "endHold": clamp(shots[-1], 0.8, 4 if social else 8),
    }


def card_template(slug: str, src: dict, stats: dict, shots: list[float], cuts: list[float], fmt: str, n_strip: int) -> dict:
    return {
        "slug": slug,
        "status": "measured",  # → "studied" once the agent has filled every TODO
        "source": src,
        "format": fmt,
        "measured": {
            **{k: stats.get(k) for k in ("duration", "size", "fps", "shot_changes", "avg_shot_s", "cuts_per_min", "words_per_min")},
            "median_shot_s": round(statistics.median(shots), 2) if shots else None,
            "shortest_shot_s": round(min(shots), 2) if shots else None,
            "longest_shot_s": round(max(shots), 2) if shots else None,
            "shot_changes_at": cuts,
            "shots_in_strip": n_strip,
        },
        # quick_plan.py --style applies these. Measured guesses; correct them after looking at shots.jpg
        "rhythm": guess_rhythm(shots, fmt),
        "shots": [{"i": i, "start": a, "end": b, "kind": TODO}
                  for i, (a, b) in enumerate(zip([0.0] + cuts, cuts + [stats.get("duration") or 0]))][:96],
        "captions": {"style": TODO, "position": TODO, "maxWords": TODO, "case": TODO, "emphasis": TODO, "notes": TODO},
        "zooms": {"pattern": TODO, "scales": TODO},
        "transitions": {"mix": TODO, "notes": TODO},
        "cutawayShare": TODO,
        "sceneBg": TODO,
        "hook": TODO,
        "structure": TODO,
        "graphics": [],
        "sound": TODO,
        "outro": TODO,
        "keep": [],
        "doNotCopy": ["the creator's logo, name, handles and watermark", "their footage, photos and artwork",
                      "their music and sound design files", "their script and on-screen wording"],
    }


CARD_MD = """# Style card: {slug}

Source: {source}
Measured: {dur}s · {size} · {cpm} shot changes/min · median shot {med}s · {wpm} words/min

Files: `overview.jpg` (the arc), `sheet-NN.jpg` (2 fps), `shots.jpg` (one frame per shot, index = `shots[]` in style.json),
`transcript.txt`. Fill `style.json`; this file is the readable summary.

## In one sentence
TODO: what makes this video feel the way it does.

## Rhythm
TODO: head vs cutaway lengths, how the pace changes from hook to end.

## Captions
TODO: style, position, words per line, case, how the active word is marked.

## Motion
TODO: zoom pattern, transitions, how graphics enter and leave (easing, frames).

## Graphics (beat list)
| t | what is on screen | why it works | our component (or NEW: name) |
|---|---|---|---|
| | | | |

## Sound
TODO: whooshes, hits, music bed level, silences.

## Rebuild in the user's brand
TODO: what we keep (technique) and what we leave (their look, assets, words).
"""


def cmd_add(args) -> None:
    need("ffmpeg")
    src_meta: dict = {}
    if is_url(args.source):
        print(f"downloading {args.source} …")
        video, src_meta = download(args.source, args.name)
        src_meta.setdefault("webpage_url", args.source)
    else:
        video = Path(args.source).expanduser().resolve()
        if not video.exists() or video.suffix.lower() not in VIDEO_EXT:
            sys.exit(f"not a video file: {video}")
        src_meta = {"file": video.name}
    slug = args.name or slugify(src_meta.get("title") or video.stem)
    d = STYLES / slug
    if (d / "style.json").exists() and not args.force:
        sys.exit(f"{d / 'style.json'} exists (use --force to measure again)")
    if args.force and d.exists():
        shutil.rmtree(d)
    STYLES.mkdir(parents=True, exist_ok=True)

    print("measuring: contact sheets, shot changes, transcript …")
    stats = process(video, 2.0, not args.no_transcribe, args.language, args.threshold, out=STYLES, slug=slug)
    shutil.rmtree(d / "frames", ignore_errors=True)
    cuts = json.loads((d / "cuts.json").read_text())["cuts"]
    meta = ffprobe(video)
    w, h = meta["width"], meta["height"]
    fmt = "short" if h / w > 1.5 else "portrait" if h / w > 1.1 else "square" if h / w > 0.9 else "long"
    shots = [round(b - a, 2) for a, b in zip([0.0] + cuts, cuts + [meta["duration"]])]
    n = shot_strip(video, cuts, meta["duration"], d / "shots.jpg")

    card = card_template(slug, {**src_meta, "local": str(video.relative_to(ROOT)) if video.is_relative_to(ROOT) else str(video)},
                         stats, shots, cuts, fmt, n)
    save_json(d / "style.json", card)
    m = card["measured"]
    (d / "style.md").write_text(CARD_MD.format(
        slug=slug, source=src_meta.get("webpage_url") or src_meta.get("file") or video.name,
        dur=m["duration"], size=m["size"], cpm=m["cuts_per_min"], med=m["median_shot_s"], wpm=m["words_per_min"] or "?",
    ), encoding="utf-8")
    (d / "index.md").unlink(missing_ok=True)  # the ingest notes template; the style card replaces it

    print(f"\n{slug}: {fmt} · {m['duration']}s · {m['shot_changes']} shot changes ({m['cuts_per_min']}/min) · "
          f"median shot {m['median_shot_s']}s · {m['words_per_min'] or '?'} words/min")
    print(f"first rhythm guess: {card['rhythm']}")
    print(f"→ {d / 'style.json'}\nNext: study overview.jpg, shots.jpg and the sheets, fill every TODO (skill match-video-style §2).")


def cmd_list(_args) -> None:
    if not STYLES.exists() or not any(STYLES.iterdir()):
        print("no style cards yet: python3 scripts/style_ref.py add <url-or-file>")
        return
    for d in sorted(p for p in STYLES.iterdir() if (p / "style.json").exists()):
        c = load_json(d / "style.json")
        todo = json.dumps(c).count(f'"{TODO}"')
        m = c.get("measured", {})
        print(f"{d.name:<40} {c.get('format', '?'):<8} {m.get('duration')}s  {m.get('cuts_per_min')} cuts/min  "
              f"{c.get('status')}{f' ({todo} TODO)' if todo else ''}")


def load_card(slug: str) -> dict:
    p = STYLES / slug / "style.json"
    if not p.exists():
        sys.exit(f"no style card {slug!r} (python3 scripts/style_ref.py list)")
    return load_json(p)


def cmd_show(args) -> None:
    c = load_card(args.slug)
    print(json.dumps({k: c.get(k) for k in ("slug", "status", "format", "rhythm", "captions", "zooms", "transitions",
                                              "cutawayShare", "sceneBg", "hook", "structure", "sound", "outro")},
                     indent=2, ensure_ascii=False))
    print(f"\n{len(c.get('graphics', []))} graphics beats · see knowledge/styles/{args.slug}/style.md")


def plan_rhythm(plan: dict) -> dict:
    dur = plan.get("duration") or 0
    cuts = sorted(plan.get("cuts", []), key=lambda c: c["start"])
    zooms = plan.get("zooms", [])
    # visual changes: every cutaway in/out plus every punch-in that starts on the face
    marks = sorted({round(c["start"], 2) for c in cuts} | {round(c["end"], 2) for c in cuts} |
                   {round(z["start"], 2) for z in zooms if z.get("start", 0) > 0.1})
    marks = [t for t in marks if 0.1 < t < dur - 0.1]
    shots = [b - a for a, b in zip([0.0] + marks, marks + [dur])]
    tr: dict = {}
    for c in cuts:
        tr[c.get("transition", "cut")] = tr.get(c.get("transition", "cut"), 0) + 1
    return {
        "duration": dur,
        "cuts_per_min": round(len(marks) / dur * 60, 1) if dur else None,
        "median_shot_s": round(statistics.median(shots), 2) if shots else None,
        "cutaway_share": round(sum(c["end"] - c["start"] for c in cuts) / dur, 2) if dur else None,
        "transitions": tr,
        "zooms": len(zooms),
        "captions": (plan.get("captions") or {}).get("style"),
    }


def cmd_compare(args) -> None:
    c = load_card(args.slug)
    plan = load_json(project_dir(args.project) / "plan.json")
    p = plan_rhythm(plan)
    m = c["measured"]
    rows = [
        ("cuts / min", m.get("cuts_per_min"), p["cuts_per_min"]),
        ("median shot (s)", m.get("median_shot_s"), p["median_shot_s"]),
        ("cutaway share", c.get("cutawayShare"), p["cutaway_share"]),
        ("captions", (c.get("captions") or {}).get("style"), p["captions"]),
        ("transitions", (c.get("transitions") or {}).get("mix"), p["transitions"]),
    ]
    print(f"{'':<18}{'reference':<28}edit")
    for k, a, b in rows:
        print(f"{k:<18}{json.dumps(a, ensure_ascii=False)[:26]:<28}{json.dumps(b, ensure_ascii=False)}")
    ref, mine = m.get("cuts_per_min"), p["cuts_per_min"]
    if ref and mine and abs(mine - ref) / ref > 0.3:
        print(f"\npace differs by {abs(mine - ref) / ref:.0%}: {'add' if mine < ref else 'remove'} cutaways or punch-ins, "
              "or re-run quick_plan.py --style with corrected rhythm values")
    n = len(c.get("graphics", []))
    used = {x.get("scene") for x in plan.get("cuts", [])} | {o.get("component") for o in plan.get("overlays", [])}
    mapped = [g for g in c.get("graphics", []) if g.get("component") in used]
    if n:
        print(f"graphics beats used: {len(mapped)}/{n} (beats are a menu, not a script: map the ones that fit what is said)")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("add", help="download/measure a reference video")
    a.add_argument("source", help="YouTube / Instagram / TikTok link, or a local video file")
    a.add_argument("--name", help="slug for the card (default: from the title)")
    a.add_argument("--language", default=None, help="speech language (default: auto-detect)")
    a.add_argument("--no-transcribe", action="store_true")
    a.add_argument("--threshold", type=float, default=0.3, help="shot-change sensitivity (0.2–0.4)")
    a.add_argument("--force", action="store_true", help="measure again (overwrites the card)")
    a.set_defaults(fn=cmd_add)
    sub.add_parser("list").set_defaults(fn=cmd_list)
    s = sub.add_parser("show")
    s.add_argument("slug")
    s.set_defaults(fn=cmd_show)
    c = sub.add_parser("compare")
    c.add_argument("slug")
    c.add_argument("project")
    c.set_defaults(fn=cmd_compare)
    args = ap.parse_args()
    args.fn(args)


if __name__ == "__main__":
    main()

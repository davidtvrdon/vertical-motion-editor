#!/usr/bin/env python3
"""Verify, snap and cut the clips picked by the clip-scout skill (stdlib + ffmpeg).

    python3 scripts/scout_clips.py snap <episode> [--clips scout.json]
    python3 scripts/scout_clips.py cut  <episode> [--only 1 3] [--format short|portrait|square|long]

<episode> is a project folder that holds the full episode as source.mp4 and a WhisperX
transcript.json (new_project.py + transcribe.py). The scout writes `projects/<episode>/scout.json`:

    [{"id": 1, "type": "Insight", "title": "...", "start": "00:12:31", "end": "00:13:20",
      "hook": "verbatim first words", "payoff": "verbatim last words",
      "scores": {"hook": 5, "insight": 4, "clarity": 5, "payoff": 4, "share": 4},
      "why": "...", "caveat": ""}]

start/end accept seconds (751.4), MM:SS or HH:MM:SS, in the ORIGINAL episode timeline.

snap  Moves each start to the nearest sentence start and each end to the nearest sentence end
      (word-exact, from transcript.json), checks that `hook` / `payoff` really are said there,
      flags cuts in the middle of a thought, and writes the result back as `snapped` + `checks`
      plus a readable scout.md. Run it before you present anything: timestamps in the final
      answer must come from here, never from memory.
cut   For every clip: ffmpeg-cuts projects/<episode>-cN/source.mp4 straight from the episode,
      shifts the word timestamps so no re-transcription is needed, and writes a medium brief.md
      prefilled with title, hook and key message. Then follow video-motion-graphics-ai-editor from §2.
"""
from __future__ import annotations

import argparse
import difflib
import re
import subprocess
import sys

from common import ROOT, fmt_t, load_json, load_theme, need, project_dir, save_json

END_PUNCT = (".", "?", "!", "…", ".\"", "?\"", "!\"", ".”", "?”", "!”")
PAD_IN, PAD_OUT = 0.15, 0.30      # air kept before the first / after the last word
SNAP_WINDOW = 3.0                 # how far (s) a boundary may move to land on a sentence edge
MIN_LEN, MAX_LEN = 15.0, 95.0     # warn outside this range (s)


def parse_t(v) -> float:
    if isinstance(v, (int, float)):
        return float(v)
    parts = [float(x) for x in str(v).strip().split(":")]
    t = 0.0
    for p in parts:
        t = t * 60 + p
    return t


def hms(s: float) -> str:
    s = max(0.0, s)
    return f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d}"


def norm(text: str) -> list[str]:
    return re.findall(r"[\w']+", text.lower(), flags=re.UNICODE)


def sentence_starts_ends(words: list[dict]) -> tuple[list[int], list[int]]:
    """Indices of words that open / close a sentence (punctuation, or a pause ≥ 0.6 s)."""
    starts, ends = [0], []
    for i, w in enumerate(words):
        nxt = words[i + 1] if i + 1 < len(words) else None
        closes = w["w"].endswith(END_PUNCT) or (nxt is not None and nxt["s"] - w["e"] >= 0.6)
        if closes:
            ends.append(i)
            if nxt is not None:
                starts.append(i + 1)
    if words and (not ends or ends[-1] != len(words) - 1):
        ends.append(len(words) - 1)
    return starts, ends


def nearest(idx: list[int], words: list[dict], t: float, key: str) -> int | None:
    best = min(idx, key=lambda i: abs(words[i][key] - t))
    return best if abs(words[best][key] - t) <= SNAP_WINDOW else None


def phrase_found(words: list[dict], lo: int, hi: int, phrase: str) -> tuple[bool, float]:
    """Does `phrase` (loosely) occur in words[lo:hi]? Returns (ok, best similarity)."""
    target = norm(phrase)
    if not target:
        return True, 1.0
    have = [t for w in words[lo:hi] for t in norm(w["w"])]
    n = len(target)
    best = 0.0
    for i in range(max(1, len(have) - n + 1)):
        r = difflib.SequenceMatcher(None, target, have[i:i + n]).ratio()
        best = max(best, r)
    return best >= 0.8, best


def load_episode(episode: str):
    proj = project_dir(episode)
    tpath = proj / "transcript.json"
    if not tpath.exists():
        sys.exit(f"error: {tpath} missing. Run: python3 scripts/transcribe.py {episode} [--language sk|en|cs]")
    words = [w for w in load_json(tpath)["words"] if "s" in w and "e" in w]
    return proj, words


def cmd_snap(args) -> None:
    proj, words = load_episode(args.episode)
    clips_path = proj / args.clips
    if not clips_path.exists():
        sys.exit(f"error: {clips_path} not found (see the schema in this script's docstring)")
    clips = load_json(clips_path)
    starts, ends = sentence_starts_ends(words)
    total = words[-1]["e"]
    problems = 0
    for c in clips:
        t0, t1 = parse_t(c["start"]), parse_t(c["end"])
        checks: list[str] = []
        if not (0 <= t0 < t1 <= total + 1):
            checks.append(f"FAIL range {t0:.1f}-{t1:.1f}s outside the transcript (0-{total:.1f}s)")
            c["checks"] = checks
            problems += 1
            continue
        i0, i1 = nearest(starts, words, t0, "s"), nearest(ends, words, t1, "e")
        if i0 is None:
            i0 = min(range(len(words)), key=lambda i: abs(words[i]["s"] - t0))
            checks.append("WARN start does not sit on a sentence start (no sentence edge within 3 s)")
        if i1 is None:
            i1 = min(range(len(words)), key=lambda i: abs(words[i]["e"] - t1))
            checks.append("WARN end does not sit on a sentence end (no sentence edge within 3 s): the thought may be cut off")
        if i1 <= i0:
            checks.append("FAIL end is before start after snapping")
            c["checks"] = checks
            problems += 1
            continue
        s = max(0.0, words[i0]["s"] - PAD_IN)
        gap = (words[i1 + 1]["s"] - 0.05) if i1 + 1 < len(words) else total
        e = min(words[i1]["e"] + PAD_OUT, gap)
        # hook must be said right at the start, payoff right at the end
        if c.get("hook"):
            ok, sim = phrase_found(words, i0, min(i0 + 25, i1 + 1), c["hook"])
            checks.append(f"{'OK  ' if ok else 'FAIL'} hook found at the start (match {sim:.2f})")
            problems += not ok
        if c.get("payoff"):
            ok, sim = phrase_found(words, max(i0, i1 - 25), i1 + 1, c["payoff"])
            checks.append(f"{'OK  ' if ok else 'FAIL'} payoff found at the end (match {sim:.2f})")
            problems += not ok
        first = words[i0]["w"]
        if first[:1].islower() and i0 > 0 and not words[i0 - 1]["w"].endswith(END_PUNCT):
            checks.append("WARN starts mid-sentence (lowercase word, no sentence end before it)")
        dur = e - s
        if dur < MIN_LEN:
            checks.append(f"WARN only {dur:.0f} s: is the payoff really complete?")
        if dur > MAX_LEN:
            checks.append(f"WARN {dur:.0f} s is long for a short: tighten, or accept for long form")
        c["snapped"] = {"start": round(s, 2), "end": round(e, 2), "duration": round(dur, 1),
                        "start_hms": hms(s), "end_hms": hms(e),
                        "first_word": words[i0]["w"], "last_word": words[i1]["w"]}
        c["checks"] = checks
        c["transcript"] = " ".join(w["w"] for w in words[i0:i1 + 1])
    # overlap check
    done = sorted((c for c in clips if "snapped" in c), key=lambda c: c["snapped"]["start"])
    for a, b in zip(done, done[1:]):
        if b["snapped"]["start"] < a["snapped"]["end"]:
            b["checks"].append(f"WARN overlaps clip {a.get('id')}: they would repeat the same words")
    save_json(clips_path, clips)
    write_md(proj, args.episode, clips, total)
    print(f"{len(clips)} clips checked → {clips_path.name}, scout.md")
    for c in clips:
        sn = c.get("snapped")
        head = f"#{c.get('id')} {c.get('title', '')[:50]}"
        print(f"{head}: " + (f"{sn['start_hms']}–{sn['end_hms']} ({sn['duration']}s)" if sn else "NOT SNAPPED"))
        for x in c.get("checks", []):
            if not x.startswith("OK"):
                print(f"   {x}")
    if problems:
        print(f"\n{problems} FAIL(s): fix the clip definitions (wrong time or misquoted line) before presenting.")
        sys.exit(1)


def write_md(proj, episode: str, clips: list[dict], total: float) -> None:
    lines = [f"# Clip scout: {episode}", "", f"Episode length {hms(total)}. Times are in the original episode timeline.", "",
             "| # | Type | In–out | Dur | Title | Score |", "|---|---|---|---|---|---|"]
    for c in clips:
        sn = c.get("snapped")
        sc = sum((c.get("scores") or {}).values())
        lines.append(f"| {c.get('id')} | {c.get('type', '')} | "
                     f"{sn['start_hms'] + '–' + sn['end_hms'] if sn else '?'} | {sn['duration'] if sn else '?'} s | "
                     f"{c.get('title', '')} | {sc}/25 |")
    for c in clips:
        sn = c.get("snapped")
        lines += ["", f"## {c.get('id')}. {c.get('title', '')}", ""]
        if sn:
            lines.append(f"- **Exact:** {sn['start_hms']}–{sn['end_hms']} ({sn['start']}–{sn['end']} s), {sn['duration']} s")
        for k, label in (("hook", "Opening line"), ("payoff", "Payoff line"), ("why", "Why"), ("caveat", "Context caveat")):
            if c.get(k):
                lines.append(f"- **{label}:** {c[k]}")
        for x in c.get("checks", []):
            lines.append(f"- check: {x}")
        if c.get("transcript"):
            lines += ["", "> " + c["transcript"]]
    (proj / "scout.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def cmd_cut(args) -> None:
    need("ffmpeg")
    proj, words = load_episode(args.episode)
    clips = load_json(proj / "scout.json")
    todo = [c for c in clips if "snapped" in c and (not args.only or c.get("id") in args.only)]
    if not todo:
        sys.exit("error: nothing to cut: run `snap` first (clips need a `snapped` block) or check --only")
    if any(x.startswith("FAIL") for c in todo for x in c.get("checks", [])):
        sys.exit("error: a selected clip still has FAIL checks: fix it and run snap again")
    for c in todo:
        sn = c["snapped"]
        name = f"{args.episode}-c{c['id']}"
        out = project_dir(name)
        out.mkdir(parents=True, exist_ok=True)
        raw = out / "clip_raw.mp4"
        # re-encode for frame-accurate cuts; new_project.py then normalises to CFR if needed
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", str(sn["start"]), "-i",
                        str(proj / "source.mp4"), "-t", str(sn["duration"]), "-c:v", "libx264", "-preset", "fast",
                        "-crf", "16", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                        "-movflags", "+faststart", str(raw)], check=True)
        fmt = args.format or "short"
        subprocess.run([sys.executable, str(ROOT / "scripts" / "new_project.py"), name, str(raw),
                        "--format", fmt, "--level", "medium"], check=True)
        raw.unlink()
        # shift the episode transcript into clip time so transcribe.py isn't needed again
        shifted = [{**w, "s": round(w["s"] - sn["start"], 3), "e": round(w["e"] - sn["start"], 3)}
                   for w in words if w["s"] >= sn["start"] - 0.01 and w["e"] <= sn["end"] + 0.01]
        lang = load_json(proj / "transcript.json").get("language") or load_theme().get("language") or "en"
        segs, cur = [], []
        for w in shifted:
            cur.append(w)
            if w["w"].endswith(END_PUNCT):
                segs.append(cur)
                cur = []
        if cur:
            segs.append(cur)
        segments = [{"s": g[0]["s"], "e": g[-1]["e"], "text": " ".join(x["w"] for x in g)} for g in segs]
        save_json(out / "transcript.json", {"language": lang, "words": shifted, "segments": segments})
        (out / "transcript.txt").write_text(
            "".join(f"[{fmt_t(s['s'])} → {fmt_t(s['e'])}] {s['text']}\n" for s in segments), encoding="utf-8")
        brief = out / "brief.md"
        text = brief.read_text(encoding="utf-8") if brief.exists() else ""
        text = text.replace("**Topic in one sentence:**", f"**Topic in one sentence:** {c.get('title', '')}", 1)
        text = text.replace("**Hook idea (optional, ≤ 6 words):**",
                            f"**Hook idea (optional, ≤ 6 words):** {c.get('title', '')}", 1)
        text = text.replace("**Key message (what the viewer must remember):**",
                            f"**Key message (what the viewer must remember):** {c.get('why', '')}", 1)
        text += (f"\n<!-- clip-scout: episode {args.episode}, {sn['start_hms']}–{sn['end_hms']}, type {c.get('type', '')}."
                 f" Opening line: \"{c.get('hook', '')}\" Payoff: \"{c.get('payoff', '')}\""
                 f"{' Caveat: ' + c['caveat'] if c.get('caveat') else ''} -->\n")
        brief.write_text(text, encoding="utf-8")
        print(f"→ {name}: {sn['duration']} s, transcript shifted ({len(shifted)} words). "
              f"Next: video-motion-graphics-ai-editor §2 (detect/face pass if needed, quick_plan.py {name} …)")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("snap")
    s.add_argument("episode")
    s.add_argument("--clips", default="scout.json", help="file inside the project folder")
    s.set_defaults(fn=cmd_snap)
    c = sub.add_parser("cut")
    c.add_argument("episode")
    c.add_argument("--only", nargs="+", type=int, help="clip ids")
    c.add_argument("--format", choices=["short", "portrait", "square", "long"])
    c.set_defaults(fn=cmd_cut)
    args = ap.parse_args()
    args.fn(args)


if __name__ == "__main__":
    main()

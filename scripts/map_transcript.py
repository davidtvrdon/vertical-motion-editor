#!/usr/bin/env python3
"""Build a spliced project's transcript from the transcript of its uncut window (no second WhisperX pass).

    python3 scripts/map_transcript.py <project>

Whisper run on a jump-cut source drops words at the cuts, so captions go missing. Instead transcribe the
uncut window once:

    python3 scripts/transcribe.py <project> --input source_window.mp4
    mv projects/<project>/transcript.json projects/<project>/transcript_window.json

and map it here through project.json → `splice` (the ranges splice_source.py kept, in window seconds).
A word is kept in the range that holds most of it (≥ 0.12 s or half the word; a word that starts in a cut-out stretch needs
≥ 0.25 s and half of itself, since its overlap is usually Whisper padding); its times are clamped to the range and moved to
the output timeline. Writes transcript.json + transcript.txt (segments rebuilt at sentence ends and pauses).
Re-run after every splice_source.py run, then apply fix_words.py again.
"""
import argparse
import re
import sys

from common import load_json, load_theme, project_dir, save_json


def fmt_t(t: float) -> str:
    return f"{int(t // 60):02d}:{t % 60:05.2f}"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    args = ap.parse_args()
    proj = project_dir(args.project)
    win = load_json(proj / "transcript_window.json")
    info = load_json(proj / "project.json")
    ranges = info.get("splice")
    if not ranges:
        sys.exit("project.json has no `splice`: run splice_source.py first")
    offsets, acc = [], 0.0
    for s, e in ranges:
        offsets.append(acc)
        acc += e - s
    words = []
    for w in win["words"]:
        if "s" not in w or "e" not in w:
            continue
        # keep the word in the range that holds most of it (at least 0.12 s or half of the word)
        best, ov = None, 0.0
        for (s, e), off in zip(ranges, offsets):
            o = min(w["e"], e) - max(w["s"], s)
            if o > ov:
                best, ov = (s, e, off), o
        # Whisper places word starts well but pads word ends into the next pause. A word that STARTS inside a
        # removed stretch and only reaches a kept range with its end is usually a cut word's padding: keep it only
        # when the overlap is clearly real speech (a word whose head was cut off), or it becomes a phantom caption.
        starts_kept = any(s - 0.05 <= w["s"] < e for s, e in ranges)
        if best and not starts_kept and ov < max(0.25, (w["e"] - w["s"]) / 2):
            continue
        if best and ov >= min(0.12, (w["e"] - w["s"]) / 2):
            s, e, off = best
            ns = off + max(w["s"], s) - s
            ne = off + min(w["e"], e) - s
            words.append({**w, "s": round(ns, 3), "e": round(max(ne, ns + 0.04), 3)})
    segments, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        end = re.search(r"[.!?…]$", w["w"]) or nxt is None or nxt["s"] - w["e"] > 0.8 or len(cur) >= 16
        if end:
            segments.append({"s": cur[0]["s"], "e": cur[-1]["e"], "text": " ".join(x["w"] for x in cur)})
            cur = []
    save_json(proj / "transcript.json", {"language": win.get("language") or load_theme().get("language") or "en", "words": words, "segments": segments})
    with open(proj / "transcript.txt", "w", encoding="utf-8") as f:
        for s in segments:
            f.write(f"[{fmt_t(s['s'])} → {fmt_t(s['e'])}] {s['text']}\n")
    print(f"{args.project}: {len(words)} of {len(win['words'])} window words mapped into {len(ranges)} ranges → transcript.json")


if __name__ == "__main__":
    sys.exit(main())

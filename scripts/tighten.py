#!/usr/bin/env python3
"""Cut fillers ("é", "ehm", "hm"…) and dead air out of source.mp4, using the word timestamps.

    python3 scripts/tighten.py <project> [--max-gap 0.3] [--keep-gap 0.12] [--cut 12.3-13.1 ...] [--dry-run]

Run it after transcribe.py and BEFORE detect_layout.py / planning. It:
  1. drops every transcript word that is a filler (FILLERS below, plus --drop-words),
  2. shrinks every gap between words longer than --max-gap down to --keep-gap. Whisper usually does
     not transcribe Slovak hesitations at all, so an "é…" lives in such a gap and disappears with it,
  3. drops any extra source ranges given with --cut (false starts, repeated words: "Bajra Bajre"),
  4. rebuilds source.mp4 from the kept ranges (frame-accurate re-encode, 8 ms audio fades so the
     joins don't click) and remaps transcript.json/.txt onto the new timeline.
The untouched file is kept as source_untight.mp4 (re-running starts from it, so it's idempotent).
Everything after the last word (e.g. the outro card) is kept as is.
Each join is a jump cut: the plan should put a zoom snap or a cutaway on the bigger ones.
"""
import argparse
import re
import shutil
import subprocess
import sys

from common import fmt_t, load_json, need, project_dir, save_json

# hesitation tokens as Whisper writes them (lower case, no punctuation): Slovak/Czech, English, German, French
FILLERS = {"é", "ée", "éé", "e", "ee", "eh", "ehm", "ehmm", "em", "emm", "hm", "hmm", "mhm", "m", "mm", "uh", "um", "uhm", "ah", "er", "erm", "äh", "ähm", "öh", "euh", "no-no"}
FPS = 30


def norm(w: str) -> str:
    return re.sub(r"[^\wáäčďéíĺľňóôŕšťúýž-]", "", w.lower())


def parse_range(r: str) -> tuple[float, float]:
    a, b = r.split("-")
    return float(a), float(b)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--max-gap", type=float, default=0.3, help="gaps longer than this get shortened (s)")
    ap.add_argument("--keep-gap", type=float, default=0.12, help="what a shortened gap becomes (s)")
    ap.add_argument("--lead", type=float, default=0.15, help="silence kept before the first word (s)")
    ap.add_argument("--cut", nargs="*", default=[], help="extra source ranges to remove, e.g. 12.3-13.1")
    ap.add_argument("--drop-words", default="", help="comma separated extra words to treat as fillers")
    ap.add_argument("--dry-run", action="store_true", help="print the edit list only")
    args = ap.parse_args()

    proj = project_dir(args.project)
    src = proj / "source_untight.mp4"
    cur = proj / "source.mp4"
    tr_backup = proj / "transcript_untight.json"
    if not src.exists():
        shutil.copy2(cur, src)
        shutil.copy2(proj / "transcript.json", tr_backup)
    tr = load_json(tr_backup)
    words = tr["words"]
    fillers = FILLERS | {norm(w) for w in args.drop_words.split(",") if w.strip()}
    cuts = [parse_range(r) for r in args.cut]

    def outside_cuts(w):
        """The word's longest piece outside the --cut ranges (a stretched "žeééé" keeps its "že"), or None."""
        pieces = [(w["s"], w["e"])]
        for a, b in cuts:
            nxt = []
            for s, e in pieces:
                if b <= s or a >= e:
                    nxt.append((s, e))
                    continue
                if s < a:
                    nxt.append((s, a))
                if b < e:
                    nxt.append((b, e))
            pieces = nxt
        if pieces == [(w["s"], w["e"])]:
            return w
        best = max(pieces, key=lambda p: p[1] - p[0], default=None)
        return dict(w, s=best[0], e=best[1]) if best and best[1] - best[0] >= 0.08 else None

    kept_words, dropped = [], []
    for w in words:
        kw = outside_cuts(w) if norm(w["w"]) not in fillers else None
        (kept_words.append(kw) if kw else dropped.append(w["w"]))
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(src)],
                               capture_output=True, text=True, check=True).stdout)

    # keep ranges: each word, padded half the keep-gap on both sides; merge where gaps are short
    half = args.keep_gap / 2
    ranges: list[list[float]] = []
    for i, w in enumerate(kept_words):
        s = max(0.0, w["s"] - (args.lead if i == 0 else half))
        e = w["e"] + half
        if ranges and s - ranges[-1][1] <= args.max_gap - args.keep_gap:
            ranges[-1][1] = max(ranges[-1][1], e)
        else:
            ranges.append([s, e])
    # tail after the last word (outro card) stays
    if ranges:
        ranges[-1][1] = dur
    # manual cuts inside merged ranges
    for a, b in cuts:
        nxt = []
        for s, e in ranges:
            if b <= s or a >= e:
                nxt.append([s, e])
                continue
            if s < a:
                nxt.append([s, a])
            if b < e:
                nxt.append([b, e])
        ranges = nxt
    # snap to frames
    ranges = [[round(s * FPS) / FPS, round(e * FPS) / FPS] for s, e in ranges if e - s > 1 / FPS]

    removed = dur - sum(e - s for s, e in ranges)
    print(f"{len(ranges)} segments · removed {removed:.2f} s of {dur:.2f} s · dropped words: {dropped or '—'}")
    for s, e in ranges:
        print(f"  keep {fmt_t(s)} → {fmt_t(e)}")
    if args.dry_run:
        return

    need("ffmpeg")
    parts, labels = [], []
    for i, (s, e) in enumerate(ranges):
        fade = min(0.008, (e - s) / 4)
        parts.append(f"[0:v]trim={s:.4f}:{e:.4f},setpts=PTS-STARTPTS[v{i}]")
        parts.append(f"[0:a]atrim={s:.4f}:{e:.4f},asetpts=PTS-STARTPTS,afade=t=in:d={fade},afade=t=out:st={e - s - fade:.4f}:d={fade}[a{i}]")
        labels.append(f"[v{i}][a{i}]")
    parts.append(f"{''.join(labels)}concat=n={len(ranges)}:v=1:a=1[v][a]")
    tmp = proj / "source_tight.tmp.mp4"
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(src), "-filter_complex", ";".join(parts),
         "-map", "[v]", "-map", "[a]", "-r", str(FPS), "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p",
         "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(tmp)],
        check=True,
    )
    tmp.replace(cur)

    # remap word times onto the new timeline
    offsets, t = [], 0.0
    for s, e in ranges:
        offsets.append((s, e, t))
        t += e - s

    def remap(x: float) -> float:
        for s, e, o in offsets:
            if x <= e:
                return round(o + max(0.0, x - s), 3)
        return round(t, 3)

    new_words = []
    for w in kept_words:
        nw = dict(w, s=remap(w["s"]), e=remap(w["e"]))
        if nw["e"] > nw["s"]:
            new_words.append(nw)
    segs = []
    for sg in tr.get("segments", []):
        ws = [w for w in new_words if remap(sg["s"]) - 0.01 <= w["s"] <= remap(sg["e"]) + 0.01]
        if ws:
            segs.append({"s": ws[0]["s"], "e": ws[-1]["e"], "text": " ".join(w["w"] for w in ws)})
    save_json(proj / "transcript.json", {**tr, "words": new_words, "segments": segs, "tightened": {"ranges": ranges}})
    with open(proj / "transcript.txt", "w", encoding="utf-8") as f:
        for sg in segs:
            f.write(f"[{fmt_t(sg['s'])} → {fmt_t(sg['e'])}] {sg['text']}\n")
    print(f"source.mp4 now {t:.2f} s (original: source_untight.mp4). Joins (jump cuts) at:")
    print("  " + ", ".join(f"{o:.2f}" for _, _, o in offsets[1:]))
    if (proj / "project.json").exists():
        pj = load_json(proj / "project.json")
        pj["duration"] = round(t, 3)
        pj["joins"] = [round(o, 3) for _, _, o in offsets[1:]]
        save_json(proj / "project.json", pj)


if __name__ == "__main__":
    sys.exit(main())

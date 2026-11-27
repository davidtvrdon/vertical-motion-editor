#!/usr/bin/env python3
"""Assemble a project's source.mp4 from several ranges of a longer window (jump cuts).

    python3 scripts/splice_source.py <project> --keep 44.8-58.1 58.15-69.3 91.8-118.95

Ranges are SOURCE seconds of the project's current source.mp4. The first run keeps the original as
source_window.mp4 (later runs always cut from it, so you can re-run with different ranges). The
result is re-encoded (CFR 30 fps, H.264, a keyframe every second so seeks stay frame-exact) with a
40 ms audio fade at every join so the cuts don't click. Range edges snap to the 30 fps frame grid,
always toward keeping more (a join between frames gives one-frame freezes and video/audio that disagree).

With --tighten MIN every pause longer than MIN seconds inside a range is shortened to 2 x 0.15 s
(dead air out, speech untouched). Pauses come from silencedetect; --lull DB also counts breathy
stretches that stay under DB on a 50 ms RMS envelope (room tone and breaths at -28..-36 dB read as
dead air but pass silencedetect). Start with --lull -32 and check the result by ear.

project.json gets `duration`, `splice` (the final ranges) and `spliceManual` (the --keep ranges: joins
between them are your edit, joins inside them came from --tighten). The transcript of the window is
kept as transcript_window.json, so scripts/seam_check.py can check every join against it.
Run transcribe.py again afterwards: word times in transcript.json belong to the spliced source.
"""
import argparse
import array
import math
import re
import shutil
import subprocess
import sys

from common import ffprobe, load_json, need, project_dir, save_json

FADE = 0.04
KEEP = 0.15  # silence kept on each side of a tightened pause
FPS = 30


def parse(r: str) -> tuple[float, float]:
    a, b = r.split("-")
    return float(a), float(b)


def silences(path, noise="-38dB", d=0.3) -> list[tuple[float, float]]:
    out = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(path), "-af", f"silencedetect=noise={noise}:d={d}", "-vn", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    return list(zip(starts, ends))


def lulls(path, db: float, min_len: float, win: float = 0.05) -> list[tuple[float, float]]:
    """Stretches whose 50 ms RMS stays below `db` dBFS for at least min_len s (breaths, room tone)."""
    sr = 16000
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"],
        capture_output=True, check=True,
    ).stdout
    smp = array.array("h")
    smp.frombytes(raw[: len(raw) // 2 * 2])
    n = int(sr * win)
    out, start = [], None
    for i in range(0, len(smp) - n, n):
        chunk = smp[i : i + n]
        rms = math.sqrt(sum(x * x for x in chunk) / n) / 32768.0
        quiet = (20 * math.log10(rms) if rms > 0 else -120.0) < db
        t = i / sr
        if quiet and start is None:
            start = t
        elif not quiet and start is not None:
            if t - start >= min_len:
                out.append((start, t))
            start = None
    if start is not None and len(smp) / sr - start >= min_len:
        out.append((start, len(smp) / sr))
    return out


def merge(spans: list[tuple[float, float]]) -> list[tuple[float, float]]:
    out: list[list[float]] = []
    for a, b in sorted(spans):
        if out and a <= out[-1][1]:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    return [(a, b) for a, b in out]


def snap(ranges: list[tuple[float, float]]) -> list[tuple[float, float]]:
    """Keep edges on whole frames, rounded outward (a keep never shrinks into speech)."""
    return [(math.floor(s * FPS + 1e-6) / FPS, math.ceil(e * FPS - 1e-6) / FPS) for s, e in ranges]


def tighten(ranges, sil, min_len):
    """Split each range around the middle of every silence longer than min_len."""
    out = []
    for s, e in ranges:
        cur = s
        for a, b in sil:
            if b - a >= min_len and a > cur and b < e:
                out.append((cur, a + KEEP))
                cur = b - KEEP
        out.append((cur, e))
    return out


def assemble(project: str, ranges: list[tuple[float, float]], manual: list[tuple[float, float]] | None = None) -> float:
    """Cut `ranges` (seconds of source_window.mp4) out of the window and join them into source.mp4."""
    need("ffmpeg")
    proj = project_dir(project)
    window = proj / "source_window.mp4"
    src = proj / "source.mp4"
    if not window.exists():
        shutil.move(src, window)
    # Segment by segment (low memory, any number of ranges), then a lossless join: video stays as encoded,
    # audio goes through PCM so the AAC encoder primes once at the end instead of at every join.
    tmpdir = proj / ".splice_tmp"
    shutil.rmtree(tmpdir, ignore_errors=True)
    tmpdir.mkdir()
    parts = []
    for i, (s, e) in enumerate(ranges):
        part = tmpdir / f"p{i:03d}.mkv"
        fade = f"afade=t=in:d={FADE},afade=t=out:st={max(e - s - FADE, 0):.3f}:d={FADE}"
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", f"{s:.3f}", "-i", str(window), "-t", f"{e - s:.3f}",
             "-af", fade, "-r", "30", "-c:v", "libx264", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p", "-g", str(FPS), "-keyint_min", str(FPS),
             "-c:a", "pcm_s16le", "-ar", "48000", str(part)],
            check=True,
        )
        parts.append(part)
    lst = tmpdir / "list.txt"
    lst.write_text("".join(f"file '{p.name}'\n" for p in parts))
    tmp = proj / "source_splice.mp4"
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst),
         "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(tmp)],
        check=True,
    )
    shutil.rmtree(tmpdir, ignore_errors=True)
    tmp.replace(src)
    meta = ffprobe(src)
    info = load_json(proj / "project.json")
    info["duration"] = meta["duration"]
    info["splice"] = [[round(s, 4), round(e, 4)] for s, e in ranges]
    info["spliceManual"] = [[round(s, 4), round(e, 4)] for s, e in (manual or ranges)]
    save_json(proj / "project.json", info)
    return meta["duration"]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--keep", nargs="+", required=True, help="ranges a-b in seconds of the window file")
    ap.add_argument("--tighten", type=float, metavar="MIN", help="shorten silences longer than MIN s (e.g. 0.45)")
    ap.add_argument("--lull", type=float, metavar="DB", help="with --tighten: also shorten breathy pauses under DB dBFS (try -32)")
    args = ap.parse_args()
    need("ffmpeg")
    proj = project_dir(args.project)
    if not (proj / "source_window.mp4").exists():
        shutil.move(proj / "source.mp4", proj / "source_window.mp4")
        # the window's words are what seam_check.py compares every join against
        if (proj / "transcript.json").exists() and not (proj / "transcript_window.json").exists():
            shutil.copy(proj / "transcript.json", proj / "transcript_window.json")
    manual = merge(snap([parse(r) for r in args.keep]))
    ranges = manual
    if args.tighten:
        window = proj / "source_window.mp4"
        gaps = silences(window)
        if args.lull is not None:
            gaps = merge(gaps + lulls(window, args.lull, args.tighten))
        ranges = merge(snap(tighten(manual, gaps, args.tighten)))
    dur = assemble(args.project, ranges, manual)
    print(f"{args.project}: {len(ranges)} ranges → {dur:.1f}s")


if __name__ == "__main__":
    sys.exit(main())

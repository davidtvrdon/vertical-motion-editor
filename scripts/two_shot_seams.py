#!/usr/bin/env python3
"""Find side-by-side two-shots in a 16:9 recording: frames with a hard vertical seam at the frame centre.

    .venv/bin/python scripts/two_shot_seams.py <project> [--input source.mp4] [--min 0.25]

Remote-recording tools (Riverside, Zoom, StreamYard …) cut between single shots and a side-by-side two-shot.
Every two-shot interval printed here needs a source.focusTrack entry (x ≈ 0.74 for the person on the right,
0.25 for the left, or a `region` for one half), otherwise the 9:16 / 4:5 / 1:1 crop sits on the seam and shows
a sliver of both people. shot_map.py can merge a short two-shot into the next single shot; this catches it.
Prints the intervals in seconds of the input file (= output seconds while plan.source.start is 0).
"""
import argparse
import json
import subprocess

import numpy as np

from common import project_dir

FPS, W, H = 12, 192, 108


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("--input", default="source.mp4")
    ap.add_argument("--min", type=float, default=0.25, help="shortest two-shot to report, seconds (default 0.25)")
    args = ap.parse_args()
    src = project_dir(args.project) / args.input

    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(src), "-vf", f"fps={FPS},scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
        capture_output=True, check=True,
    ).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
    c = W // 2
    seam = np.abs(fr[:, :, c] - fr[:, :, c - 1]).mean(1)  # jump across the centre column pair
    ref = np.median(np.abs(np.diff(fr[:, :, c - 20:c + 20], axis=2)).mean(1), axis=1)  # typical neighbour jump
    two = seam > np.maximum(8, ref * 4)

    runs, start = [], None
    min_frames = max(1, round(args.min * FPS))
    for i, v in enumerate(list(two) + [False]):
        if v and start is None:
            start = i
        if not v and start is not None:
            if i - start >= min_frames:
                runs.append({"start": round(start / FPS, 2), "end": round(i / FPS, 2)})
            start = None
    print(json.dumps(runs))
    if runs:
        print(f"{len(runs)} two-shot stretch(es): give each a source.focusTrack entry (x or region) so the crop "
              "never sits on the seam.")


if __name__ == "__main__":
    main()

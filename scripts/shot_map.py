#!/usr/bin/env python3
"""Shots of a two-host Riverside recording → who is on screen, who talks, what to cover, where to crop.

    .venv/bin/python scripts/shot_map.py <project> --speakers "0-37.5:right,37.5-60:left" [--min-cover 0.8]

Why not shot_speakers.py: its mouth-motion score cannot tell a talking host from a listener in this setup
(it labelled the speaker's shots "listener" on an episode). Here the shot kind comes from pixels and the speaker
timeline from YOU (read it off the Riverside transcript labels / the audio):

  * hosts are named by the side they sit on in the two-shot: `right` and `left`. A frame is `right` (the host
    in front of a bright background) when the top band of both frame halves is bright, `left` (darker background)
    when both are dark, `two` (side by side) when the left half is dark and the right half is bright.
    This brightness rule fits one studio setup: tune BRIGHT (and the regions below) to yours and check a contact sheet.
  * a stretch where the person on screen is not the speaker, longer than --min-cover, is a reaction shot:
    printed as `cover` intervals → put a cutaway over each (or splice it out).
  * `focusTrack` is printed ready to paste into plan.source.focusTrack (face centre per single shot;
    `region` = the speaker's half in a two-shot, so no sliver of the other half shows in the face window).

Needs layout.faces (scripts/analyze_faces.py) for the face centres. Writes project.json → layout.shots.
Times are source seconds (= output seconds while plan.source.start is 0).
"""
import argparse
import json

import cv2
import numpy as np

from common import load_json, project_dir, save_json

REGION = {  # two-shot crops (fractions of the source width); y = face-centre row
    "right": {"x0": 0.54, "x1": 1.0, "y": 0.535},
    "left": {"x0": 0.0, "x1": 0.47, "y": 0.38},
}
TWO_X = {"right": 0.81, "left": 0.25}
BRIGHT = 175  # mean grey level of the top band that counts as a bright background


def classify(path: str):
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    rows = []
    for i in range(n):
        ok, f = cap.read()
        if not ok:
            break
        if i % 3:
            continue
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        h, w = g.shape
        top = g[: int(h * 0.15)]
        a, b = top[:, : w // 2].mean() > BRIGHT, top[:, w // 2 :].mean() > BRIGHT
        kind = "right" if a and b else ("two" if (not a) and b else ("left" if not a and not b else "other"))
        rows.append((i / fps, kind))
    dur = n / fps
    runs: list[list] = []
    for t, k in rows:
        if runs and runs[-1][2] == k:
            runs[-1][1] = t + 3 / fps
        else:
            if runs:
                runs[-1][1] = t
            runs.append([t, t + 3 / fps, k])
    if runs:
        runs[0][0] = 0.0
        runs[-1][1] = dur
    # absorb 1-sample flickers
    out: list[list] = []
    for r in runs:
        if out and (r[1] - r[0] < 0.25 or r[2] == "other"):
            out[-1][1] = r[1]
        elif out and out[-1][2] == r[2]:
            out[-1][1] = r[1]
        else:
            out.append(r)
    return out, dur


def parse_speakers(s: str, dur: float):
    segs = []
    for part in s.split(","):
        rng, who = part.split(":")
        a, b = rng.split("-")
        segs.append((float(a), float(b) if b else dur, who.strip()))
    return segs


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--speakers", required=True, help='"0-37.5:right,37.5-60:left" (source seconds)')
    ap.add_argument("--min-cover", type=float, default=0.8, help="shortest wrong-person stretch (s) that counts as a reaction shot")
    args = ap.parse_args()
    proj = project_dir(args.project)
    shots, dur = classify(str(proj / "source.mp4"))
    spk = parse_speakers(args.speakers, dur)

    def speaker_at(t: float) -> str:
        for a, b, w in spk:
            if a <= t < b:
                return w
        return spk[-1][2]

    pj = load_json(proj / "project.json")
    faces = (pj.get("layout") or {}).get("faces") or []

    def face_x(a: float, b: float, fallback: float) -> float:
        xs = [x + w / 2 for t, x, y, w, h in faces if a <= t < b]
        return round(float(np.median(xs)), 3) if xs else fallback

    # cut shots at speaker changes
    cuts = sorted({0.0, dur, *[a for a, _, _ in spk], *[b for _, b, _ in spk if b < dur], *[r[0] for r in shots], *[r[1] for r in shots]})
    pieces = []
    for a, b in zip(cuts, cuts[1:]):
        if b - a < 0.05:
            continue
        mid = (a + b) / 2
        kind = next((k for s, e, k in shots if s <= mid < e), "other")
        who = speaker_at(mid)
        pieces.append({"start": round(a, 2), "end": round(b, 2), "on": kind, "speaker": who})

    cover, track = [], []
    for p in pieces:
        kind, who = p["on"], p["speaker"]
        if kind in ("right", "left"):
            p["ok"] = kind == who
            track.append({"start": p["start"], "end": p["end"], "x": face_x(p["start"], p["end"], 0.5)})
        elif kind == "two":
            p["ok"] = True
            track.append({"start": p["start"], "end": p["end"], "x": TWO_X[who], "region": REGION[who]})
        else:
            p["ok"] = True
        if not p["ok"]:
            if cover and abs(cover[-1][1] - p["start"]) < 0.05:
                cover[-1][1] = p["end"]
            else:
                cover.append([p["start"], p["end"]])
    cover = [[round(a, 2), round(b, 2)] for a, b in cover if b - a >= args.min_cover]
    # merge focusTrack neighbours with the same crop
    merged = []
    for t in track:
        if merged and merged[-1].get("region") == t.get("region") and abs(merged[-1]["x"] - t["x"]) < 0.04 and abs(merged[-1]["end"] - t["start"]) < 0.05:
            merged[-1]["end"] = t["end"]
        else:
            merged.append(dict(t))

    pj.setdefault("layout", {})["shots"] = pieces
    pj["layout"]["cover"] = cover
    save_json(proj / "project.json", pj)
    print(f"{'time':>13}  {'on screen':>9}  {'speaker':>7}")
    for p in pieces:
        flag = "" if p["ok"] else "  <- reaction shot (cover)"
        print(f"{p['start']:6.2f}-{p['end']:6.2f}  {p['on']:>9}  {p['speaker']:>7}{flag}")
    print("\ncover =", json.dumps(cover))
    print("focusTrack =", json.dumps(merged))


if __name__ == "__main__":
    main()

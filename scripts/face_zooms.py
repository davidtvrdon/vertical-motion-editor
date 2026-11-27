#!/usr/bin/env python3
"""Write plan.zooms so every face stretch gets a fresh framing, including at the jump cuts left by
tighten.py (project.json "joins"): a join without a framing change reads as a glitch, with one it
reads as an intentional punch-in.

    python3 scripts/face_zooms.py <project> [--scales 1.0,1.1,1.05,1.14] [--hook-push]

Face stretches = the timeline minus the plan's cutaways. Split-screen stretches (project.json
layout) get no zoom (it would crop the stacked faces). Joins closer than 0.6 s to a stretch edge
are ignored. --hook-push makes the first face stretch a slow push-in instead of a snap.
"""
import argparse

from common import load_json, project_dir, save_json


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--scales", default="1.0,1.1,1.04,1.14")
    ap.add_argument("--hook-push", action="store_true")
    args = ap.parse_args()
    proj = project_dir(args.project)
    plan = load_json(proj / "plan.json")
    info = load_json(proj / "project.json")
    scales = [float(s) for s in args.scales.split(",")]
    dur = plan["duration"]
    joins = info.get("joins", [])
    split = (plan.get("layout") or {}).get("splitScreen") or (info.get("layout") or {}).get("splitScreen") or []

    # face stretches between cutaways
    cuts = sorted((c["start"], c["end"]) for c in plan.get("cuts", []))
    faces, t = [], 0.0
    for s, e in cuts:
        if s - t > 0.05:
            faces.append((t, s))
        t = max(t, e)
    if dur - t > 0.05:
        faces.append((t, dur))

    # split each stretch at joins and at split-screen edges
    zooms, k = [], 0
    for fs, fe in faces:
        marks = sorted({fs, fe, *[j for j in joins if fs + 0.6 < j < fe - 0.6],
                        *[x for r in split for x in (r["start"], r["end"]) if fs + 0.3 < x < fe - 0.3]})
        for a, b in zip(marks, marks[1:]):
            in_split = any(r["start"] - 0.05 <= a and b <= r["end"] + 0.05 for r in split)
            if in_split:
                continue
            scale = scales[k % len(scales)]
            k += 1
            if scale == 1.0 and not (args.hook_push and not zooms):
                continue
            z = {"start": round(a, 3), "end": round(b, 3), "scale": scale, "ease": "snap"}
            if args.hook_push and not zooms:
                z.update(scale=max(scale, 1.08), ease="smooth")
            zooms.append(z)
    plan["zooms"] = zooms
    save_json(proj / "plan.json", plan)
    print(f"{len(faces)} face stretches · {len(zooms)} zooms → plan.json")
    for z in zooms:
        print(f"  {z['start']:6.2f}–{z['end']:6.2f}  ×{z['scale']}  {z['ease']}")


if __name__ == "__main__":
    main()

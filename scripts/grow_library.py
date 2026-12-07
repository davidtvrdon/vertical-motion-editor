#!/usr/bin/env python3
"""Grow the motion-graphics library: one new idea per editing run.

    python3 scripts/grow_library.py new <Name> --kind scene|overlay|split --project <name> \
        --idea "what it shows" --when "the sentence pattern that triggers it" [--sample '{"label":"x"}']
    python3 scripts/grow_library.py sync      # regenerate index.ts + references/grown-library.md from ideas.json
    python3 scripts/grow_library.py list      # every idea grown so far
    python3 scripts/grow_library.py check     # every idea has its component, doc entry and gallery sample

`new` scaffolds src/components/grown/<Name>.tsx (a working starter in the theme's style), records the idea in
src/components/grown/ideas.json and runs `sync`. The component is then registered everywhere a built-in is: the
Remotion SCENES/OVERLAYS maps, the validator (scripts/common.py reads ideas.json), the Gallery and the catalog doc.
You still write the real animation in <Name>.tsx; see references/extending.md and references/grown-library.md.
"""
import argparse
import datetime
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GROWN = ROOT / "src" / "components" / "grown"
IDEAS = GROWN / "ideas.json"
DOC = ROOT / ".claude" / "skills" / "video-motion-graphics-ai-editor" / "references" / "grown-library.md"

SCENE_TPL = '''import React from 'react';
import {colors, glue} from '../../brand';
import {useProgress, useSpringIn} from '../../lib/anim';
import {useSafe} from '../../lib/safe';
import {Icon} from '../Icon';
import {BrandBox} from '../BrandBox';
import {Base, Center, Drop, SceneBg, Tone, TONE} from '../scenes/common';

/** __IDEA__ */
export const __NAME__: React.FC<Base & {label: string; tone?: Tone}> = ({label, tone = 'paper', durationInFrames}) => {
  const safe = useSafe();
  const t = TONE[tone];
  const s = useSpringIn(4);
  const p = useProgress(6, Math.max(12, durationInFrames * 0.4));
  return (
    <SceneBg tone={tone}>
      <Center gap={40}>
        <div style={{transform: `scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 2)}}>
          <Icon name="chip" height={300 * safe.u} />
        </div>
        <Drop delay={8}>
          {(ex) => (
            <BrandBox color={t.box} extrude={ex} depth={26 * safe.u} stroke={8 * safe.u}>
              <span style={{fontSize: 110 * safe.u, fontWeight: 900}}>{glue(label)}</span>
            </BrandBox>
          )}
        </Drop>
        <div style={{width: 520 * safe.u * p, height: 10 * safe.u, background: colors.dark}} />
      </Center>
    </SceneBg>
  );
};
'''

OVERLAY_TPL = '''import React from 'react';
import {glue} from '../../brand';
import {useSafe} from '../../lib/safe';
import {Icon} from '../Icon';
import {BrandBox} from '../BrandBox';
import {Anchor, Base, DropIn, Pos} from '../overlays/shared';

/** __IDEA__ */
export const __NAME__: React.FC<Base & {text: string; icon?: string; position?: Pos}> = ({text, icon = 'chip', position = 'top', durationInFrames}) => {
  const safe = useSafe();
  return (
    <Anchor position={position}>
      <DropIn durationInFrames={durationInFrames}>
        {(ex) => (
          <BrandBox color="primary" extrude={ex} depth={18 * safe.u} padding={`${10 * safe.u}px ${28 * safe.u}px`}>
            <span style={{display: 'flex', alignItems: 'center', gap: 20 * safe.u, fontSize: 70 * safe.u, fontWeight: 900}}>
              <Icon name={icon} height={110 * safe.u} />
              {glue(text)}
            </span>
          </BrandBox>
        )}
      </DropIn>
    </Anchor>
  );
};
'''

SPLIT_TPL = '''import React from 'react';
import {useVideoConfig} from 'remotion';
import {glue} from '../../brand';
import {useSafe} from '../../lib/safe';
import {BrandBox} from '../BrandBox';
import {Base, DropIn} from '../overlays/shared';

/** __IDEA__ (a split-screen overlay: sits on the seam between the two halves; `speaker` = who is talking) */
export const __NAME__: React.FC<Base & {text: string; speaker?: 'top' | 'bottom'}> = ({text, speaker, durationInFrames}) => {
  const safe = useSafe();
  const {height} = useVideoConfig();
  return (
    <div style={{position: 'absolute', left: safe.x, width: safe.w, top: height / 2, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>
      <DropIn durationInFrames={durationInFrames}>
        {(ex) => (
          <BrandBox color={speaker === 'bottom' ? 'white' : 'primary'} extrude={ex} depth={14 * safe.u} stroke={5 * safe.u}>
            <span style={{fontSize: 56 * safe.u, fontWeight: 900}}>{glue(text)}</span>
          </BrandBox>
        )}
      </DropIn>
    </div>
  );
};
'''
TPL = {"scene": SCENE_TPL, "overlay": OVERLAY_TPL, "split": SPLIT_TPL}
DEFAULT_SAMPLE = {"scene": {"label": "Sample"}, "overlay": {"text": "Sample"}, "split": {"text": "Sample"}}


def load():
    return json.loads(IDEAS.read_text() or "[]")


def save(ideas):
    IDEAS.write_text(json.dumps(ideas, ensure_ascii=False, indent=2) + "\n")


def sync():
    ideas = load()
    imports, scenes, overlays = [], [], []
    for i in ideas:
        n = i["name"]
        imports.append(f"import {{{n}}} from './{n}';")
        (scenes if i["kind"] == "scene" else overlays).append(n)
    ts = "// GENERATED by scripts/grow_library.py sync. Do not edit; edit ideas.json / the component files.\n"
    ts += "/* eslint-disable @typescript-eslint/no-explicit-any */\nimport React from 'react';\n" + "\n".join(imports) + "\n\n"
    ts += "export const GROWN_SCENES: Record<string, React.FC<any>> = {" + ", ".join(scenes) + "};\n"
    ts += "export const GROWN_OVERLAYS: Record<string, React.FC<any>> = {" + ", ".join(overlays) + "};\n"
    ts += "/** kind + sample props of every grown idea (for the Gallery). */\n"
    ts += "export const GROWN_SAMPLES: {name: string; kind: 'scene' | 'overlay' | 'split'; sample: Record<string, unknown>}[] = " + json.dumps(
        [{"name": i["name"], "kind": i["kind"], "sample": i.get("sample", {})} for i in ideas], ensure_ascii=False) + ";\n"
    (GROWN / "index.ts").write_text(ts)

    doc = ["# Grown library: one new idea per editing run", "",
           "Generated by `python3 scripts/grow_library.py sync` from `src/components/grown/ideas.json`. Do not edit by hand.",
           "Every entry is a registered scene/overlay: use it from `plan.json` exactly like the built-ins. Check this list",
           "before inventing something: if an idea here fits, reuse it (pattern budget applies).", "",
           f"**{len(ideas)} ideas so far.**", ""]
    for i in reversed(ideas):
        kind = {"scene": "scene (full-frame cutaway)", "overlay": "overlay (on the face)", "split": "split-screen overlay (on the seam)"}[i["kind"]]
        doc += [f"## {i['name']} · {kind}", f"- Added {i['added']} while editing `{i['project']}`.",
                f"- Idea: {i['idea']}", f"- Use when: {i['when']}",
                f"- Sample props: `{json.dumps(i.get('sample', {}), ensure_ascii=False)}`", f"- Code: `src/components/grown/{i['name']}.tsx`", ""]
    if not ideas:
        doc.append("_Nothing yet: the first editing run adds the first idea._")
    DOC.write_text("\n".join(doc) + "\n")


def cmd_new(a):
    if not re.fullmatch(r"[A-Z][A-Za-z0-9]+", a.name):
        sys.exit("Name must be PascalCase, e.g. SpotlightShelf")
    ideas = load()
    if any(i["name"] == a.name for i in ideas):
        sys.exit(f"{a.name} already exists in the grown library")
    sys.path.insert(0, str(ROOT / "scripts"))
    from common import OVERLAYS, SCENES  # noqa: E402
    if a.name in SCENES or a.name in OVERLAYS:
        sys.exit(f"{a.name} already exists as a built-in component, pick a new name")
    f = GROWN / f"{a.name}.tsx"
    f.write_text(TPL[a.kind].replace("__NAME__", a.name).replace("__IDEA__", a.idea.replace("*/", "")))
    ideas.append({"name": a.name, "kind": a.kind, "added": datetime.date.today().isoformat(), "project": a.project,
                  "idea": a.idea, "when": a.when, "sample": json.loads(a.sample) if a.sample else DEFAULT_SAMPLE[a.kind]})
    save(ideas)
    sync()
    print(f"created {f.relative_to(ROOT)} and registered {a.name} ({a.kind}).")
    print("Next: write the real animation in the component, `npm run typecheck`, render a Gallery still, then commit.")


def cmd_check(_):
    bad = 0
    ideas = load()
    idx = (GROWN / "index.ts").read_text() if (GROWN / "index.ts").exists() else ""
    doc = DOC.read_text() if DOC.exists() else ""
    for i in ideas:
        n = i["name"]
        for ok, msg in [((GROWN / f"{n}.tsx").exists(), "component file missing"), (n in idx, "not in index.ts (run sync)"), (f"## {n} ·" in doc, "not in grown-library.md (run sync)"),
                        (all(i.get(k) for k in ("idea", "when", "project", "added")), "idea/when/project/added empty")]:
            if not ok:
                bad += 1
                print(f"{n}: {msg}")
    print(f"{len(ideas)} grown ideas, {bad} problems")
    sys.exit(1 if bad else 0)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    n = sub.add_parser("new")
    n.add_argument("name")
    n.add_argument("--kind", choices=["scene", "overlay", "split"], required=True)
    n.add_argument("--project", required=True, help="the project whose edit inspired it")
    n.add_argument("--idea", required=True, help="what it shows, one sentence")
    n.add_argument("--when", required=True, help="the kind of sentence/moment that should trigger it")
    n.add_argument("--sample", help="JSON sample props for the Gallery")
    sub.add_parser("sync")
    sub.add_parser("list")
    sub.add_parser("check")
    a = ap.parse_args()
    if a.cmd == "new":
        cmd_new(a)
    elif a.cmd == "sync":
        sync()
    elif a.cmd == "list":
        for i in load():
            print(f"{i['added']}  {i['kind']:<8} {i['name']:<22} {i['project']}: {i['idea']}")
    else:
        cmd_check(a)


if __name__ == "__main__":
    main()

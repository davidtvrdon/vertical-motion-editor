#!/usr/bin/env python3
"""Check every jump cut (join) of a spliced source for the faults viewers hear but stills never show.

    python3 scripts/seam_check.py <project> [--probe] [--model small] [--language sk]

Run it after splice_source.py (and before planning), and again whenever the ranges change.

Joins come from project.json `splice` (the kept ranges of source_window.mp4). A join between two
--keep ranges is MANUAL (your edit: a retake, a skipped passage); a join inside one came from
--tighten (SILENCE: only a pause was removed). Words come from transcript_window.json, the window's
transcript that splice_source.py keeps, so every check runs on the words as spoken, before cutting.

Per join:
  clipped word   a word straddles the removed range: its tail or head is cut off. Whisper pads word ends
                 into pauses, so SILENCE joins get a wide tolerance and only count when --probe confirms.
  repeated word  the same word right before and right after a MANUAL join, or the same two words
                 (any join): a retake that was not cut out cleanly.
  dead air       the join sits inside a stretch that stays quiet for > 0.7 s (50 ms RMS envelope, so
                 breathy pauses count too, not only digital silence).
  click          an audio jump right at the join (max sample-to-sample difference in +-40 ms).
Whole clip (works without a splice too, on transcript.json):
  stutter tell   a short word (<= 3 letters) lasting > 0.6 s: Whisper often folds a false start
                 ("f-, f-, phenomenon") into one long short word. Listen there.
  shared start   two consecutive words with the same start time: Whisper lost the timing there;
                 captions and visuals synced to those words will be off.
  repeat phrase  the same 3 words twice within 5 s: a leftover retake (Whisper sometimes also
                 invents these on non-speech, so confirm by ear).

--probe re-listens to each word that crosses a join (WhisperX, ~10 s per word on a CPU with `small`): it
transcribes 5.5 s around the join in the SPLICED file and the same stretch of the UNCUT window, and compares
the two hearings of that word. Whole in both = Whisper padding (cleared); a shorter piece = clipped (HIGH)
or a stray fragment of a word you cut (MEDIUM); gone = cleanly removed. Comparing against the uncut hearing
matters: on 5 s of context the model mishears intact words ("batériou" -> "materiou") but does so in both
files, and a clipped word survives as a fragment that a prefix test would accept ("očakávajú" -> "očaká u").
Tested on Slovak speech with planted cuts (clipped tail, clipped head, clean sentence removal, silence joins).
Never re-transcribe the whole cut and diff it: Whisper invents and merges words at jump cuts on every run.

Exit 1 when a HIGH finding remains. Fix: move the range edge (cut later for a clipped tail, earlier for
a clipped head, by the overlap + 60 ms), drop the duplicate words, then re-run splice_source.py.
"""
import argparse
import math
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from common import load_json, load_theme, project_dir

TOL_MANUAL, TOL_SILENCE = 0.06, 0.25
DEAD_AIR = 0.7
CLICK = 0.35
SHORT, LONG_SHORT_WORD = 3, 0.6


def norm(w: str) -> str:
    return re.sub(r"[^\w']", "", w.lower())


def envelope(path: Path, t0: float, dur: float, win: float = 0.05) -> list[tuple[float, float]]:
    """(time, dBFS) per 50 ms window of path[t0 : t0+dur]."""
    sr = 16000
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-ss", f"{max(0, t0):.3f}", "-t", f"{dur:.3f}", "-i", str(path), "-vn", "-ac", "1",
         "-ar", str(sr), "-f", "s16le", "-"], capture_output=True, check=True,
    ).stdout
    n = int(sr * win)
    count = len(raw) // 2
    import array
    smp = array.array("h")
    smp.frombytes(raw[: count * 2])
    out = []
    for i in range(0, max(0, count - n), n):
        rms = math.sqrt(sum(x * x for x in smp[i : i + n]) / n) / 32768.0
        out.append((max(0, t0) + i / sr, 20 * math.log10(rms) if rms > 0 else -120.0))
    return out


def speech_level(path: Path, dur: float) -> float:
    env = sorted(db for _, db in envelope(path, 0, min(dur, 600)))
    return env[int(len(env) * 0.75)] if env else -20.0


def quiet_run(path: Path, t: float, thr: float) -> float:
    """Length of the below-threshold run that contains time t."""
    env = envelope(path, t - 1.5, 3.0)
    idx = min(range(len(env)), key=lambda i: abs(env[i][0] - t), default=None)
    if idx is None or env[idx][1] >= thr:
        return 0.0
    a = b = idx
    while a > 0 and env[a - 1][1] < thr:
        a -= 1
    while b < len(env) - 1 and env[b + 1][1] < thr:
        b += 1
    return env[b][0] - env[a][0] + 0.05


def click(path: Path, t: float) -> float:
    out = subprocess.run(
        ["ffmpeg", "-nostdin", "-hide_banner", "-ss", f"{max(0, t - 0.04):.3f}", "-t", "0.08", "-i", str(path),
         "-af", "astats=metadata=0", "-vn", "-f", "null", "-"], capture_output=True, text=True,
    ).stderr
    vals = re.findall(r"Max difference:\s*([\d.]+)", out)
    return float(vals[-1]) if vals else 0.0


def similar(a: str, b: str) -> float:
    from difflib import SequenceMatcher
    return SequenceMatcher(None, a, b).ratio()


class Prober:
    """Is a word still whole after the cut? Transcribe ~5.5 s around the join in the spliced file AND the same
    stretch of the uncut window with the same model, and compare the two hearings of that word.

    Comparing against a reference hearing (not against the transcript text) cancels the model's own mishearings:
    on a short window it may hear "batériou" as "materiou", but then it does so in both files. A clipped word comes
    back as a shorter fragment ("očakávajú" -> "očaká u"), which a prefix test would wrongly accept as present."""

    MATCH = 0.85     # cut hearing this close to the uncut hearing = the same, whole word
    FRAGMENT = 0.5   # between FRAGMENT and MATCH = a piece of the word (clipped, or a stray syllable left in)

    def __init__(self, model: str, language: str):
        try:
            import whisperx  # noqa: WPS433
        except ImportError:
            sys.exit("--probe needs whisperx: source .venv/bin/activate (or bash scripts/setup.sh)")
        self.wx, self.language = whisperx, language
        self.model = whisperx.load_model(model, "cpu", compute_type="int8", language=language)

    def hear(self, path: Path, t: float) -> list[str]:
        with tempfile.TemporaryDirectory() as d:
            wav = Path(d) / "probe.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0, t - 2.75):.3f}", "-t", "5.5", "-i", str(path),
                            "-vn", "-ac", "1", "-ar", "16000", str(wav)], check=True)
            res = self.model.transcribe(self.wx.load_audio(str(wav)), batch_size=4, language=self.language)
        return [n for n in (norm(x) for s in res.get("segments", []) for x in s.get("text", "").split()) if n]

    def intact(self, spliced: Path, t_out: float, window: Path, t_win: float, word: str) -> tuple[float | None, str]:
        """Similarity of the cut hearing to the uncut hearing of `word` (1.0 = whole; None = the model doesn't
        hear the word even uncut, so the probe can't decide), plus a one-line detail."""
        w = norm(word)
        ref_tokens = self.hear(window, t_win)
        ref = max(ref_tokens, key=lambda x: similar(x, w), default="")
        if similar(ref, w) < 0.5:
            return None, f"the model doesn't hear '{word}' even in the uncut window (heard: {' '.join(ref_tokens)})"
        cut_tokens = self.hear(spliced, t_out)
        best = max(cut_tokens, key=lambda x: similar(x, ref), default="")
        score = similar(best, ref)
        return score, f"uncut '{ref}' vs cut '{best or '—'}' ({score:.2f})"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--probe", action="store_true", help="re-listen to suspect joins with WhisperX (slow, needs the venv)")
    ap.add_argument("--model", default="small", help="whisper model for --probe (default small)")
    ap.add_argument("--language", default=None, help="default: the brand language, else en")
    args = ap.parse_args()
    args.language = args.language or load_theme().get("language") or "en"

    proj = project_dir(args.project)
    info = load_json(proj / "project.json") if (proj / "project.json").exists() else {}
    src = proj / "source.mp4"
    if not src.exists():
        sys.exit(f"no source.mp4 in {proj}")
    ranges = [tuple(r) for r in info.get("splice") or []]
    manual = [tuple(r) for r in info.get("spliceManual") or ranges]
    manual_ends = {round(e, 3) for _, e in manual}
    window_file = proj / "source_window.mp4"
    wfile = proj / "transcript_window.json"
    window_words = load_json(wfile)["words"] if wfile.exists() else None
    issues: list[tuple[str, float, str]] = []  # (severity, output time, message)
    H, M, L = "HIGH", "MEDIUM", "LOW"
    prober = Prober(args.model, args.language) if args.probe else None
    dur = float(info.get("duration") or 0) or 1e9
    level = speech_level(src, dur)
    quiet_thr = level - 18  # a pause reads as dead air well above digital silence

    # ---- per join -------------------------------------------------------------------------------
    t_out = 0.0
    for i in range(len(ranges) - 1):
        t_out += ranges[i][1] - ranges[i][0]
        rs, re_ = ranges[i][1], ranges[i + 1][0]
        is_manual = round(rs, 3) in manual_ends
        kind = "manual" if is_manual else "silence"
        tag = f"join {i + 1} ({kind}) @ {t_out:.2f}s out / {rs:.2f}–{re_:.2f}s window"

        if window_words is not None:
            tol = TOL_MANUAL if is_manual else TOL_SILENCE
            for w in window_words:
                if "s" not in w:
                    continue
                if w["s"] < rs and w["e"] > rs + tol:
                    what, over = "tail", w["e"] - rs
                    kept, gone = rs - w["s"], min(w["e"], re_) - rs
                elif rs <= w["s"] < re_ - tol and w["e"] > re_:
                    what, over = "head", re_ - w["s"]
                    kept, gone = w["e"] - re_, re_ - w["s"]
                else:
                    continue
                mostly_gone = gone > kept  # by the (padded) word times: cut on purpose, or a clipped edge?
                if prober and window_file.exists():
                    # judge by what is heard, not by padded times: whole = fine, partial = damage, absent = removed
                    score, detail = prober.intact(src, t_out, window_file, rs if what == "tail" else re_, w["w"])
                    if score is None:
                        if is_manual:
                            issues.append((M, t_out, f"{tag}: '{w['w']}' crosses the join; probe undecided ({detail}) — listen"))
                    elif score >= Prober.MATCH:
                        issues.append((L, t_out, f"{tag}: '{w['w']}' crosses the join by {over * 1000:.0f} ms but is heard whole: {detail} (Whisper padding)"))
                    elif score >= Prober.FRAGMENT:
                        if mostly_gone:
                            issues.append((M, t_out, f"{tag}: a fragment of '{w['w']}' survives the cut ({detail}) — move the edge past the word"))
                        else:
                            issues.append((H, t_out, f"{tag}: '{w['w']}' {what} clipped (confirmed: {detail}) — move the edge {'later' if what == 'tail' else 'earlier'} by ~{over * 1000 + 60:.0f} ms"))
                    elif not mostly_gone:
                        issues.append((H, t_out, f"{tag}: '{w['w']}' {what} clipped (confirmed, not heard: {detail}) — move the edge {'later' if what == 'tail' else 'earlier'} by ~{over * 1000 + 60:.0f} ms"))
                elif mostly_gone:
                    if is_manual:
                        issues.append((L, t_out, f"{tag}: '{w['w']}' is mostly cut out; its edge reaches {kept * 1000:.0f} ms past the join (likely Whisper padding) — a stray syllable? confirm with --probe or by ear"))
                else:
                    sev = H if is_manual else L
                    issues.append((sev, t_out, f"{tag}: '{w['w']}' {what} may be clipped ({over * 1000:.0f} ms over the cut){'' if is_manual else '; silence join, likely Whisper padding'} — confirm with --probe or by ear"))
            # kept words next to the join: the last 4 before it, the first 3 after it
            before = [w for w in window_words if "s" in w and ranges[i][0] <= w["s"] < rs][-4:]
            after = [w for w in window_words if "s" in w and re_ - TOL_SILENCE <= w["s"] < ranges[i + 1][1]][:3]
            b, a = [norm(w["w"]) for w in before], [norm(w["w"]) for w in after]
            pairs_b = {tuple(b[k : k + 2]) for k in range(len(b) - 1)}
            dup = next((p for p in (tuple(a[k : k + 2]) for k in range(len(a) - 1)) if p in pairs_b and max(map(len, p)) >= 3), None)
            if dup:
                issues.append((H, t_out, f"{tag}: '{' '.join(dup)}' said on both sides of the join — a retake left in; cut one"))
            elif is_manual and b and a and b[-1] == a[0] and len(a[0]) >= 3:
                # one word repeated is only a retake at a manual join; at a silence join it is the speaker's style
                issues.append((H, t_out, f"{tag}: '{a[0]}' right before and after the join — a retake left in"))

        run = quiet_run(src, t_out, quiet_thr)
        if run > DEAD_AIR:
            issues.append((M, t_out, f"{tag}: {run:.2f}s of near-silence around the join (dead air; tighten that range edge)"))
        c = click(src, t_out)
        if c > CLICK:
            issues.append((M, t_out, f"{tag}: audio jump {c:.2f} at the join (click; the 40 ms fade did not cover it)"))

    # ---- whole clip: Whisper's blind spots ----------------------------------------------------------
    words = load_json(proj / "transcript.json")["words"] if (proj / "transcript.json").exists() else []
    timed = [w for w in words if "s" in w]
    for w in timed:
        if len(norm(w["w"])) <= SHORT and w["e"] - w["s"] > LONG_SHORT_WORD:
            issues.append((M, w["s"], f"'{w['w']}' lasts {w['e'] - w['s']:.2f}s at {w['s']:.2f}s: likely a false start Whisper folded into one word — listen, cut the stumble"))
    for a, b in zip(timed, timed[1:]):
        if abs(a["s"] - b["s"]) < 0.001:
            issues.append((L, a["s"], f"'{a['w']} {b['w']}' share a start time at {a['s']:.2f}s: Whisper lost the timing; check captions/visuals synced there"))
    grams = [(tuple(norm(x["w"]) for x in timed[i : i + 3]), timed[i]["s"]) for i in range(len(timed) - 2)]
    seen: dict[tuple, float] = {}
    for g, t in grams:
        if sum(len(x) for x in g) < 7:
            continue
        if g in seen and 0 < t - seen[g] <= 5.0:
            issues.append((M, t, f"'{' '.join(g)}' twice within {t - seen[g]:.1f}s ({seen[g]:.2f}s and {t:.2f}s): a leftover retake? confirm by ear"))
        seen[g] = t

    # ---- report ---------------------------------------------------------------------------------------
    order = {H: 0, M: 1, L: 2}
    issues.sort(key=lambda x: (order[x[0]], x[1]))
    joins = max(0, len(ranges) - 1)
    mode = "window words" if window_words is not None else "no transcript_window.json: word checks at joins skipped"
    print(f"{proj.name}: {joins} joins ({sum(1 for r in ranges[:-1] if round(r[1], 3) in manual_ends)} manual) · {mode}{' · probed' if prober else ''}")
    for sev, _, msg in issues:
        print(f"  {sev:6} {msg}")
    high = sum(1 for s, _, _ in issues if s == H)
    print("OK" if not high else f"{high} HIGH finding(s): fix the ranges and re-run splice_source.py")
    sys.exit(1 if high else 0)


if __name__ == "__main__":
    main()

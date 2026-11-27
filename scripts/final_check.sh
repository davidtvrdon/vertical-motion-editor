#!/usr/bin/env bash
# Check a finished render before it goes out: loudness, true peak, black / frozen / flash frames,
# decode errors, dead air in the mix, length.
#   bash scripts/final_check.sh <project> [file.mp4] [--fix]
# file defaults to projects/<p>/out/<p>-final.mp4.
# --fix  normalises the audio to -14 LUFS integrated / -1 dBTP (two-pass loudnorm, picture copied untouched)
#        and replaces the file. Platforms turn louder uploads down and leave quieter ones quiet, so -14 is the target.
# Exit 1 when something must be fixed (black frames, loudness off by more than 1.5 LU, true peak above -1 dBTP).
set -uo pipefail
cd "$(dirname "$0")/.."
P="${1:?usage: final_check.sh <project> [file.mp4] [--fix]}"
shift
FIX=0
FILE=""
for a in "$@"; do
  case "$a" in
    --fix) FIX=1 ;;
    *) FILE="$a" ;;
  esac
done
DIR="projects/$P"
[ -d "$P" ] && DIR="$P"
NAME="$(basename "$DIR")"
FILE="${FILE:-$DIR/out/$NAME-final.mp4}"
[ -f "$FILE" ] || { echo "no file: $FILE (render it first: bash scripts/render.sh $NAME final)"; exit 1; }

TARGET_I=-14
TARGET_TP=-1
fail=0
warn() { echo "  warn : $*"; }
bad() { echo "  FAIL : $*"; fail=1; }

measure() {
  ffmpeg -hide_banner -nostats -i "$1" -vn -af "loudnorm=I=$TARGET_I:TP=$TARGET_TP:LRA=11:print_format=json" -f null - 2>&1 |
    python3 -c 'import json,sys; t=sys.stdin.read(); j=json.loads(t[t.rindex("{"):t.rindex("}")+1]); print(j["input_i"], j["input_tp"], j["input_lra"], j["input_thresh"], j["target_offset"])'
}

echo "final check: $FILE"
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$FILE")
has_audio=$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$FILE" | head -1)

# 1. length: the plan's duration + post-roll
if [ -f "$DIR/plan.json" ]; then
  want=$(python3 -c 'import json,sys; p=json.load(open(sys.argv[1])); pr=p.get("postRoll"); print(p["duration"] + ((pr or {}).get("duration", 2) if pr is not None else 0))' "$DIR/plan.json")
  python3 -c 'import sys; d,w=map(float,sys.argv[1:]); sys.exit(0 if abs(d-w) < 0.15 else 1)' "$dur" "$want" ||
    warn "length ${dur}s, the plan says ${want}s (duration + post-roll)"
fi

# 2. loudness and true peak
if [ -z "$has_audio" ]; then
  bad "no audio track"
else
  read -r I TP LRA TH OFF < <(measure "$FILE")
  echo "  loudness ${I} LUFS (target $TARGET_I) · true peak ${TP} dBTP (max $TARGET_TP) · range ${LRA} LU"
  if [ "$FIX" = 1 ]; then
    tmp="${FILE%.mp4}.loud.tmp.mp4"
    ffmpeg -hide_banner -loglevel error -y -i "$FILE" -map 0:v -map 0:a -c:v copy \
      -af "loudnorm=I=$TARGET_I:TP=$TARGET_TP:LRA=11:measured_I=$I:measured_TP=$TP:measured_LRA=$LRA:measured_thresh=$TH:offset=$OFF:linear=true,aresample=48000" \
      -c:a aac -b:a 320k -movflags +faststart "$tmp" && mv "$tmp" "$FILE"
    read -r I TP LRA TH OFF < <(measure "$FILE")
    echo "  fixed  → ${I} LUFS · ${TP} dBTP"
  fi
  python3 -c 'import sys; i,tp,ti,tt=map(float,sys.argv[1:]); sys.exit(0 if abs(i-ti) <= 1.5 else 1)' "$I" "$TP" "$TARGET_I" "$TARGET_TP" ||
    bad "loudness ${I} LUFS is off target ($TARGET_I ±1.5): run again with --fix"
  python3 -c 'import sys; sys.exit(0 if float(sys.argv[1]) <= float(sys.argv[2]) + 0.1 else 1)' "$TP" "$TARGET_TP" ||
    bad "true peak ${TP} dBTP clips on phones: run again with --fix"
fi

# 3. black frames (blank transition frames, a cut past the end of a clip). the brand's ink tone is not counted as black.
black=$(ffmpeg -hide_banner -nostats -i "$FILE" -vf "blackdetect=d=0.03:pix_th=0.05:pic_th=0.99" -an -f null - 2>&1 | grep -o 'black_start:[0-9.]* black_end:[0-9.]*' || true)
if [ -n "$black" ]; then
  bad "black frames:"; echo "$black" | sed 's/^/         /'
fi

# 4. frozen picture ≥ 1.5 s (a b-roll clip that ran out, a stalled render). A deliberate still image can trigger it: check.
frz=$(ffmpeg -hide_banner -nostats -i "$FILE" -vf "freezedetect=n=-55dB:d=1.5" -an -f null - 2>&1 | grep -oE 'freeze_start: [0-9.]+|freeze_end: [0-9.]+' | paste -sd' ' - || true)
[ -n "$frz" ] && warn "frozen picture (fine if it's a still on purpose): $frz"

# 5. decode errors: a file that plays in one player and stalls in another starts here
derr=$(ffmpeg -v error -nostdin -i "$FILE" -f null - 2>&1 | grep -v '^\s*$' | head -3 || true)
[ -n "$derr" ] && bad "decode errors: $derr"

# 6. flash frames: two hard picture jumps <= 0.1 s apart = a stray frame or two at a seam
#    (a single jump is just a cut). The 'flash' transition is white on purpose: check those by eye.
flash=$(ffmpeg -hide_banner -nostats -i "$FILE" -vf "select='gt(scene,0.45)',showinfo" -an -f null - 2>&1 |
  grep -oE 'pts_time:[0-9.]+' | cut -d: -f2 |
  python3 -c 'import sys; t=[float(x) for x in sys.stdin.read().split()]; print(" ".join(f"{a:.2f}s" for a,b in zip(t,t[1:]) if b-a<=0.11))')
[ -n "$flash" ] && warn "possible flash frames (1-3 stray frames) at: $flash — look at those frames 1:1"

# 7. dead air in the finished mix: pauses that stay quiet > 0.7 s on a 50 ms RMS envelope (breathy pauses
#    count, not only digital silence). Skips the first/last second and the post-roll.
if [ -n "$has_audio" ]; then
  edit_end=$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1])).get("duration", 1e9))' "$DIR/plan.json" 2>/dev/null || echo 1e9)
  lulls=$(PYTHONPATH="$(pwd)/scripts" python3 -I -c '
import sys; sys.path.insert(0, sys.argv[3])
from pathlib import Path
from seam_check import envelope
f, end = Path(sys.argv[1]), float(sys.argv[2])
env = envelope(f, 0, 3600)
if env:
    lv = sorted(d for _, d in env)[int(len(env) * 0.75)] - 18
    runs, s = [], None
    for t, d in env + [(env[-1][0] + 0.05, 0.0)]:
        if d < lv and s is None: s = t
        elif d >= lv and s is not None:
            if t - s > 0.7 and s > 1.0 and t < min(end, env[-1][0]) - 1.0: runs.append(f"{s:.1f}-{t:.1f}s")
            s = None
    print(" ".join(runs))
' "$FILE" "$edit_end" "$(pwd)/scripts")
  [ -n "$lulls" ] && warn "dead air (quiet > 0.7 s): $lulls — fine under a scene that carries it, otherwise tighten"
fi

[ "$fail" = 0 ] && echo "OK" || echo "fix the FAIL lines, then run again"
exit "$fail"

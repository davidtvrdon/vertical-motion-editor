# Sound: levels, placement, verification

The voice is the programme. Sound effects punctuate it, music is felt rather than heard, and every claim
about the mix is measured on the rendered file. the brand's own preferences (style-guide.md, the theme's sound settings) come
first. The defaults: a whoosh only on moving transitions, no pop on every graphic, music optional and quiet.

Credit: the measuring habits and level relationships below are adapted (restated, not copied) from the
sound-design and QA practice in github.com/mrpaidsocial/mrpaidsocial-video-editor-agent.

## Order of operations

1. **The voice level is the reference.** Podcast sources arrive at different levels; judge every other
   level against the voice of *this* video, not against numbers from another project.
2. **One master knob for effects.** `audio.sfxVolume` scales every automatic hit; per-hit `volume` in
   `audio.sfx` is taste on top of it. "Everything a touch quieter" is then one change, not twenty.
3. **Normalise the master last** (`final_check.sh --fix`: −14 LUFS, true peak ≤ −1 dBTP). Adding effects
   raises the sum: individual hits can all look fine while the total clips, and AAC encoding overshoots
   the PCM peak by up to ~1.5 dB. So the peak check runs on the final MP4, after every audio change.

## Placement

- **On the word, not the sentence.** A hit that belongs to "billion" starts on *billion* (a whoosh
  ~4 frames early so its peak lands on the cut).
- **Never on top of a key word.** A whoosh or thud that peaks on the spoken number masks it; slide it into
  the gap before the word.
- **Sound follows the motion's meaning.** A number falling or a battery draining gets a falling or
  powering-down sound, never a rising one; a reveal can rise.
- **One biggest moment per video.** If the opener, the reveal and the CTA all get the big hit, none of them
  land. Pick one (usually the payoff) for the riser or thud.
- **Whooshes on real section changes**, not on every cutaway (the auto whoosh only fires on `whip`,
  `slide`, `zoom`, `box`; use `cut` for the rest).
- **A short near-silence before the payoff** (music ducked, no hit) makes the line land; the first sound
  after it should matter.

## Music bed (when a video has one)

- The bed sits **roughly 18–20 dB under the voice peaks**. In a gap between words it should lift the room
  a few dB compared with no music: present, not competing. In practice `audio.music.volume` 0.05–0.08
  for a normalised track; measure rather than trust the number.
- Generated or library tracks often start with a 2–4 s warm-up. If the bed must be there from frame one,
  start it at its first full-energy second (`audio.music.start`).
- Prompting a generated bed: describe genre, tempo (bpm), drums, bass, how little melody, the energy arc,
  and always "quiet and dry, to sit under a spoken voice, no vocals, seamless loop". Never name an artist
  or a film: describe the sound instead.

## Verify in dB, not by ear alone

```bash
F=projects/<name>/out/<name>-final.mp4
ffmpeg -ss 12.35 -t 0.9 -i "$F" -af volumedetect -f null - 2>&1 | grep -E "mean|max"   # window of a hit (start ~0.05 s early)
ffmpeg -ss 8.00 -t 0.8 -i "$F" -af volumedetect -f null - 2>&1 | grep -E "mean|max"    # a quiet word gap, no hit
bash scripts/final_check.sh <name>                                                      # integrated loudness, true peak
```

- A hit window whose peak **matches the voice peaks** is audible but subtle; **3–5 dB over** is punchy;
  a hit window that measures **the same as the quiet window** means the hit is missing or buried.
- A low sound (thud, riser tail) can be inaudible on phone speakers: check its energy below 120 Hz
  (`-af lowpass=f=120,volumedetect`) is within ~6 dB of its full-band peak, or it's a mid-range "boom".
- When a note says "the music is inaudible at the start", measure the opening window before and after the
  change; a first +6 dB step often barely registers once the voice is on top.

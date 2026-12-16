#!/usr/bin/env python3
"""Render the original Fieldstation loop to a mono PCM WAV (stdlib only)."""
from array import array
from pathlib import Path
import math
import sys
import wave

RATE = 44100
BEAT = 60 / 96
EIGHTH = BEAT / 2
MELODY = [72, None, 76, 79, None, 76, 74, None,
          72, 69, None, 72, 76, None, 74, None,
          69, None, 72, 77, None, 76, 72, None,
          71, 74, None, 79, 76, 74, 71, None]
BASS = [[48, 55, 48, 55], [45, 52, 45, 52],
        [41, 48, 41, 48], [43, 50, 43, 50]]
DURATION = len(MELODY) * EIGHTH
N = round(DURATION * RATE)
TAU = 2 * math.pi
samples = array("d", [0.0]) * N


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def add_pluck(note, start, duration, volume, triangle):
    frequency = hz(note)
    offset = round(start * RATE)
    count = round(duration * RATE)
    for i in range(count):
        t = i / RATE
        attack = min(1, t / 0.018)
        release = min(1, max(0, (duration - t) / 0.025))
        envelope = attack * release * math.exp(-3.8 * t / duration)
        phase = TAU * frequency * t
        tone = math.sin(phase)
        if triangle:
            tone = (tone - math.sin(3 * phase) / 9 + math.sin(5 * phase) / 25) * 0.86
        samples[(offset + i) % N] += volume * envelope * tone


def add_hum(bar, note):
    # Gentle vowel-like harmonics and slow vibrato. Overlapping envelopes
    # keep the four chord changes, including the loop boundary, smooth.
    bar_duration = BEAT * 4
    overlap = 0.35
    duration = bar_duration + overlap * 2
    offset = round((bar * bar_duration - overlap) * RATE)
    frequency = hz(note)
    for i in range(round(duration * RATE)):
        t = i / RATE
        edge = min(1, t / (2 * overlap), (duration - t) / (2 * overlap))
        envelope = math.sin(max(0, edge) * math.pi / 2) ** 2
        phase = TAU * frequency * t + 0.45 * math.sin(TAU * 0.7 * t)
        tone = (math.sin(phase) + 0.30 * math.sin(2 * phase)
                + 0.11 * math.sin(3 * phase))
        shimmer = 0.85 + 0.15 * math.sin(TAU * 0.45 * t)
        samples[(offset + i) % N] += 0.009 * envelope * shimmer * tone


for step, note in enumerate(MELODY):
    if note is not None:
        add_pluck(note, step * EIGHTH, EIGHTH * 0.88, 0.065, True)
    if step % 2 == 0:
        add_pluck(BASS[step // 8][(step % 8) // 2], step * EIGHTH,
                  EIGHTH * 1.65, 0.038, False)
for bar, note in enumerate([48, 45, 41, 43]):
    add_hum(bar, note)

peak = max(abs(value) for value in samples)
rms = math.sqrt(sum(value * value for value in samples) / N)
assert peak < 0.9, "Clipping risk"
pcm = array("h", (round(max(-1, min(1, value)) * 32767) for value in samples))
if sys.byteorder != "little":
    pcm.byteswap()
path = Path(__file__).resolve().parents[1] / "public" / "audio" / "fieldstation-loop.wav"
path.parent.mkdir(parents=True, exist_ok=True)
with wave.open(str(path), "wb") as output:
    output.setnchannels(1)
    output.setsampwidth(2)
    output.setframerate(RATE)
    output.writeframes(pcm.tobytes())
print(f"{path}: {DURATION:.2f}s, {RATE} Hz mono PCM16, peak {peak:.3f}, RMS {rms:.3f}")

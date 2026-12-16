import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useStationMusic } from "../src/components/useStationMusic.js";

test("station WAV is a 10-second mono 44.1 kHz PCM loop", () => {
  const wav = readFileSync(new URL("../public/audio/fieldstation-loop.wav", import.meta.url));
  assert.equal(wav.toString("ascii", 0, 4), "RIFF");
  assert.equal(wav.toString("ascii", 8, 12), "WAVE");
  assert.equal(wav.readUInt16LE(20), 1);
  assert.equal(wav.readUInt16LE(22), 1);
  assert.equal(wav.readUInt32LE(24), 44100);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal(wav.readUInt32LE(40), 44100 * 2 * 10);
});

test("station music waits for a gesture and pauses when muted", async () => {
  const tracks = [];
  class FakeAudio {
    constructor(src) { this.src = src; this.paused = true; tracks.push(this); }
    async play() { this.paused = false; }
    pause() { this.paused = true; }
  }
  const oldAudio = globalThis.Audio;
  const oldDocument = globalThis.document;
  globalThis.Audio = FakeAudio;
  globalThis.document = { hidden: false };
  let toggle;
  function Harness() {
    const music = useStationMusic();
    toggle = music.toggleMusic;
    return React.createElement("span", null, String(music.playing));
  }
  try {
    assert.equal(renderToStaticMarkup(React.createElement(Harness)), "<span>false</span>");
    assert.equal(tracks.length, 0);
    await toggle();
    assert.equal(tracks.length, 1);
    assert.equal(tracks[0].loop, true);
    assert.equal(tracks[0].paused, false);
    await toggle();
    assert.equal(tracks[0].paused, true);
  } finally {
    globalThis.Audio = oldAudio;
    globalThis.document = oldDocument;
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const hotspots = { arrow: [2, 2], pointer: [12, 2], text: [16, 16], move: [14, 14], resize: [16, 16] };

test("pixel cursors are transparent 32px PNGs with valid CSS hotspots", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  for (const [name, [x, y]] of Object.entries(hotspots)) {
    const png = readFileSync(new URL(`../src/assets/cursor-${name}.png`, import.meta.url));
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(png.readUInt32BE(16), 32);
    assert.equal(png.readUInt32BE(20), 32);
    assert.equal(png[25], 6);
    assert.ok(css.includes(`cursor-${name}.png") ${x} ${y},`));
  }
});

test("cursor hotspots land on the drawn silhouette", async () => {
  const { inflateSync } = await import("node:zlib");
  for (const [name, [x, y]] of Object.entries(hotspots)) {
    const png = readFileSync(new URL(`../src/assets/cursor-${name}.png`, import.meta.url));
    const chunks = [];
    for (let offset = 8; offset < png.length;) {
      const size = png.readUInt32BE(offset);
      if (png.toString("ascii", offset + 4, offset + 8) === "IDAT") {
        chunks.push(png.subarray(offset + 8, offset + 8 + size));
      }
      offset += size + 12;
    }
    const pixels = inflateSync(Buffer.concat(chunks));
    const stride = 1 + 32 * 4;
    assert.equal(pixels[y * stride], 0);
    assert.equal(pixels[y * stride + 1 + x * 4 + 3], 255, name);
    assert.equal(pixels[4], 0, `${name} has a transparent corner`);
  }
});

test("resize has matching diagonal arrowheads and the hand has a raised index", async () => {
  const { inflateSync } = await import("node:zlib");
  function alpha(name) {
    const png = readFileSync(new URL(`../src/assets/cursor-${name}.png`, import.meta.url));
    const chunks = [];
    for (let offset = 8; offset < png.length;) {
      const size = png.readUInt32BE(offset);
      if (png.toString("ascii", offset + 4, offset + 8) === "IDAT") {
        chunks.push(png.subarray(offset + 8, offset + 8 + size));
      }
      offset += size + 12;
    }
    const pixels = inflateSync(Buffer.concat(chunks));
    return (x, y) => pixels[y * 129 + 1 + x * 4 + 3];
  }
  const resize = alpha("resize");
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) assert.equal(resize(x, y), resize(31 - x, 31 - y));
  }
  const hand = alpha("pointer");
  assert.equal(hand(12, 2), 255);
  assert.equal(hand(20, 2), 0);
  assert.equal(hand(20, 16), 255);
});

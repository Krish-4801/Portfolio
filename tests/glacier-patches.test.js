import test from "node:test";
import assert from "node:assert/strict";
import { applyGlacierPatches, GLACIER_COLORS } from "../src/components/glacierPatches.js";

test("isolated color merges into its surrounding patch", () => {
  const pixels = new Uint8ClampedArray(5 * 5 * 4);
  for (let i = 0; i < 25; i++) pixels.set([...GLACIER_COLORS[3], 255], i * 4);
  pixels.set([...GLACIER_COLORS[6], 255], 12 * 4);
  applyGlacierPatches(pixels, 5, 5);
  assert.deepEqual([...pixels.slice(48, 52)], [...GLACIER_COLORS[3], 255]);
});

test("transparent pixels and faint guides remain separate from the shape palette", () => {
  const pixels = new Uint8ClampedArray([0, 0, 0, 0, 190, 178, 200, 56, 32, 120, 205, 200]);
  applyGlacierPatches(pixels, 3, 1);
  assert.equal(pixels[3], 0);
  assert.equal(pixels[7], 64);
  assert.equal(pixels[11], 255);
  assert.ok(GLACIER_COLORS.some(color => color.every((value, i) => value === pixels[8 + i])));
});

test("rejects mismatched image dimensions", () => {
  assert.throws(() => applyGlacierPatches(new Uint8ClampedArray(4), 2, 2), RangeError);
});

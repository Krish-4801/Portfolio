import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

// Exercise the production painter without requiring a browser or a canvas package.
// The JSX component follows the pure geometry code in the source file.
const source = readFileSync(new URL("../src/components/FieldWallpaper.jsx", import.meta.url), "utf8");
const start = source.indexOf("const STEPS =");
const end = source.indexOf("export default function FieldWallpaper");
assert.ok(start >= 0 && end > start, "Could not locate the painter source");
const makePainter = runInNewContext(`${source.slice(start, end)}\nmakePainter;`);

function recordingContext() {
  let checksum = 0;
  let fills = 0;
  let strokes = 0;
  let coordinates = 0;
  function record(...values) {
    for (const value of values) {
      assert.ok(Number.isFinite(value), `Non-finite coordinate: ${value}`);
      checksum = (checksum * 1.00001 + value) % 1000000007;
      coordinates++;
    }
  }
  return {
    clearRect: record,
    arc: record,
    moveTo: record,
    lineTo: record,
    setLineDash(dash) { record(...dash); },
    beginPath() {},
    closePath() {},
    fill() {
      assert.match(this.fillStyle, /^rgb\(\d+, \d+, \d+\)$/);
      fills++;
    },
    stroke() { strokes++; },
    result() { return { checksum, fills, strokes, coordinates }; }
  };
}

function render(study, angle = 0, pointer = { x: 0, y: 0 }, width = 320, height = 240) {
  const context = recordingContext();
  makePainter()(context, width, height, angle, pointer, study);
  return context.result();
}

test("all three studies paint distinct finite meshes", () => {
  const results = [0, 1, 2].map(study => render(study));
  for (const result of results) {
    assert.equal(result.fills, 180 * 20);
    assert.ok(result.strokes > result.fills);
    assert.ok(result.coordinates > 180 * 20 * 8);
  }
  assert.equal(new Set(results.map(result => result.checksum)).size, 3);
});

test("camera motion and pointer input change the projection", () => {
  const original = render(0).checksum;
  assert.notEqual(render(0, 5).checksum, original);
  assert.notEqual(render(0, 0, { x: 1, y: -1 }).checksum, original);
});

test("small and wide canvases remain finite and unknown studies fall back", () => {
  assert.equal(render(99).checksum, render(0).checksum);
  assert.equal(render(1, 0, { x: 0, y: 0 }, 80, 150).fills, 3600);
  assert.equal(render(2, 0, { x: 0, y: 0 }, 600, 180).fills, 3600);
});

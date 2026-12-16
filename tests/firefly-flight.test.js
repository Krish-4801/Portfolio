import test from "node:test";
import assert from "node:assert/strict";
import { offscreenPoint, flightPoint, followPoint, hitsFirefly, perchPoint, HOLD_MS, RESCUE_FOLLOW_MS, RESCUE_MS } from "../src/components/fireflyFlight.js";

test("flight origins are beyond each viewport edge", () => {
  for (const [side, axis, bound] of [[0, "x", 0], [1, "x", 800], [2, "y", 0], [3, "y", 600]]) {
    const point = offscreenPoint(800, 600, () => (side + 0.1) / 4);
    assert.ok(side % 2 === 0 ? point[axis] < bound : point[axis] > bound);
  }
});

test("curved flight reaches its endpoints and clamps progress", () => {
  const start = { x: -48, y: 20 }, end = { x: 300, y: 200 };
  assert.deepEqual(flightPoint(start, end, -1, 30), start);
  const point = flightPoint(start, end, 2, 30);
  assert.ok(Math.abs(point.x - end.x) < 1e-9 && Math.abs(point.y - end.y) < 1e-9);
});

test("perches remain visible and only nearby clicks hit the fly", () => {
  const perch = perchPoint({ x: 300, y: 200 }, 800, 600);
  assert.deepEqual(perch, { x: 303, y: 188 });
  assert.ok(hitsFirefly({ x: 300, y: 200 }, perch));
  assert.ok(!hitsFirefly({ x: 400, y: 200 }, perch));
  assert.deepEqual(perchPoint({ x: 0, y: 0 }, 800, 600), { x: 8, y: 8 });
});

test("held flies lag behind the pointer consistently across frame rates", () => {
  const start = { x: 20, y: 30 }, target = { x: 120, y: 230 };
  const half = followPoint(start, target, 16, 95);
  assert.ok(half.x > start.x && half.x < target.x);
  assert.ok(half.y > start.y && half.y < target.y);
  const twoFrames = followPoint(half, target, 16, 95);
  const oneFrame = followPoint(start, target, 32, 95);
  assert.ok(Math.abs(twoFrames.x - oneFrame.x) < 1e-9);
  assert.ok(Math.abs(twoFrames.y - oneFrame.y) < 1e-9);
  assert.deepEqual(followPoint(start, target, -1, 95), start);
});

test("rescue starts after five seconds and includes a follow period", () => {
  assert.equal(HOLD_MS, 5000);
  assert.ok(RESCUE_FOLLOW_MS > 0 && RESCUE_FOLLOW_MS < RESCUE_MS);
});

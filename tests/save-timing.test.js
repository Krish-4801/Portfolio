import test from "node:test";
import assert from "node:assert/strict";
import { canStartSaveEffect, SAVE_EFFECT_MS, SAVE_EFFECT_COOLDOWN_MS } from "../src/components/useStationSaveEffect.js";

test("repeated saves cannot restart the full-screen pulses mid-animation", () => {
  assert.equal(canStartSaveEffect(-Infinity, 0), true);
  assert.equal(canStartSaveEffect(100, 101), false);
  assert.equal(canStartSaveEffect(100, 100 + SAVE_EFFECT_COOLDOWN_MS - 1), false);
  assert.equal(canStartSaveEffect(100, 100 + SAVE_EFFECT_COOLDOWN_MS), true);
  assert.ok(SAVE_EFFECT_MS < SAVE_EFFECT_COOLDOWN_MS);
});

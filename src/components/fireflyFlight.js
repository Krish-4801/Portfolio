// Flight paths are expressed in viewport coordinates.
export const FIREFLY_IDLE_MS = 8000;
export const LANDING_MS = 1800;
export const FLEE_MS = 650;
export const HOLD_MS = 5000;
export const RESCUE_MS = 3400;
export const RESCUE_FOLLOW_MS = 2200;

// Frame-rate independent easing keeps a held insect slightly behind the pointer.
export function followPoint(point, target, elapsed, response = 85) {
  const fraction = 1 - Math.exp(-Math.max(0, elapsed) / response);
  return {
    x: point.x + (target.x - point.x) * fraction,
    y: point.y + (target.y - point.y) * fraction
  };
}
export const HIT_RADIUS = 16;

export function offscreenPoint(width, height, random = Math.random) {
  const margin = 48;
  const side = Math.floor(random() * 4);
  if (side === 0) return { x: -margin, y: random() * height };
  if (side === 1) return { x: width + margin, y: random() * height };
  if (side === 2) return { x: random() * width, y: -margin };
  return { x: random() * width, y: height + margin };
}

export function flightPoint(from, to, progress, bend = 0) {
  const t = Math.max(0, Math.min(1, progress));
  const eased = t * t * (3 - 2 * t);
  const arc = Math.sin(Math.PI * eased);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  return {
    x: from.x + dx * eased - dy / length * bend * arc,
    y: from.y + dy * eased + dx / length * bend * arc
  };
}

export function hitsFirefly(point, fly) {
  return Boolean(fly && Math.hypot(point.x - fly.x, point.y - fly.y) <= HIT_RADIUS);
}

// Perch just above the arrow tip while keeping the insect visible at screen edges.
export function perchPoint(pointer, width, height) {
  return {
    x: Math.max(8, Math.min(width - 8, pointer.x + 3)),
    y: Math.max(8, Math.min(height - 8, pointer.y < 20 ? pointer.y + 8 : pointer.y - 12))
  };
}

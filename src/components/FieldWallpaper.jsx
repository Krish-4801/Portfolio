import React, { useEffect, useRef } from "react";
import { applyGlacierPatches } from "./glacierPatches.js";

const STEPS = 180;
const SIDES = 20;
const TAU = Math.PI * 2;

function center(t) {
  const radius = 1.55 + 0.63 * Math.cos(3 * t);
  return [radius * Math.cos(2 * t), radius * Math.sin(2 * t), 0.63 * Math.sin(3 * t)];
}

function normalize([x, y, z]) {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
}

function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

// Build a tube around a torus knot, with a stable frame along its centerline.
function makeSurface() {
  return Array.from({ length: STEPS }, (_, i) => {
    const t = i / STEPS * TAU;
    const p = center(t);
    const next = center(t + 0.001);
    const tangent = normalize(next.map((v, axis) => v - p[axis]));
    const normal = normalize(cross(tangent, [0, 0, 1]));
    const binormal = normalize(cross(tangent, normal));
    return Array.from({ length: SIDES }, (_, j) => {
      const angle = j / SIDES * TAU;
      const radius = 0.27 + 0.035 * Math.cos(6 * t);
      return p.map((v, axis) => v + radius * (normal[axis] * Math.cos(angle) + binormal[axis] * Math.sin(angle)));
    });
  });
}

const surfaces = [
  makeSurface(),
  Array.from({ length: STEPS }, (_, i) => {
    const t = i / STEPS * TAU;
    return Array.from({ length: SIDES }, (_, j) => {
      const v = j / SIDES * TAU;
      const r = 1.65 + 0.34 * Math.cos(5 * t + v) + 0.38 * Math.cos(v);
      return [r * Math.cos(t), r * Math.sin(t), 0.58 * Math.sin(v) + 0.38 * Math.sin(5 * t)];
    });
  }),
  Array.from({ length: STEPS }, (_, i) => {
    const t = i / STEPS * TAU;
    return Array.from({ length: SIDES }, (_, j) => {
      const v = j / SIDES * TAU;
      const r = 1.08 + 0.91 * Math.cos(v) + 0.12 * Math.cos(6 * t) * Math.sin(v);
      return [r * Math.cos(t), r * Math.sin(t), 1.45 * Math.sin(v)];
    });
  })
];

const POINT_COUNT = STEPS * SIDES;
const LEVELS = 32;

// The topology and palette stay constant as the camera moves.
const meshes = surfaces.map(surface => {
  const coordinates = new Float32Array(surface.flat(2));
  const corners = new Uint16Array(POINT_COUNT * 4);
  for (let i = 0; i < STEPS; i++) {
    for (let j = 0; j < SIDES; j++) {
      const face = i * SIDES + j;
      const next = ((i + 1) % STEPS) * SIDES;
      corners.set([face, next + j, next + (j + 1) % SIDES, i * SIDES + (j + 1) % SIDES], face * 4);
    }
  }
  return { coordinates, corners };
});

// Glacier shades run from deep navy through sapphire to icy cyan.
const glacierStops = [
  [0, [12, 27, 61]],
  [0.24, [22, 55, 125]],
  [0.5, [19, 105, 197]],
  [0.76, [35, 186, 240]],
  [1, [194, 247, 255]]
];

const palette = Array.from({ length: LEVELS }, (_, level) => {
  const value = level / (LEVELS - 1);
  const upper = glacierStops.findIndex(([position]) => position >= value);
  const [end, high] = glacierStops[Math.max(1, upper)];
  const [start, low] = glacierStops[Math.max(0, upper - 1)];
  const mix = (value - start) / (end - start);
  const [red, green, blue] = low.map((channel, i) => Math.round(channel + (high[i] - channel) * mix));
  return [
    `rgb(${red}, ${green}, ${blue})`,
    `rgba(${Math.min(255, red + 12)}, ${Math.min(255, green + 18)}, ${Math.min(255, blue + 20)}, .65)`
  ];
});

function makePainter() {
  const x = new Float64Array(POINT_COUNT);
  const y = new Float64Array(POINT_COUNT);
  const z = new Float64Array(POINT_COUNT);
  const screenX = new Float64Array(POINT_COUNT);
  const screenY = new Float64Array(POINT_COUNT);
  const depth = new Float64Array(POINT_COUNT);
  const light = new Uint8Array(POINT_COUNT);
  const order = Array.from({ length: POINT_COUNT }, (_, i) => i);

  return function paint(context, width, height, angle, pointer, study) {
    context.clearRect(0, 0, width, height);
    const scale = Math.min(width * 0.205, height * 0.235);
    const cx = width * 0.57;
    const cy = height * 0.47;
    const radius = scale * 2.65;

    // Fine drafting guides behind the sculpture.
    context.lineWidth = 1;
    context.strokeStyle = "rgba(190, 178, 200, .22)";
    for (const factor of [0.73, 0.89, 1, 1.08]) {
      context.beginPath();
      context.arc(cx, cy, radius * factor, 0, TAU);
      context.stroke();
    }
    context.setLineDash([3, 7]);
    context.beginPath();
    context.moveTo(cx - radius * 1.12, cy);
    context.lineTo(cx + radius * 1.12, cy);
    context.moveTo(cx, cy - radius * 1.12);
    context.lineTo(cx, cy + radius * 1.12);
    context.stroke();
    context.setLineDash([]);
    context.beginPath();
    for (let i = 0; i < 120; i++) {
      const a = i / 120 * TAU;
      const r = radius * 1.08;
      const length = i % 5 === 0 ? 7 : 3;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      context.moveTo(cx + dx * r, cy + dy * r);
      context.lineTo(cx + dx * (r + length), cy + dy * (r + length));
    }
    context.stroke();

    const ax = 0.54 + Math.sin(angle * 0.36) * 0.08 + pointer.y * 0.13;
    const ay = -0.38 + Math.sin(angle * 0.28) * 0.12 + pointer.x * 0.16;
    const az = -0.33 + Math.sin(angle * 0.22) * 0.06;
    const sx = Math.sin(ax), cxr = Math.cos(ax);
    const sy = Math.sin(ay), cyr = Math.cos(ay);
    const sz = Math.sin(az), czr = Math.cos(az);
    const { coordinates, corners } = meshes[study] || meshes[0];

    // Rotate all points with one camera matrix per frame.
    for (let i = 0; i < POINT_COUNT; i++) {
      const px = coordinates[i * 3];
      const py = coordinates[i * 3 + 1];
      const pz = coordinates[i * 3 + 2];
      const y1 = py * cxr - pz * sx;
      const z1 = py * sx + pz * cxr;
      const x2 = px * cyr + z1 * sy;
      const z2 = -px * sy + z1 * cyr;
      x[i] = x2 * czr - y1 * sz;
      y[i] = x2 * sz + y1 * czr;
      z[i] = z2;
      const perspective = 7.5 / (7.5 - z2);
      screenX[i] = cx + x[i] * scale * perspective;
      screenY[i] = cy + y[i] * scale * perspective;
    }

    for (let i = 0; i < POINT_COUNT; i++) {
      const a = corners[i * 4];
      const b = corners[i * 4 + 1];
      const c = corners[i * 4 + 2];
      const d = corners[i * 4 + 3];
      const ux = x[d] - x[a], uy = y[d] - y[a], uz = z[d] - z[a];
      const vx = x[b] - x[a], vy = y[b] - y[a], vz = z[b] - z[a];
      // The ring parameterizations run opposite to the knot frame.
      const direction = study === 1 || study === 2 ? -1 : 1;
      const nx = (uy * vz - uz * vy) * direction;
      const ny = (uz * vx - ux * vz) * direction;
      const nz = (ux * vy - uy * vx) * direction;
      const length = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      // A cool key from the upper right catches the front-facing surfaces.
      const diffuse = Math.max(0, (0.52 * nx - 0.54 * ny + 0.66 * nz) / length);
      const rim = Math.pow(1 - Math.min(1, Math.abs(nz / length)), 4);
      const highlight = Math.pow(Math.max(0, (0.29 * nx - 0.30 * ny + 0.91 * nz) / length), 18);
      const brightness = Math.min(1, Math.pow(diffuse, 1.1) * 0.88 + rim * 0.25 + highlight * 0.22);
      light[i] = Math.min(LEVELS - 1, Math.round(brightness * (LEVELS - 1)));
      depth[i] = (z[a] + z[b] + z[c] + z[d]) * 0.25;
    }

    // Draw far faces first so overlapping tubes occlude correctly.
    order.sort((a, b) => depth[a] - depth[b]);
    context.lineWidth = 0.55;
    for (const face of order) {
      const offset = face * 4;
      const a = corners[offset], b = corners[offset + 1];
      const c = corners[offset + 2], d = corners[offset + 3];
      const colors = palette[light[face]];
      context.beginPath();
      context.moveTo(screenX[a], screenY[a]);
      context.lineTo(screenX[b], screenY[b]);
      context.lineTo(screenX[c], screenY[c]);
      context.lineTo(screenX[d], screenY[d]);
      context.closePath();
      context.fillStyle = colors[0];
      context.fill();
      context.strokeStyle = colors[1];
      context.stroke();
    }
  };
}

export default function FieldWallpaper({ moving, study }) {
  const canvasRef = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;
    const pixels = document.createElement("canvas");
    const pixelContext = pixels.getContext("2d", { willReadFrequently: true });
    if (!pixelContext) return;
    const paint = makePainter();
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastPaint = 0;
    let start = 0;
    const smooth = { x: 0, y: 0 };

    function render(angle) {
      paint(pixelContext, pixels.width, pixels.height, angle, smooth, study);
      // Group neighboring pixels into solid palette patches before upscaling.
      const image = pixelContext.getImageData(0, 0, pixels.width, pixels.height);
      applyGlacierPatches(image.data, pixels.width, pixels.height);
      pixelContext.putImageData(image, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingEnabled = false;
      context.drawImage(pixels, 0, 0, canvas.width, canvas.height);
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      // Larger logical pixels keep silhouettes deliberately blocky while
      // reducing raster work on small screens.
      const pixelSize = window.innerWidth <= 700 ? 7 : 9;
      pixels.width = Math.max(1, Math.round(width / pixelSize));
      pixels.height = Math.max(1, Math.round(height / pixelSize));
      if (width && height) render(0);
    }

    function tick(time) {
      if (!start) start = time;
      if (time - lastPaint > 65 && width && height) {
        smooth.x += (pointer.current.x - smooth.x) * 0.08;
        smooth.y += (pointer.current.y - smooth.y) * 0.08;
        render((time - start) / 1000);
        lastPaint = time;
      }
      if (moving) frame = requestAnimationFrame(tick);
    }

    function onPointer(event) {
      pointer.current = {
        x: (event.clientX / window.innerWidth - 0.5) * 2,
        y: (event.clientY / window.innerHeight - 0.5) * 2
      };
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    if (moving) {
      frame = requestAnimationFrame(tick);
      window.addEventListener("pointermove", onPointer, { passive: true });
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [moving, study]);

  return <canvas ref={canvasRef} className="field-canvas" style={{ imageRendering: "pixelated" }} aria-hidden="true" />;
}

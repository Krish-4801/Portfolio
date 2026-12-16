import React, { useId } from "react";

const colors = {
  aicad: "#a995f2",
  "battery-fhm-pinn": "#62c9c0",
  finsum: "#e9b76c",
  stockquest: "#85aaf2",
  "tb-x-ray-classifier": "#c4a2ec",
  narad: "#f39b72",
  "finance-dashboard": "#edbd70",
  searchy: "#80cde1",
  obliviate: "#c8a0ed",
  "am-i-audible": "#77d5bd",
  "ann-from-scratch": "#eb95b5"
};

// Rasterize line segments onto the same small grid as the diagram labels.
function linePixels(points) {
  const pixels = new Set();
  for (let i = 1; i < points.length; i++) {
    let [x, y] = points[i - 1];
    const [endX, endY] = points[i];
    const dx = Math.abs(endX - x), dy = -Math.abs(endY - y);
    const sx = x < endX ? 1 : -1, sy = y < endY ? 1 : -1;
    let error = dx + dy;
    while (true) {
      pixels.add(`${x},${y}`);
      if (x === endX && y === endY) break;
      const twice = 2 * error;
      if (twice >= dy) { error += dy; x += sx; }
      if (twice <= dx) { error += dx; y += sy; }
    }
  }
  return [...pixels].map(pixel => {
    const [x, y] = pixel.split(",");
    return `M${x} ${y}h1v1h-1z`;
  }).join("");
}

function ellipse(cx, cy, rx, ry) {
  return Array.from({ length: 33 }, (_, i) => {
    const angle = i / 32 * Math.PI * 2;
    return [Math.round(cx + rx * Math.cos(angle)), Math.round(cy + ry * Math.sin(angle))];
  });
}

function linesFor(slug) {
  if (slug === "narad") return [
    ellipse(40, 18, 6, 6), ellipse(40, 18, 12, 12),
    [[40, 6], [40, 3]], [[28, 18], [22, 18]], [[52, 18], [58, 18]],
    [[40, 12], [40, 18], [45, 21]], [[30, 8], [33, 11]],
    [[50, 8], [47, 11]], [[30, 28], [33, 25]], [[50, 28], [47, 25]]
  ];
  if (slug === "finance-dashboard") return [
    [[22, 8], [59, 8], [59, 29], [22, 29], [22, 8]],
    [[22, 12], [59, 12]], [[27, 24], [32, 20], [37, 22], [44, 15], [50, 18], [55, 14]],
    [[27, 26], [54, 26]], [[25, 10], [29, 10]]
  ];
  if (slug === "searchy") return [
    ellipse(37, 15, 9, 9), ellipse(37, 15, 6, 6),
    [[43, 22], [51, 30], [54, 27], [46, 19]], [[32, 14], [33, 12], [35, 11]]
  ];
  if (slug === "obliviate") return [
    [[24, 11], [37, 9], [40, 11], [43, 9], [56, 11], [56, 26], [43, 24], [40, 27], [37, 24], [24, 26], [24, 11]],
    [[40, 11], [40, 25]], [[28, 15], [36, 14]], [[28, 19], [36, 18]],
    [[44, 14], [52, 15]], [[44, 18], [52, 19]], [[33, 28], [47, 6]]
  ];
  if (slug === "am-i-audible") return [
    [[36, 22], [36, 11], [37, 9], [40, 8], [43, 9], [44, 11], [44, 22], [42, 24], [38, 24], [36, 22]],
    [[33, 17], [33, 21], [35, 25], [40, 27], [45, 25], [47, 21], [47, 17]],
    [[40, 27], [40, 30]], [[35, 30], [45, 30]],
    [[29, 13], [27, 17], [27, 22]], [[51, 13], [53, 17], [53, 22]]
  ];
  if (slug === "ann-from-scratch") {
    const left = [[25, 12], [25, 24]];
    const middle = [[40, 8], [40, 18], [40, 28]];
    const right = [[55, 13], [55, 23]];
    return [
      ...left.flatMap(([x, y]) => middle.map(([a, b]) => [[x + 2, y], [a - 2, b]])),
      ...middle.flatMap(([x, y]) => right.map(([a, b]) => [[x + 2, y], [a - 2, b]])),
      ...[...left, ...middle, ...right].map(([x, y]) => ellipse(x, y, 2, 2))
    ];
  }
  if (slug === "aicad") return [
    [[25, 15], [40, 8], [55, 15], [40, 23], [25, 15], [25, 22], [40, 29], [55, 22], [55, 15]],
    [[40, 23], [40, 29]], [[40, 8], [40, 15], [55, 22]], [[25, 22], [40, 15]],
    [[29, 17], [44, 10]], [[33, 19], [48, 12]], [[37, 21], [52, 14]],
    [[29, 24], [44, 17]], [[33, 26], [48, 19]], [[37, 28], [52, 21]]
  ];
  if (slug === "battery-fhm-pinn") return [0, 1, 2].flatMap(i => {
    const x = 26 + i * 11, y = 11 - i;
    return [
      ellipse(x + 3, y, 3, 2),
      [[x, y], [x, y + 13], [x + 2, y + 15], [x + 4, y + 15], [x + 6, y + 13], [x + 6, y]],
      [[x, y + 5], [x + 2, y + 7], [x + 4, y + 7], [x + 6, y + 5]],
      [[x, y + 10], [x + 2, y + 12], [x + 4, y + 12], [x + 6, y + 10]]
    ];
  });
  if (slug === "finsum" || slug === "stockquest") return [
    [[23, 9], [23, 28], [59, 28]],
    ...[0, 1, 2, 3, 4].map(i => {
      const x = 27 + i * 6, top = 23 - i * 3;
      return [[x, 27], [x, top], [x + 3, top], [x + 3, 27]];
    }),
    [[26, 20], [33, 15], [39, 17], [46, 10], [51, 12], [58, 6]],
    [[54, 6], [58, 6], [58, 10]]
  ];
  return [
    ellipse(40, 18, 11, 13),
    [[40, 7], [40, 29]],
    ...[11, 15, 19, 23].map(y => [[39, y], [34, y - 2], [31, y], [33, y + 2], [39, y + 3]]),
    ...[11, 15, 19, 23].map(y => [[41, y], [46, y - 2], [49, y], [47, y + 2], [41, y + 3]])
  ];
}

const glyphs = {
  F: ["111", "100", "110", "100", "100"], S: ["111", "100", "111", "001", "111"],
  I: ["111", "010", "010", "010", "111"], G: ["111", "100", "101", "101", "111"],
  "0": ["111", "101", "101", "101", "111"], "1": ["010", "110", "010", "010", "111"],
  "/": ["001", "001", "010", "100", "100"]
};

function labelPixels(text, x, y) {
  let path = "";
  for (const letter of text) {
    const glyph = glyphs[letter];
    if (glyph) glyph.forEach((row, dy) => [...row].forEach((bit, dx) => {
      if (bit === "1") path += `M${x + dx} ${y + dy}h1v1h-1z`;
    }));
    x += 4;
  }
  return path;
}

export default function StudyDiagram({ slug, label }) {
  const id = useId().replace(/:/g, "");
  const color = colors[slug] || "#a995f2";
  const paths = linesFor(slug);
  return (
    <svg className="app-diagram" viewBox="0 0 80 36.25" shapeRendering="crispEdges" role="img" aria-label={label || "Project schematic"}>
      <defs>
        <pattern id={`grid-${id}`} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M4 0H0V4" fill="none" stroke={color} strokeOpacity=".18" strokeWidth=".35"/>
        </pattern>
      </defs>
      <rect width="80" height="37" fill="#222330"/>
      <rect width="80" height="37" fill={`url(#grid-${id})`}/>
      <path d={paths.map(linePixels).join("")} fill={color}/>
      <path d={labelPixels("FS/01", 3, 3) + labelPixels("FIG01", 3, 29)} fill={color} opacity=".75"/>
      <path d="M74 31h5v1h-5zM76 29h1v5h-1z" fill={color}/>
    </svg>
  );
}

// A small set of opaque colors for the Glacier wallpaper.
export const GLACIER_COLORS = [
  [12, 27, 61],
  [20, 46, 101],
  [22, 70, 150],
  [19, 105, 197],
  [27, 151, 224],
  [35, 186, 240],
  [105, 222, 250],
  [194, 247, 255]
];

function nearestColor(red, green, blue) {
  let best = 0;
  let distance = Infinity;
  for (let i = 0; i < GLACIER_COLORS.length; i++) {
    const [r, g, b] = GLACIER_COLORS[i];
    const score = 0.25 * (red - r) ** 2 + 0.55 * (green - g) ** 2 + 0.20 * (blue - b) ** 2;
    if (score < distance) {
      distance = score;
      best = i;
    }
  }
  return best + 1;
}

// Quantize colors and merge isolated pixels into neighboring patches.
export function applyGlacierPatches(data, width, height) {
  if (data.length !== width * height * 4) throw new RangeError("Image dimensions do not match the pixel buffer");
  let indices = new Uint8Array(width * height);
  let next = new Uint8Array(width * height);
  const counts = new Uint8Array(GLACIER_COLORS.length + 1);

  for (let i = 0; i < indices.length; i++) {
    const p = i * 4;
    if (data[p + 3] >= 112) {
      indices[i] = nearestColor(data[p], data[p + 1], data[p + 2]);
    } else {
      // Keep faint drafting guides and transparent areas separate from the shape.
      data[p + 3] = data[p + 3] < 40 ? 0 : 64;
    }
  }

  for (let pass = 0; pass < 2; pass++) {
    next.set(indices);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        const current = indices[i];
        if (!current) continue;
        counts.fill(0);
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= height) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            if (xx < 0 || xx >= width) continue;
            const color = indices[yy * width + xx];
            if (color) counts[color]++;
          }
        }
        let winner = current;
        for (let color = 1; color < counts.length; color++) {
          if (counts[color] > counts[winner]) winner = color;
        }
        // Require a clear local majority to preserve edges and small highlights.
        if (counts[winner] >= 4 && counts[winner] >= counts[current] + 2) next[i] = winner;
      }
    }
    [indices, next] = [next, indices];
  }

  for (let i = 0; i < indices.length; i++) {
    if (!indices[i]) continue;
    const p = i * 4;
    const [r, g, b] = GLACIER_COLORS[indices[i] - 1];
    data[p] = r;
    data[p + 1] = g;
    data[p + 2] = b;
    data[p + 3] = 255;
  }
  return data;
}

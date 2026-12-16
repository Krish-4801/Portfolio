"""Build crisp 32px Fieldstation cursors from 16px silhouettes."""
from pathlib import Path
import struct
import zlib

OUT = Path(__file__).resolve().parents[1] / "src" / "assets"
OUT.mkdir(parents=True, exist_ok=True)

CLEAR = (0, 0, 0, 0)
INK = (43, 28, 48, 255)
PAPER = (255, 239, 197, 255)
LIGHT = (255, 250, 225, 255)
GOLD = (231, 160, 73, 255)


def spans(rows):
    """Return the pixels occupied by inclusive horizontal spans."""
    return {(x, y) for y, ranges in enumerate(rows) for left, right in ranges
            for x in range(left, right + 1)}


def simple(rows):
    return spans([[(left, right)] if left is not None else []
                  for left, right in rows])


def save(name, mask, accents=()):
    grid = [[CLEAR for _ in range(16)] for _ in range(16)]
    for x, y in mask:
        neighbors = [(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)]
        if any(point not in mask for point in neighbors):
            grid[y][x] = INK
        elif (x + 1, y) not in mask or (x, y + 2) not in mask:
            grid[y][x] = GOLD
        else:
            grid[y][x] = PAPER
    for x, y, color in accents:
        if (x, y) in mask and grid[y][x] != INK:
            grid[y][x] = color

    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xffffffff)

    rows = bytearray()
    for row in grid:
        pixels = b"".join(bytes(pixel) * 2 for pixel in row)
        rows.extend(b"\x00" + pixels)
        rows.extend(b"\x00" + pixels)
    header = struct.pack(">IIBBBBB", 32, 32, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(rows, 9)) + chunk(b"IEND", b"")
    (OUT / f"cursor-{name}.png").write_bytes(png)


empty = (None, None)
arrow = simple([empty, (1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6), (1, 7),
                (1, 8), (1, 9), (1, 10), (1, 5), (1, 4), (1, 2), empty, empty])
# The stem extends diagonally from the arrow's lower edge.
arrow |= spans([[] for _ in range(10)] + [[(4, 6)], [(5, 7)], [(5, 7)], [(6, 8)], [(6, 8)], [(7, 7)]])
save("arrow", arrow, [(2, y, LIGHT) for y in range(3, 10)])

# Raised index finger, stepped knuckles, thumb and a short wrist.
hand = spans([[], [(6, 7)], [(5, 8)], [(5, 8)], [(5, 8)], [(5, 8), (10, 10)],
              [(5, 11)], [(2, 3), (5, 13)], [(2, 13)], [(3, 13)],
              [(4, 13)], [(5, 12)], [(6, 12)], [(6, 11)], [], []])
save("pointer", hand, [(6, y, LIGHT) for y in range(3, 7)] +
     [(8, y, INK) for y in range(7, 10)] +
     [(10, y, INK) for y in range(7, 10)] +
     [(12, y, INK) for y in range(8, 10)] +
     [(5, 9, GOLD), (7, 11, GOLD), (8, 11, GOLD)])

beam = simple([empty, (4, 11), (4, 11), (6, 9), (6, 9), (6, 9), (6, 9), (6, 9),
               (6, 9), (6, 9), (6, 9), (6, 9), (6, 9), (4, 11), (4, 11), empty])
save("text", beam, [(7, y, LIGHT) for y in range(4, 12)])

vertical = simple([empty, (7, 8), (6, 9), (5, 10), (4, 11), (6, 9), (6, 9), (6, 9),
                  (6, 9), (6, 9), (6, 9), (4, 11), (5, 10), (6, 9), (7, 8), empty])
move = vertical | {(y, x) for x, y in vertical}
save("move", move, [(7, 7, GOLD), (8, 8, GOLD)])

# Mirror a northwest arrowhead and shaft to form a two-headed resize cursor.
half = spans([[], [(1, 6)], [(1, 5)], [(1, 4)], [(1, 5)],
              [(1, 2), (4, 6)], [(1, 1), (5, 7)], [(6, 8)]])
resize = half | {(15 - x, 15 - y) for x, y in half}
save("resize", resize, [(6, 6, GOLD), (9, 9, GOLD)])

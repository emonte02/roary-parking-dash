import { box } from '../../art.js'
import { plate } from './plan.js'
import { fencePoint, sign } from './paint.js'
import { panels } from './panels.js'

const white = 0xfffdf3,
  pad = 0x172c49,
  steel = 0x606975

function walks(s) {
  const pave = (x, z, a, b) => s.flat(0xc8c4bc, x, z, a, b, 0.056)
  pave(259.6, 393.6, 269, 395.2)
  pave(269, 370, 272, 398)
  pave(272, 393, 276, 398)
  pave(262.85, 395.2, 269, 408)
  pave(269, 398, 276, 408)
  pave(266, 408, 287.6, 414)
  pave(273, 414, 287.6, 420.5)
  s.quad(0xc8c4bc, [266, 0.056, 414], [273, 0.056, 421], [273, 0.056, 414], [266, 0.056, 414])
  pave(287.6, 409.5, 293.3, 415.65)
  pave(293.3, 414.25, 327.5, 415.65)
  pave(287.6, 415.65, 297.5, 421)
  pave(287.6, 421, 291.55, 435.6)
  // The integration walk continues south along x328.6 from this spur.
  pave(327.5, 414.25, 329.7, 414.88)
}

function lines(s) {
  const [x, z] = plate
  s.flat([1, 1, 638, 638], 276, 339, 348, 411, 0.062)
  s.flat(white, x, z - 62.5, x + 0.1, z, 0.079)
  s.flat(white, x, z - 0.1, x + 62.5, z, 0.079)
  for (const [u, v] of [
    [x, z - 18.29],
    [x + 18.29, z - 18.29],
    [x + 18.29, z],
  ]) {
    s.flat(white, u - 0.21, v - 0.21, u + 0.21, v + 0.21, 0.102)
  }
  const at = (a, b) => [x + (a + b) * Math.SQRT1_2, 0.084, z + (a - b) * Math.SQRT1_2]
  const chalk = (a, b, w, d) => s.quad(white, at(a, b), at(a, b + d), at(a + w, b + d), at(a + w, b))
  chalk(-0.3, 13, 0.6, 0.15)
  chalk(-0.22, -0.12, 0.44, 0.24)
  s.quad(white, at(-0.22, -0.12), at(0, -0.34), at(0, -0.34), at(0.22, -0.12))
  for (const a of [-1.28, 0.39]) {
    for (const u of [a, a + 0.86]) chalk(u, -0.94, 0.055, 2.12)
    for (const b of [-0.94, 1.13]) chalk(a, b, 0.91, 0.055)
  }
}

// Keep diamond openings the same size on the long low wing screens and
// the much taller backstop. The texture is one cell in the shared atlas.
function netting(net, a, b, top) {
  const [x, y, w, h] = sign.mesh
  const length = Math.hypot(b[0] - a[0], b[1] - a[1])
  const columns = Math.ceil(length / 8.5),
    rows = Math.ceil((top - 1.07) / 2.85)
  const point = (i) => a.map((v, k) => v + ((b[k] - v) * i) / columns)
  const step = (top - 1.07) / rows
  const tile = [x, y, (w * length) / (columns * 8.5), (h * step) / 2.85]
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++)
      net.panel(tile, point(i), point(i + 1), 1.07 + step * j, 1.07 + step * (j + 1))
}

function perimeter(s, net) {
  const arc = [[346.68, 410.25], ...Array.from({ length: 25 }, (_, i) => fencePoint(i)), [276, 339.42]]
  for (let i = 0; i < arc.length - 1; i++) {
    const a = arc[i],
      b = arc[i + 1]
    const c =
      i === 1 || i === 24
        ? sign.distance
        : i >= 3 && i < 6
          ? sign.field
          : i >= 18 && i < 21
            ? sign.sponsor
            : null
    if (c && c !== sign.distance) {
      const [x, y, w, h] = c
      s.backed([x + ((2 - (i % 3)) * w) / 3, y, w / 3, h], b, a, 0, 2.4, pad)
    } else if (c) s.backed(c, b, a, 0, 2.4, pad)
    else s.panel(0x134678, b, a, 0, 2.4, true)
    s.panel(white, a, b, 2.4, 2.52)
  }
  s.panel(pad, [318.5, 410.25], arc[0], 0, 1.07, true)
  s.panel(pad, arc.at(-1), [276, 370], 0, 1.07, true)
  for (const [a, b] of [
    [[318.5, 410.25], arc[0]],
    [arc.at(-1), [276, 370]],
  ]) {
    netting(net, a, b, 3.1)
    s.panel(steel, a, b, 3.09, 3.16)
  }
  // Gates open to the sidelines. Leave the end bays of both dugouts open.
  for (const [a, b] of [
    [
      [276, 393],
      [276, 394.2],
    ],
    [
      [276, 396.8],
      [276, 404.8],
    ],
    [
      [276, 404.8],
      [280.7, 409.5],
    ],
    [
      [280.7, 409.5],
      [289.2, 409.5],
    ],
    [
      [291.8, 409.5],
      [293.3, 409.5],
    ],
  ]) {
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 3) s.backed(sign.cusa, b, a, 0, 1.07, pad)
    else s.panel(pad, b, a, 0, 1.07, true)
    netting(net, a, b, 7.8)
    s.panel(steel, a, b, 7.8, 7.84)
  }
}

function score(root, s) {
  // The scoreboard sits outside right centre, facing home plate.
  const x = 355.7,
    z = 350.3
  const at = (u, v = 0) => [x + 0.58 * u - 0.815 * v, z + 0.815 * u + 0.58 * v]
  for (const u of [-4.1, 0, 4.1]) {
    const [a, b] = at(u)
    box(root, steel, a, 2.15, b, 0.16, 4.3, 0.16)
  }
  box(root, 0x3a424d, x, 5.6, z, 10.5, 4.32, 0.34).rotation.y = -0.952
  s.panel(sign.score, at(-5.2, 0.19), at(5.2, 0.19), 3.48, 7.72)
  for (const [u, v] of [
    [340, 341.7],
    [341.2, 342.8],
  ])
    box(root, 0x999ea1, u, 7, v, 0.1, 14, 0.1)
  s.panel(sign.flag, [340, 341.7], [337.6, 341.2], 12.05, 13.75)
}

export function field(root) {
  const s = panels(root)
  walks(s)
  lines(s)
  const net = panels(root, true)
  perimeter(s, net)
  net.install()
  for (const [x, z] of [fencePoint(0), fencePoint(24)]) box(root, 0xf3bd27, x, 4.8, z, 0.13, 9.6, 0.13)
  // Tall concrete standards at the screen ends and beyond the foul lines.
  for (const [x, z, h] of [
    [275.8, 398.1, 22],
    [287.6, 409.8, 22],
    [275.6, 361, 19],
    [328, 410.6, 19],
    [303, 317, 19],
    [366.6, 380, 19],
  ]) {
    box(root, 0x978e7d, x, h / 2, z, 0.36, h, 0.36)
    const a = Math.atan2(377 - z, 312 - x)
    for (const y of h === 22 ? [h - 1.4, h - 0.7, h] : [h - 0.7, h]) {
      const u = 2.1 * Math.sin(a),
        v = 2.1 * Math.cos(a)
      s.panel(sign.lamp, [x - u, z + v], [x + u, z - v], y - 0.29, y + 0.29)
    }
  }
  for (const [x, z] of [
    [276, 393],
    [293.3, 409.5],
    [276, 394.16],
    [276, 396.84],
    [289.16, 409.5],
    [291.84, 409.5],
    [276, 404.8],
    [280.7, 409.5],
  ])
    box(root, steel, x, 3.92, z, 0.08, 7.84, 0.08)
  score(root, s)
  s.install()
}

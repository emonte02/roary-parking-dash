import { box, group } from '../../art.js'
import { top, ramps, roofProfile, stair, southeast } from './plan.js'

export { front } from './entrance.js'

export { roofProfile }

const shellWhite = 0xf6f6f5,
  clay = 0xe5a986,
  warm = 0xf0dcc0,
  coping = 0xe5e1d9,
  shade = 0x867c75,
  slot = 0x14161a,
  deck = 0xbcb6a7

function parkingDeck(p, g) {
  function flat(x1, x2, z1, z2) {
    x1 = Math.max(x1, g.left + 0.54)
    x2 = Math.min(x2, g.right - 0.54)
    z1 = Math.max(z1, g.top + 0.54)
    z2 = Math.min(z2, g.bottom - 0.54)
    box(p, deck, (x1 + x2) / 2, top - 0.2, (z1 + z2) / 2, x2 - x1, 0.4, z2 - z1)
  }
  flat(g.left, g.right, g.top, ramps[0].north)
  flat(g.left, g.right, ramps[1].south, g.bottom)
  for (const { left, right, north, south, fall } of ramps) {
    flat(g.left, left, north, south)
    flat(right, g.right, north, south)
    const run = right - left,
      z = (north + south) / 2
    const tilt = Math.atan2(-fall, run)
    const depth = 0.28
    box(
      p,
      0xb6afa2,
      (left + right) / 2,
      top - Math.abs(fall) / 2 - depth / 2 / Math.cos(tilt),
      z,
      Math.hypot(run, fall) + 0.04,
      depth,
      south - north,
    ).rotation.z = tilt
    // Vertical closure at the low end. Leave the high end level with the deck.
    const stop = fall > 0 ? right : left
    box(p, warm, stop, top - 1.03, z, 0.21, 4.24, south - north)
    box(p, coping, stop, top + 1.13, z, 0.28, 0.12, south - north + 0.14)
  }
  const west = ramps[0].left,
    east = ramps[1].right
  for (const z of [ramps[0].north, ramps[0].south, ramps[1].south]) {
    box(p, warm, (west + east) / 2, top - 1.03, z, east - west, 4.24, 0.22)
    box(p, coping, (west + east) / 2, top + 1.13, z, east - west, 0.12, 0.28)
    for (let x = west + 1; x < east; x += 7.6) box(p, warm, x, top + 0.56, z, 0.36, 1.34, 0.39)
  }
  // The pole rows are staggered. Each twin head faces across the aisle.
  for (const [z, start] of [
    [308.3, 532.8],
    [348.8, 539.3],
  ]) {
    for (let i = 0; i < 6; i++) {
      const x = start + 14.6 * i
      const foot = top + (roofProfile(x, z)?.[0] ?? 0)
      box(p, warm, x, foot + 0.52, z, 0.5, 1.12, 0.5)
      box(p, 0x645f58, x, foot + 4, z, 0.115, 6.1, 0.115)
      box(p, 0x555453, x, foot + 7.02, z, 0.39, 0.19, 1.17)
    }
  }
}

// A single stair tower wraps both faces. The larger southeast core has
// paired vertical reveals and a higher cap, visible from the arena.
function tower(p, g, sx, sz) {
  const large = sx === 1 && sz === 1
  const { x: dx, z: dz, height: h } = large ? southeast : stair
  const w = dx + 0.34,
    d = dz + 0.32
  const x = g.cx + sx * (g.w / 2 - w / 2 + 0.34),
    z = g.cz + sz * (g.h / 2 - d / 2 + 0.32)
  const core = group(p, x, 0, z)
  const cornice = h - 0.82,
    sill = 3.82
  box(core, clay, 0, (cornice + sill) / 2, 0, w, cornice - sill, d)
  for (const [width, depth, angle, side] of [
    [w, d, sz < 0 ? Math.PI : 0, sx * sz],
    [d, w, (sx * Math.PI) / 2, -sx * sz],
  ]) {
    const face = group(core)
    face.rotation.y = angle
    const edge = depth / 2
    if (large) {
      for (const s of [-1, 1]) {
        const u = s * width * 0.17
        box(face, 0xa76d56, u, 11.46, edge + 0.045, 2.13, 15.35, 0.12)
        box(face, 0x293b47, u, 11.42, edge + 0.13, 1.73, 14.9, 0.07)
        for (let j = 0; j < 5; j++) box(face, shade, u, 5.9 + j * 3.1, edge + 0.2, 1.77, 0.085, 0.1)
      }
    } else {
      const u = side * (width / 2 - 0.83)
      box(face, slot, u, 11.3, edge + 0.055, 1.36, 15, 0.12)
      for (let j = 0; j < 5; j++) {
        box(face, warm, u, 4.96 + j * 3.1, edge + 0.14, 1.45, 1.39, 0.25)
        box(face, shellWhite, u, 5.68 + j * 3.1, edge + 0.18, 1.48, 0.13, 0.3)
      }
    }
    for (const y of [7.3, 10.4, 13.5, 16.6, h - 1.86])
      box(face, 0xb87760, 0, y, edge + 0.01, width, 0.044, 0.038)
  }
  box(core, shade, 0, h - 0.8, 0, w + 0.29, 0.32, d + 0.29)
  box(core, 0xc7c1b6, 0, h - 0.49, 0, w + 0.77, 0.42, d + 0.77)
  box(core, coping, 0, h - 0.15, 0, w + 1.26, 0.3, d + 0.94)
  box(core, 0xbcb7af, 0, h + 0.01, 0, w - 0.04, 0.026, d - 0.19)
  if (large) for (const dz of [-1.1, 1.1]) box(core, shade, 3.18, h + 0.18, dz, 0.7, 0.36, 0.77)
}

function band(p, a, b, base, h, c, front = 0, depth = 0.47) {
  box(p, c, (a + b) / 2, base + h / 2, front - depth / 2, b - a, h, depth)
}

// Spandrels and webs surround real setbacks. Short, paired openings
// separate the clay panel from the wider white bays on the avenue.
function bays(p, a, b, widths, red = false) {
  const bottom = red ? 7.04 : 4.48,
    start = red ? 1 : 0
  const finish = red ? clay : shellWhite,
    out = red ? 0.115 : 0
  const step = (b - a) / widths.length
  band(p, a, b, bottom, top - bottom, slot, out - 0.48, 0.15)
  let y = bottom
  for (let i = start; i < 4; i++) {
    const sill = 4.86 + i * 3.15
    band(p, a, b, y, sill - y, finish, out)
    y = sill + 1.04
  }
  band(p, a, b, y, 17.32 - y, finish, out)
  let end = a
  for (const [i, fraction] of widths.entries()) {
    const x = a + (i + 0.5) * step,
      w = step * fraction
    band(p, end, x - w / 2, bottom, 17.32 - bottom, finish, out + 0.016)
    end = x + w / 2
    if (!red && fraction > 0.6) box(p, clay, x, 14.92, 0.085, 0.105, 1.61, 0.29)
  }
  band(p, end, b, bottom, 17.32 - bottom, finish, out + 0.016)
  if (red) {
    box(p, 0xb87961, (a + b) / 2, 16.42, out + 0.05, b - a - 1.6, 0.09, 0.08)
    for (const x of [a, b]) box(p, clay, x, 12.22, out + 0.07, 0.2, 10.35, 0.23)
  }
}

function elevation(p, l, r, center, portal) {
  // Street-side face uses a central portal. The west trail wall has
  // an uninterrupted cornice. North and south have wider raised centers.
  if (center === null) bays(p, l, r, Array(21).fill(0.66))
  else {
    const half = portal ? 5.46 : 7.55
    for (const s of [-1, 1]) {
      const a = s < 0 ? l : center + half,
        b = s < 0 ? center - half : r
      const little = 2.15
      const split = s < 0 ? b - 2 * little : a + 2 * little
      const left = s < 0 ? l : split,
        right = s < 0 ? split : r
      const wide = Array(Math.round((right - left) / 3.25)).fill(0.68)
      bays(p, left, right, wide)
      const near = s < 0 ? split : a
      bays(p, near, near + 2 * little, [0.56, 0.56])
      for (let j = 0; j < 4; j++)
        for (const u of [0.5, 1.5])
          box(p, 0xd6d8dc, near + u * little, 4.53 + j * 3.15, 0.017, 1.23, 0.56, 0.055)
    }
    bays(p, center - half, center + half, [0.49, 0.49, 0.49], true)
    if (!portal) band(p, center - half, center + half, 4.48, 2.56, warm, 0.1)
    const w = portal ? 19.1 : 15.1
    box(p, shellWhite, center, 18.23, -0.18, w, 0.76, 0.68)
    box(p, shade, center, 18.48, -0.19, w + 0.1, 0.09, 0.92)
    box(p, coping, center, 18.66, -0.18, w + 0.25, 0.2, 1.03)
  }
  // Pale concrete inside the parapet hides the dark vent backing at roof level.
  band(p, l, r, top - 0.08, 1.56, warm, -0.63, 0.11)
  band(p, l, r, 17.32, 0.68, 0xd5d4d1, 0.09, 0.7)
  band(p, l, r, 17.42, 0.1, shade, 0.18, 0.33)
  band(p, l, r, 17.78, 0.22, coping, 0.36, 1.1)
}

export function upper(roof, g, rise) {
  // The shared roof starts above grade. Work in game metres so the paint
  // profile, tower bearings and east opening use the same coordinate frame.
  const p = group(roof, -g.cx, -rise, -g.cz)
  parkingDeck(p, g)
  box(p, 0x85827e, g.cx, rise + 0.3, g.cz, g.w - 0.8, 0.6, g.h - 0.8)
  const gate = g.gates.find((t) => t.flow === 'both')
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) tower(p, g, s, t)
    const long = group(p, g.cx, 0, g.cz + (s * g.h) / 2)
    long.rotation.y = s < 0 ? Math.PI : 0
    const corner = s > 0 ? southeast : stair
    elevation(long, -g.w / 2 + stair.x, g.w / 2 - corner.x, 0, false)
    const end = group(p, g.cx + (s * g.w) / 2, 0, g.cz)
    end.rotation.y = (s * Math.PI) / 2
    elevation(end, -g.h / 2 + corner.z, g.h / 2 - stair.z, s > 0 ? g.cz - gate.at : null, s > 0)
  }
  return top - rise + 0.03
}

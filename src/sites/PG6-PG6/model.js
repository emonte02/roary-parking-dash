import { box, group, label, navy, white, yellow } from '../../art.js'
import { glazing } from '../../materials.js'
import { canopyDepth, divide, eastShop, ramps, southDepth, top, westShop } from './plan.js'

export { roofProfile } from './plan.js'

const chalk = 0xe5e4df
const sand = 0xdac7a0
const blue = 0x2a4366
const shadow = 0x18212c
const silver = 0xabb4ba
const slab = 0xcacac7
const half = Math.PI / 2
const southCore = { width: 13.1, projection: 0.64, inset: 5.61 }
const northCore = { width: 7.6, projection: 1.7, inset: 2.14 }

// Station faces use distance from the left edge as seen from outside.
// Positive local depth always projects toward the street.
function face(root, x, z, angle) {
  const wall = group(root, x, 0, z)
  wall.rotation.y = angle
  return wall
}

function roofDeck(p, g) {
  const { left, right, top: north, bottom } = g
  function flat(a, b, c, d) {
    box(p, slab, (a + b) / 2, top - 0.19, (c + d) / 2, b - a, 0.38, d - c)
  }
  flat(left, 1063, north, bottom)
  flat(1147, right, north, bottom)
  flat(1135.86, 1147, divide, bottom)
  for (const { slope, high, strips } of ramps) {
    for (const [a, b, c, d] of strips) {
      if (slope > 0) flat(a, b, north, c)
      else flat(a, b, d, bottom)
      // Put the pivot on the wearing surface so the paint and slab have
      // the same plane even at the low end of a long panel.
      const mid = (a + b) / 2
      const ramp = group(p, mid, top + (mid - high) * slope, (c + d) / 2)
      ramp.rotation.z = Math.atan(slope)
      box(ramp, 0xb5b7b8, 0, -0.18, 0, (b - a) * Math.hypot(1, slope), 0.36, d - c)
    }
  }
  // Shadow under the two slots, retained edges and regularly spaced fins.
  box(p, shadow, g.cx, top - 4.1, g.cz, g.w - 1.6, 0.4, g.h - 1.6)
  for (const [x, z, depth] of [
    [1063, 134.34, 9.57],
    [1069.5, 122.62, 13.85],
    [1135.86, 147.21, 16.18],
  ]) {
    box(p, 0x858a91, x, top - 1.15, z, 0.12, 4.85, depth)
  }
  // The last two bays close up to a narrow dividing screen.
  for (const [a, b, z] of ramps[0].strips.slice(2)) box(p, chalk, (a + b) / 2, top - 1, z, b - a, 4.45, 0.1)
  for (const [z, l, r, direction] of [
    [115.7, 1069.5, 1123.5, -1],
    [divide, 1063, 1147, 0],
    [155.3, 1063, 1135.86, 1],
  ]) {
    box(p, 0x878e95, (l + r) / 2, top - 1.7, z, r - l, 4.1, 0.28)
    box(p, chalk, (l + r) / 2, top + 0.62, z, r - l, 1.24, 0.34)
    for (let i = 0; i < 12; i++) {
      const x = l + ((r - l) * i) / 11
      box(p, chalk, x, top + 0.8, z, 0.55, 1.6, 0.4)
      if (direction && i % 4 === 0) {
        box(p, silver, x, top + 3.52, z, 0.105, 7.04, 0.105)
        box(p, 0x68737b, x, top + 7.04, z, 0.85, 0.17, 0.48)
      }
    }
  }
}

// Large open slots, punctured metal screens and shorter end lights share
// one recessed backing. The wall piers break the slots at different widths.
const levels = [7.55, 11.83, 15.12, 18.39, 21.67]
const piers = {
  long: [
    [0, 0.06],
    [0.94, 1],
  ],
  paired: [
    [0, 0.06],
    [0.48, 0.52],
    [0.94, 1],
  ],
  screen: [
    [0, 0.1],
    [0.2, 0.27],
    [0.4, 0.47],
    [0.73, 0.81],
    [0.91, 1],
  ],
}
function screen(p, a, b, low, high, start, count, color, depth, openings) {
  const mid = (a + b) / 2
  const w = b - a
  const h = 1.02
  let sill = low
  for (let i = start; i < start + count; i++) {
    const y = levels[i]
    const limit = y - h / 2
    box(p, color, mid, (sill + limit) / 2, depth - 0.41, w, limit - sill, 0.82)
    sill = y + h / 2
  }
  box(p, color, mid, (sill + high) / 2, depth - 0.41, w, high - sill, 0.82)
  const y0 = levels[start] - h / 2,
    y1 = levels[start + count - 1] + h / 2
  // Each continuous field shares its horizontal panels. The right jamb
  // of one bay and the left jamb of the next form one full-depth pier.
  const bays = Array.isArray(openings) ? openings : [openings]
  const pitch = w / bays.length
  let edge = a
  for (const [i, bay] of bays.entries()) {
    const start = a + pitch * i
    for (const [l, r] of piers[bay]) {
      if (l) edge = start + l * pitch
      if (r === 1 && i < bays.length - 1) continue
      const end = start + r * pitch
      box(p, color, (edge + end) / 2, (y0 + y1) / 2, depth - 0.412, end - edge, y1 - y0, 0.82)
    }
    if (high > 25) box(p, white, start + pitch / 2, high - 1.52, depth + 0.016, pitch - 1.28, 0.16, 0.04)
  }
  if (high > 25) box(p, 0xb09f83, mid, low + 0.04, depth - 0.25, w, 0.12, 0.6)
}

function longFace(p, width, edge, bays) {
  const pitch = (width - 2 * edge) / bays
  const at = (i) => edge + pitch * i
  // From both streets the longer blue field is to the right, under the
  // shorter sand panel. On the north it therefore runs toward the west.
  screen(p, at(0), at(1), 5.1, 14.28, 0, 2, chalk, 0.08, 'long')
  screen(p, at(1), at(2), 5.1, 14.28, 0, 2, blue, 0.44, 'screen')
  screen(p, at(2), at(3), 5.1, 14.28, 0, 2, chalk, 0.08, 'long')
  screen(p, at(3), at(bays), 5.1, 14.28, 0, 2, blue, 0.44, Array(bays - 3).fill('screen'))
  screen(p, at(0), at(bays), 14.28, 16.23, 2, 1, chalk, 0.08, Array(bays).fill('long'))
  screen(p, at(0), at(5), 16.23, 26, 3, 2, sand, 0.53, ['screen', 'screen', 'screen', 'screen', 'paired'])
  screen(p, at(5), at(6), 16.23, 24.5, 3, 2, chalk, 0.14, 'long')
  screen(p, at(6), at(7), 16.23, 24.5, 3, 2, sand, 0.14, 'screen')
  screen(p, at(7), at(bays), 16.23, 24.5, 3, 2, chalk, 0.14, Array(bays - 7).fill('long'))
  for (const x of [at(1) + 2.5, at(1) + 5.4, at(1) + 8.3])
    for (const y of levels.slice(0, 2)) box(p, silver, x, y, 0.66, 0.12, 1.8, 0.47)
}

function shortFace(p, length, east) {
  // Three unequal fields. The sand crown returns round the SW and NE
  // corners, opposite to the blue lower wrap at SE and NW.
  const from = east ? southCore.inset : northCore.inset
  const to = length - (east ? northCore.inset : southCore.inset)
  const start = east ? 37 : 18,
    end = east ? 58 : 40
  screen(p, from, start, 5.1, 14.28, 0, 2, blue, 0.44, 'paired')
  screen(p, from, start, 14.28, 24.5, 2, 3, chalk, 0.12, 'paired')
  box(p, chalk, (start + end) / 2, 7.84, -0.18, end - start, 5.48, 0.72)
  screen(p, start, end, 10.58, 24.5, 1, 4, chalk, 0.18, 'screen')
  screen(p, end, to, 5.1, 16.23, 0, 3, 0xd4d5d3, 0.09, 'paired')
  screen(p, end, to, 16.23, 26, 3, 2, sand, 0.52, Array(east ? 3 : 4).fill('screen'))
}

// Both ends of a south stair show through. The outer bay has two
// vertical glazed blades, the inner stack has projecting aluminum hoods.
function tower(p, x, sign, south) {
  const dark = sign < 0
  const { width: w, projection, inset } = south ? southCore : northCore
  const d = projection + inset
  p = group(p, 0, 0, projection - southCore.projection)
  const mid = x + (sign * w) / 2
  const low = dark ? blue : chalk,
    upper = dark ? chalk : sand
  box(p, low, mid, 9.68, 0.64 - d / 2, w, 9.16, d)
  box(p, upper, mid, 21.11, 0.64 - d / 2, w, 13.7, d)
  box(p, 0x9fa4a4, mid, 27.92, 0.64 - d / 2, w, 0.16, d)
  for (const z of [0.63, 0.64 - d]) box(p, chalk, mid, 28.23, z, w + 0.14, 0.59, 0.15)
  for (const side of [-1, 1]) box(p, chalk, mid + (side * w) / 2, 28.23, 0.64 - d / 2, 0.22, 0.59, d)
  box(p, chalk, mid, 27.21, 0.71, w + 0.23, 0.39, 0.44)
  if (south) {
    for (const offset of [1.55, 4.28]) {
      box(p, glazing, x - 0.01 * sign, 15.79, 0.44 - offset, 0.085, 20.15, 1.43)
    }
    for (let i = 0; i < 5; i++) box(p, silver, x - 0.065 * sign, 8.9 + i * 3.48, -2.51, 0.13, 0.14, 4.62)
  }
  const stair = x + sign * (w - 3.73)
  for (let i = 0; i < 6; i++) {
    const y = levels[i] ?? 25.02
    if (south) box(p, glazing, x + sign * 3.82, y, 0.68, 3.03, 1.72, 0.12)
    box(p, glazing, stair, y, 0.69, 3.08, 1.98, 0.15)
    box(p, chalk, stair, y + 1.08, 1.21, 3.66, 0.17, 1.52)
  }
  if (south && dark) {
    box(p, glazing, 109, 8.72, 0.8, 3.42, 3.38, 0.15)
    box(p, chalk, 109, 10.5, 1.01, 3.92, 0.22, 0.72)
  }
}

export function upper(roof, g, rise) {
  const p = group(roof, -g.cx, -rise, -g.cz)
  const { left, right, top: north, bottom, cx, cz, w, h } = g
  // Hollow above the top floor so neither incline intersects a flat lid.
  box(p, 0x939898, cx, 4.46, cz, w, 1.28, h)
  for (const sign of [-1, 1]) {
    box(p, shadow, cx, 13.75, cz + sign * (h / 2 - 0.79), w - 1.3, 18.5, 0.28)
    box(p, shadow, cx + sign * (w / 2 - 0.79), 13.75, cz, 0.28, 18.5, h - 1.3)
  }
  roofDeck(p, g)
  const south = face(p, left, bottom, 0),
    back = face(p, right, north, Math.PI)
  longFace(south, w, southCore.width, 8)
  longFace(back, w, northCore.width, 9)
  shortFace(face(p, right, bottom, half), h, true)
  shortFace(face(p, left, north, -half), h, false)
  for (const [x, sign] of [
    [0, 1],
    [w, -1],
  ]) {
    tower(south, x, sign, true)
    tower(back, x, sign, false)
  }
  arcade(p, g, south, back)
  return top - rise + 0.034
}

// Thin leading edges and darker returns let the light fall off from the
// street to the shopfront. Keep the public walk outside the garage mask.
function canopy(p, a, b, depth) {
  const center = (a + b) / 2
  const n = Math.round((b - a) / 10.6)
  for (let j = 0; j < n; j++) box(p, 0xece3ce, a + ((j + 0.5) * (b - a)) / n, 4.665, 1.88, 2.32, 0.035, 0.24)
  box(p, 0xc8c5ba, center, 4.91, depth / 2 - 0.23, b - a, 0.46, depth + 0.46)
  box(p, chalk, center, 4.56, depth - 0.14, b - a, 0.98, 0.28)
  box(p, silver, center, 5.13, depth - 0.12, b - a, 0.08, 0.36)
  box(p, 0x60666b, center, 4.61, depth - 0.61, b - a, 0.12, 0.48)
}

function storefront(p, a, b, doors) {
  const center = (a + b) / 2
  box(p, glazing, center, 2.22, -0.18, b - a, 4.44, 0.2)
  box(p, 0x434c54, center, 3.98, 0, b - a, 1.29, 0.26)
  box(p, silver, center, 3.27, 0.026, b - a, 0.095, 0.17)
  box(p, 0x747d7b, center, 0.17, 0.017, b - a, 0.18, 0.19)
  const n = Math.round((b - a) / 10.6)
  for (let j = 0; j <= n; j++) {
    const x = a + 0.4 + ((b - a - 0.8) * j) / n
    if (!doors.some((door) => Math.abs(door - x) < 2.2)) box(p, chalk, x, 2.35, -0.14, 0.72, 4.7, 0.82)
  }
  for (const x of doors) {
    box(p, 0x92a1a6, x, 1.45, 0.02, 3.36, 2.9, 0.19)
    for (const s of [-1, 1]) {
      box(p, 0x214151, x + s * 0.78, 1.46, 0.137, 1.46, 2.53, 0.09)
      box(p, silver, x + s * 0.21, 1.31, 0.227, 0.055, 0.78, 0.1)
    }
    box(p, 0xadb8bd, x, 1.2, 0.194, 3.12, 0.08, 0.04)
    box(p, 0xe5d5b2, x, 3.08, 0.11, 3.37, 0.085, 0.09)
  }
}

function arch(p, x, radius) {
  // The high central sweep spans the ramp and its adjacent lane.
  const n = 18
  const height = 6.4,
    spring = 2.48
  for (const side of [-1, 1]) {
    box(p, chalk, x + side * radius, spring / 2, 0.005, 0.56, spring, 0.51)
    box(p, chalk, x + side * radius, spring, 0.38, 0.68, 0.38, 1.4)
  }
  box(p, 0xc6c5be, x, 5.06, 0.21, radius * 1.76, 0.58, 0.61)
  box(p, 0x9ca5aa, x, 5.72, 0.2, radius * 1.55, 0.08, 0.36)
  label(p, 'Florida International University', x, 6.26, 0.29, 8.25, 0.78, 0, null, '#263c54', 'Georgia')
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n
    const l = radius * Math.cos(a),
      r = radius * Math.cos(b)
    const y = height * Math.sin(a),
      v = height * Math.sin(b)
    const beam = box(
      p,
      chalk,
      x + (l + r) / 2,
      spring + (y + v) / 2,
      0.74,
      Math.hypot(l - r, y - v) + 0.14,
      0.53,
      0.69,
    )
    beam.rotation.z = Math.atan2(y - v, l - r)
  }
}

function gate(base, shell, t) {
  const { x, z, dx, width: w, flow } = t
  const wall = face(base, x, z, -dx * half),
    front = face(shell, x, z, -dx * half)
  const exit = flow === 'out',
    ramp = flow === 'ramp'
  const color = exit ? 0xbf3b35 : ramp ? yellow : 0x00b686
  for (const s of [-1, 1]) {
    box(front, navy, s * (w / 2 + 0.25), 1.97, 0.07, 0.5, 3.94, 0.72)
    box(front, color, s * (w / 2 + 0.25), 1.17, 0.46, 0.48, 1.56, 0.06)
    box(wall, white, s * (w / 2 - 0.32), 0.092, 1.2, 0.12, 0.02, 6.3)
    if (exit && s > 0) continue
    const arrow = group(wall, exit ? 0 : (s * w) / 4, 0.099, 2.49)
    if (s < 0) arrow.rotation.y = Math.PI
    box(arrow, white, 0, 0, 0.05, 0.27, 0.022, 2.35)
    for (const d of [-1, 1]) box(arrow, white, d * 0.34, 0, -0.67, 0.26, 0.022, 1.31).rotation.y = d * 0.65
  }
  if (!exit) box(wall, yellow, 0, 0.093, 1.1, 0.14, 0.022, 6.6)
  box(front, navy, 0, 4.14, 0.36, w + 0.74, 1.31, 1.48)
  box(front, color, 0, 4.86, 0.46, w + 0.75, 0.13, 1.44)
  box(front, white, 0, 3.54, 1.115, w, 0.086, 0.06)
  const text = exit ? 'EXIT ONLY' : ramp ? '↑  PARKING  L2' : 'THRU'
  label(
    front,
    'PG6   ' + text,
    0,
    4.19,
    1.13,
    w + 0.38,
    1.11,
    0,
    exit ? '#ac3028' : '#092756',
    ramp ? '#ffda45' : '#ffffff',
  )
}

export function front(base, shell, g) {
  const { left, right, top: north, bottom, cx, cz, w, h } = g
  // Only the knee walls, apron and approach paint survive the cutaway.
  for (const s of [-1, 1]) box(base, slab, cx, 0.49, cz + s * (h / 2 - 0.47), w, 0.98, 0.43)
  for (const x of [left, right]) {
    let start = north
    function span(end) {
      const z = (start + end) / 2,
        d = end - start
      box(base, slab, x + (x === left ? 0.47 : -0.47), 0.49, z, 0.43, 0.98, d)
      box(shell, 0x636c70, x + (x === left ? 0.45 : -0.45), 2.45, z, 0.48, 4.9, d)
    }
    for (const t of g.gates.filter((t) => t.x === x).sort((a, b) => a.z - b.z)) {
      span(t.z - t.width / 2)
      gate(base, shell, t)
      start = t.z + t.width / 2
    }
    span(bottom)
  }

  box(base, 0xd4d0c5, cx, 0.04, bottom + southDepth / 2, w, 0.1, southDepth)
  for (const [x, run] of [
    [left - canopyDepth / 2, westShop],
    [right + canopyDepth / 2, eastShop],
  ])
    box(base, 0xd4d0c5, x, 0.04, bottom - run / 2, canopyDepth, 0.1, run)
}

// These attached panels use the roof's shared masonry and cut away with it.
function arcade(p, g, south, back) {
  const { left, right, top: north, bottom, w, h } = g
  canopy(south, 0, w, southDepth)
  for (let j = 1; j < 18; j++)
    box(south, 0xb9b6ac, (j * w) / 18, 0.092, southDepth / 2, 0.022, 0.008, southDepth)
  box(south, 0xb9b6ac, w / 2, 0.092, 3.96, w, 0.008, 0.035)
  box(south, 0xb0a99d, w / 2, 0.092, 0.38, w, 0.008, 0.72)
  const entries = [7, 29, 54, 76, 98, 109]
  storefront(south, 0, w, entries)
  // Shade the reveal and pick out the principal doors on the long walk.
  for (const x of entries) box(south, 0x777c79, x, 0.1, 1.02, 3.48, 0.018, 1.58)
  box(south, silver, 54, 3.91, 0.16, 5.06, 0.94, 0.15)
  label(south, 'PG6   TECH STATION', 54, 3.91, 0.25, 4.88, 0.76)
  storefront(back, 0, w, [61])
  for (const x of [4, 109]) box(back, chalk, x, 2.4, 0, 7.9, 4.8, 0.38)
  const west = face(p, left, north, -half),
    east = face(p, right, bottom, half)
  canopy(west, h - westShop, h, canopyDepth)
  canopy(east, 0, eastShop, canopyDepth)
  storefront(west, h - westShop, h, [71])
  storefront(east, 0, eastShop, [17])
  // Return the low street wall around the two through gates. Leave the
  // exit and its off-centre divider separate from the two-way ramp.
  for (const [wall, a, b] of [
    [west, 0, 5.9],
    [west, 14.2, 20.25],
    [east, 57.6, 78.9],
    [east, 88, 93],
  ]) {
    box(wall, chalk, (a + b) / 2, 2.56, -0.08, b - a, 5.12, 0.49)
    if (b - a > 6) {
      box(wall, shadow, (a + b) / 2, 2, 0.2, b - a - 2, 2.9, 0.1)
      for (let i = 0; i < 6; i++)
        box(wall, 0x839097, (a + b) / 2, 0.72 + i * 0.47, 0.26, b - a - 2, 0.14, 0.09)
    }
  }
  arch(west, 29, 8.42)
  arch(east, 47.9, 9.28)
}

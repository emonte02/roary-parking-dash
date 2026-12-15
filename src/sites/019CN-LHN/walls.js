import { upperMain, upperWest, main, west, eastLobby, porchBack, highRoof, lowRoof } from './plan.js'
import { axis, length } from './panels.js'
import { sash, grid, stucco, door, fixedLight, serviceDoor, vent } from './finish.js'

export const sand = 0xdbc4ab,
  cream = 0xf7f3ed,
  coping = 0xfffaf1,
  soffit = 3.57
const shadow = 0x83796e,
  shade = 0xaba399,
  sill = 0xe8e7dd
const projection = 0xe6d8c7,
  lounge = 0x737e86

// Assign the openings to the actual runs, including the shorter paired lights
// between the projecting bays and the three tall stacks around the curve.
const high = {
  3: 'grid',
  4: 'grid',
  5: 'grid',
  6: 'slit',
  9: 2,
  11: 'pair',
  13: 2,
  15: 2,
  18: 2,
  21: 1,
  23: 'stair',
  27: 2,
  29: 'pair',
  31: 2,
  40: 2,
  42: 'pair',
  44: 2,
  46: 2,
  49: 2,
  52: 1,
  54: 'stair',
  56: 5,
  60: 2,
}
const low = {
  6: 2,
  8: 'pair',
  10: 2,
  12: 2,
  15: 2,
  18: 1,
  20: 'stair',
  22: 7,
  23: 1,
  28: 2,
  30: 2,
  32: 'pair',
  34: 2,
  42: 2,
  44: 'pair',
  46: 2,
}
function opening(s, f, left, right, y, h, pattern, recess = 0.115) {
  const a = f(left),
    b = f(right),
    l = f(left, -recess),
    r = f(right, -recess)
  s.wall(shade, a, l, y, y + h)
  s.wall(shadow, r, b, y, y + h)
  s.flat(shadow, [a, l, r, b], y + h, true)
  s.flat(sill, [l, r, f(right, 0.045), f(left, 0.045)], y)
  s.wall(0xffffff, l, r, y, y + h, pattern)
}

function bay(s, a, b, style, tone, bottom, top, level) {
  const w = length(a, b)
  const f = axis(a, b)
  const bank = style === 'grid',
    slit = style === 'slit' || style === 'stair'
  const n = style === 'pair' ? 2 : typeof style === 'number' ? style : 1
  const width = bank ? 1.94 : slit ? 0.96 : style === 'pair' ? 1.03 : 1.27
  const h = bank ? 2.11 : slit ? 0.73 : 1.69
  const y = bottom + (bank ? 0.44 : slit ? 1.32 : 0.78)
  s.wall(tone, a, b, bottom, y)
  s.wall(tone, a, b, y + h, top, stucco)
  let last = a
  for (let j = 0; j < n; j++) {
    const x = ((j + 0.5) * w) / n,
      l = x - width / 2,
      r = x + width / 2
    s.wall(tone, last, f(l), y, y + h)
    const pattern = bank ? grid : slit ? vent : sash[(level * 3 + j + Math.round(a[0])) % 4]
    opening(s, f, l, r, y, h, pattern)
    last = f(r)
  }
  s.wall(tone, last, b, y, y + h)
}

// Glazed returns, door at the public threshold and service leaves are
// recessed within solid walls. No interior space participates in the game.
function frontage(s, a, b, units, height = soffit) {
  const f = axis(a, b),
    w = length(a, b)
  let edge = 0
  for (const [x, size, pattern] of units) {
    const l = x - size / 2,
      r = x + size / 2
    s.wall(sand, f(edge), f(l), 0, 2.63)
    opening(s, f, l, r, 0.05, 2.58, pattern, 0.14)
    edge = r
  }
  s.wall(sand, f(edge), f(w), 0, 2.63)
  s.wall(sand, a, b, 2.63, height)
}
function storefront(s, a, b, n, entry = -1, height) {
  const pitch = (length(a, b) - 0.48) / n
  frontage(
    s,
    a,
    b,
    Array.from({ length: n }, (_, i) => [
      0.24 + pitch * (i + 0.5),
      pitch - 0.06,
      i === entry ? door : fixedLight,
    ]),
    height,
  )
}
const exits = new Map([
  [main[20], [[1.66, 1.15, serviceDoor]]],
  [main[30], [[1, 1.61, door]]],
  [main[32], [[0.7, 1.14, serviceDoor]]],
  [main[57], [[5.25, 2.13, door]]],
  [west[8], [[1.78, 1.81, door]]],
  [west[12], [[4.67, 1.16, serviceDoor]]],
  [west[15], [[2.57, 1.2, serviceDoor]]],
  [west[18], [[3.5, 1.15, serviceDoor]]],
  [west[20], [[1.3, 1.16, serviceDoor]]],
  [
    west[22],
    [
      [1.6, 1.23, serviceDoor],
      [6.52, 1.21, serviceDoor],
      [12.36, 1.95, fixedLight],
      [16, 1.95, fixedLight],
      [19.65, 1.95, fixedLight],
      [23.3, 1.95, fixedLight],
    ],
  ],
  [west[23], [[1.9, 2.2, door]]],
])
function gradeWall(s, a, b, i, grade, style, tone) {
  if (exits.has(a)) return frontage(s, a, b, exits.get(a))
  if (grade === main) {
    if (a === eastLobby[2]) return storefront(s, a, b, 3, 1)
    if (a === eastLobby[5]) return storefront(s, a, b, 4)
    if (a === eastLobby[0] || a === eastLobby[4]) return storefront(s, a, b, 2)
  } else if (i === 29) return storefront(s, a, b, 7, 3)
  if (style) return bay(s, a, b, style, tone, 0, soffit, 0)
  s.wall(tone, a, b, 0, soffit)
}

// A continuous wall just behind the glass casts the shadow of each bank.
// This lets the renderer cull the individual reveals on the far side of
// the building without losing their shade on the surrounding paths.
function backing(s, a, b, bottom, top) {
  const f = axis(a, b)
  const left = f(0.15, -0.16)
  const right = f(length(a, b) - 0.15, -0.16)
  s.wall(shade, a, left, bottom, top)
  s.wall(shade, left, right, bottom, top)
  s.wall(shade, right, b, bottom, top)
  if (bottom > 0) s.flat(shade, [a, left, right, b], bottom + 0.005, true)
}

export function shell(s, bays) {
  for (const [grade, upper, height, count, design] of [
    [main, upperMain, highRoof, 6, high],
    [west, upperWest, lowRoof, 4, low],
  ]) {
    function finish(i, level) {
      if (upper === upperMain && i >= 1 && i <= 7) return lounge
      if ((upper === upperMain ? [18, 49, 23, 54] : [15, 20]).includes(i)) return projection
      if (design[i] === 'pair' || length(upper[i], upper[(i + 1) % upper.length]) < 2.7) return sand
      return level >= count - 2 ? cream : 0xeee5da
    }
    s.sides(grade, (a, b, i) => {
      const j = upper.indexOf(a)
      if (design[j]) backing(s, a, b, 0, soffit)
      gradeWall(design[j] ? bays : s, a, b, i, grade, design[j], j < 0 ? sand : finish(j, 0))
    })
    s.sides(upper, (a, b, i) => {
      const style = design[i]
      if (upper === upperWest && i >= 29 && i <= 48) {
        const f = axis(a, b)
        s.wall(coping, f(0, 0.01), f(length(a, b), 0.01), soffit - 0.009, soffit + 0.17)
      }
      const arc = upper === upperMain && i >= 1 && i <= 7
      const top = height + (arc ? 0.91 : 0)
      if (!style) s.wall(finish(i, 1), a, b, soffit, top - 0.16)
      else {
        backing(s, a, b, soffit, top)
        for (let level = 1; level < count; level++) {
          const start = soffit + (level - 1) * 3.14
          const end = level === count - 1 ? top - 0.16 : start + 3.14
          bay(bays, a, b, style, finish(i, level), start, end, level)
        }
      }
      s.wall(coping, a, b, top - 0.16, top)
    })
    s.flat(0x999993, upper, height)
    s.flat(0xddd9d4, upper, soffit, true)
  }
  s.sides(porchBack, (a, b, i) => {
    if (i === 0) storefront(s, a, b, 3, 1, 3.25)
    else if (i === 2) storefront(s, a, b, 1, 0, 3.25)
    else s.wall(sand, a, b, 0, 3.25)
  })
}

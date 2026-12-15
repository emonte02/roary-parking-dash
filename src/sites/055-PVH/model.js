import { box, label } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { elevations } from './elevations.js'
import { rect } from '../../plan-ring.js'
import {
  west,
  east,
  lounge,
  westRoof,
  eastRoof,
  piers,
  forks,
  enclosed,
  stairs,
  screens,
  decks,
} from './plan.js'

const cream = 0xfff1db,
  coping = 0xf8f7ef,
  stone = 0xb48660,
  sand = 0xe7c397
const metal = 0xb9c5c2,
  dark = 0x36424c,
  white = 0xfffdf5,
  half = Math.PI / 2
const slab = 4.34
const risers = [rect(765.45, 824.65, 780.35, 829.75), rect(801.75, 824.65, 816.75, 829.75)]

function rectangle(root, [[x, z], [a, b], [u, v]], lo, hi, color) {
  box(
    root,
    color,
    (x + u) / 2,
    (lo + hi) / 2,
    (z + v) / 2,
    Math.hypot(u - a, v - b),
    hi - lo,
    Math.hypot(a - x, b - z),
  ).rotation.y = Math.atan2(a - x, b - z)
}
function towers(root) {
  for (const ring of [westRoof, eastRoof]) {
    mass(root, ring, slab, 4.83, 0x926e55)
    mass(root, ring, 4.83, 21.18, cream)
    mass(root, ring, 21.18, 21.2, 0xd5d6d1)
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i],
        [u, v] = ring[(i + 1) % ring.length]
      box(
        root,
        coping,
        (x + u) / 2,
        21.25,
        (z + v) / 2,
        Math.hypot(u - x, v - z) + 0.14,
        0.19,
        0.22,
      ).rotation.y = Math.atan2(z - v, u - x)
    }
  }
  for (const [i, ring] of risers.entries()) {
    const high = i ? 24.16 : 24.13
    mass(root, ring, 21.18, high - 0.15, 0xeadbc8)
    mass(root, ring, high - 0.15, high, metal)
  }
  // Shallow soffit panels are physical boxes so the elevated foot camera
  // pulls in before it reaches a cantilever, including along the bends.
  for (const panel of [
    west.pad(-7.12, 3.2, 7.12, 63),
    east.pad(-7.12, 2.95, 7.12, 54.45),
    rect(765.62, 791.2, 780.18, 843.97),
    rect(801.92, 794.2, 816.55, 870.55),
    rect(816.55, 856.12, 865.87, 870.55),
  ])
    rectangle(root, panel, slab - 0.025, slab + 0.15, 0xc3ae94)
  for (const arm of [west, east]) {
    for (const d of [12, 27, 42]) {
      for (const u of [-1.9, 1.9]) {
        const [x, z] = arm.at(u, d)
        box(root, 0x909591, x, 21.38, z, 0.68, 0.36, 1.22).rotation.y = arm.a
      }
    }
  }
  for (const wall of enclosed) mass(root, wall, -0.06, slab, stone)
  for (const pier of piers) rectangle(root, pier, 0, slab, sand)
  for (const x of [834.6, 856.3]) {
    const z = 863.35
    const length = 12.9
    box(root, 0x827566, x, 21.23, z, length, 0.17, 0.45)
  }
}

// Curtain walls have a recessed silver frame, kick plate and daylight strip.
// The closer ground-floor doors use the same framing as the corner pavilion.
function glass(root, skin, x, z, yaw, width, low, high, lights, door = false, sign) {
  const g = face(root, x, z, yaw),
    h = high - low
  skin.curtain(x, z, yaw, width, low, high, lights, sign)
  for (let j = 0; j <= lights; j += door ? 1 : 2)
    box(g, metal, width * (j / lights - 0.5), low + h / 2, 0.09, 0.07, h, 0.115)
  for (const y of [low + 0.09, high - 0.95, high - 0.04]) box(g, metal, 0, y, 0.09, width, 0.086, 0.115)
  if (!door) return
  for (const side of [-1, 1]) {
    box(g, dark, side * 1.07, 1.26, 0.125, 0.095, 2.52, 0.15)
    box(g, white, side * 0.16, 1.04, 0.23, 0.045, 0.56, 0.045)
    box(g, metal, side * 0.52, 0.15, 0.14, 1, 0.22, 0.12)
  }
  box(g, dark, 0, 2.55, 0.13, 2.21, 0.13, 0.15)
  box(g, 0x403932, 0, 0.066, 0.57, 2.55, 0.045, 1.08)
}
function doors(root, skin) {
  for (const [x, z, dir] of [
    [779.8, 823, 1],
    [803.42, 824, -1],
  ]) {
    glass(root, skin, x, z, dir * half, 6.3, 0.05, 4.13, 6, true, dir > 0 ? 0 : 1)
    const g = face(root, x, z, dir * half)
    box(g, 0x594a3d, 0, 3.54, 0.53, 6.65, 0.16, 1.24)
    box(g, 0xd9d2c1, 0, 3.57, 1.14, 6.73, 0.21, 0.1)
    box(g, 0x263447, 0, 2.94, 0.13, 3.65, 0.55, 0.21)
  }
  for (const [x, z, dir] of [
    [780.2, 827.2, 1],
    [801.9, 827.2, -1],
    [816.6, 827.2, 1],
    [765.6, 827.2, -1],
  ]) {
    const core = face(root, x, z, dir * half)
    for (const s of [-1, 1]) box(core, coping, s * 1.86, 14.18, 0.25, 0.37, 19.64, 0.56)
    box(core, coping, 0, 23.6, 0.2, 4.12, 0.8, 0.59)
  }
  // The upper room facing the stadium projects past the adjacent ribbon.
  const bay = face(root, 810.1, 870.6)
  for (const s of [-1, 1]) box(bay, metal, s * 4.52, 12.81, 0.39, 0.19, 9.98, 0.86)
  for (const y of [7.92, 17.72]) box(bay, metal, 0, y, 0.39, 9.24, 0.16, 0.86)
  glass(root, skin, 774.5, 840.05, 0, 4.2, 0.05, 3.99, 4, true)
  glass(root, skin, 767.6, 816, -half, 4.2, 0.05, 4.12, 4, true)
  glass(root, skin, 805.45, 803, -half, 21.1, 0.08, 4.23, 16)
  glass(root, skin, 805.3, 851, -half, 32.7, 0.06, 4.3, 26)
  glass(root, skin, 810.25, 867.6, 0, 9.85, 0.06, 4.3, 8)
  glass(root, skin, 815.2, 851, half, 31, 0.06, 4.3, 24)
  glass(root, skin, 810.3, 834.2, Math.PI, 5.25, 0.06, 4.3, 5)
  glass(root, skin, 865.5, 863, half, 3, 0.06, 3.7, 3)
  glass(root, skin, 861.2, 863, -half, 3.9, 0.06, 3.8, 4, true)
  for (const [arm, side, d, width] of [
    [west, 1, 14.1, 19],
    [east, -1, 8.8, 10],
  ]) {
    const u = side === 1 ? 6.65 : -5.8
    glass(root, skin, ...arm.at(u, d), arm.a + side * half, width, 0.06, 4.24, Math.round(width / 1.35))
    glass(root, skin, ...arm.at(0.5, side === 1 ? 24.7 : 14.3), arm.a, 6.3, 0.05, 4, 6, true)
  }
}

function greatRoom(root, skin) {
  // Double-height glass box projecting beyond the short southwest return.
  const g = face(root, lounge.x, lounge.z, lounge.a)
  const low = 7.2,
    high = 14.02
  box(g, coping, 0, low + 0.24, 14.2, 13.8, 0.48, 22.4)
  box(g, 0x264049, 0, 10.85, 15, 12.6, 6.4, 18.75)
  skin.curtain(...lounge.at(0, 24.38), lounge.a, 12.65, 7.65, 14.04, 8)
  for (const side of [-1, 1])
    skin.curtain(...lounge.at(side * 6.3, 15.38), lounge.a + side * half, 18, 7.65, 14.04, 12)
  for (const side of [-1, 1]) {
    for (const sign of [-1, 1]) {
      const leg = box(g, white, side * 4.25, 3.6, 20.48 + sign * 0.99, 1.13, 7.48, 0.79)
      leg.rotation.x = sign * Math.atan2(1.98, 7.2)
    }
  }
  for (const foot of forks) rectangle(root, foot, 0, 0.48, white)
  const truss = (x, z, yaw, w, n) => {
    const p = face(g, x, z, yaw)
    const pitch = w / n
    for (let i = 0; i <= n; i++) {
      const u = -w / 2 + i * pitch
      box(p, white, u, 10.91, 0.27, 0.19, 6.56, 0.23)
      if (i === n) break
      box(p, metal, u + pitch / 2, 10.87, 0.08, 0.07, 6.52, 0.09)
      box(p, white, u + pitch / 2, 10.92, 0.26, 0.145, Math.hypot(pitch, 5.5), 0.15).rotation.z =
        (i % 2 ? 1 : -1) * Math.atan2(pitch, 5.5)
    }
    for (const y of [7.75, 10.04, 12.88, 13.91]) box(p, y > 12 ? white : metal, 0, y, 0.08, w, 0.105, 0.17)
  }
  truss(0, 24.4, 0, 12.68, 4)
  for (const side of [-1, 1]) truss(side * 6.32, 15.4, side * half, 18, 6)
  box(g, coping, 0, high + 0.13, 12.7, 13.82, 0.34, 19.4)
  box(g, white, 0, high + 0.64, 24.32, 13.82, 0.34, 4.32).rotation.x = -0.23
  box(g, metal, 0, high + 1.13, 26.4, 13.88, 0.34, 0.17)
  for (const d of [11, 16, 21, 24])
    for (const u of [-5.55, 0, 5.55]) box(g, 0xfff4d3, u, 7.19, d, 0.25, 0.05, 0.25)
  for (const x of [-6.26, -3.15, 0, 3.15, 6.26]) box(g, white, x, 14.22, 24.62, 0.17, 1.04, 0.22)
}

function garageBase(root) {
  for (const ring of stairs) mass(root, ring, 0, decks.soffit, cream)
  // Short perimeter walls bound parked bays. Gaps connect the two courts,
  // east walk and north service lane. Keep every slab above the cut line.
  for (const ring of screens) mass(root, ring, 0, 0.96, stone)
  for (const x of [817.6, 854.6])
    for (let i = 0; i < 21; i++) {
      const z = 744.95 + i * 3.55
      box(root, sand, x, 1.96, z, 0.45, 2.18, 0.48)
    }
  for (const [x, z] of [
    [decks.gate[0] - 0.24, decks.north + 0.24],
    [decks.gate[1] + 0.24, decks.north + 0.24],
    [823.3, 828.35],
    [826.3, 828.35],
    [845.15, 828.35],
    [848.05, 828.35],
  ])
    box(root, sand, x, 1.52, z, 0.48, 3.06, 0.49)
  for (const z of [738.42, 828.36]) {
    const line =
      z < 800 ? [824, 827.7, 831.4, 835.1, 838.8, 853.8] : [818.8, 822, 828.35, 832, 835.65, 839.3, 842.95]
    for (const x of line) box(root, sand, x, 1.99, z, 0.58, 2.12, 0.48)
  }
  // Recesses at the stair bases and low sills between the screened bays.
  for (const [x, z, dir] of [
    [820.65, 738.2, -1],
    [850.95, 828.6, 1],
  ]) {
    const frame = face(root, x, z, dir < 0 ? Math.PI : 0)
    box(frame, 0x284953, 0, 1.5, 0.04, 2.04, 2.1, 0.12)
    box(frame, metal, 0, 1.5, 0.13, 0.08, 2.1, 0.065)
    box(frame, metal, 0, 1.21, 0.13, 2.04, 0.08, 0.065)
  }
  for (const x of [841, 849.6]) {
    box(root, 0xeeb724, x, 0.55, 737.93, 0.17, 1.1, 0.17)
    box(root, dark, x, 0.85, 737.93, 0.18, 0.14, 0.18)
  }
}

// The integration layer batches this group separately for the drive cutaway.
export function parkviewDeck(root) {
  const { left, right, north, south, soffit, top } = decks
  const slabRing = rect(left, north, right, south)
  mass(root, slabRing, soffit, 3.47, 0x544e49)
  mass(root, slabRing, 6.54, top - 0.06, 0x5c554c)
  mass(root, slabRing, top - 0.06, top, 0xc5c4be)
  mass(root, rect(836, 738.2, right, 758), top, 8.45, 0xd6d4cf)
  for (const [[x, z], , [u, v]] of stairs)
    mass(root, rect(x - 0.035, z - 0.035, u + 0.035, v + 0.035), soffit, 10.57, cream)
  const rail = (x, z, a, width, n, start = 0) => {
    const p = face(root, x, z, a)
    // Daylight continues through the top guard. Keep a continuous
    // narrow parapet above the intermediate openings on both returns.
    box(p, sand, 0, 3.665, 0, width, 1.23, 0.46)
    box(p, sand, 0, 6.47 + start, 0, width, 1.08, 0.46)
    box(p, sand, 0, 8.24 + start, 0, width, 0.31, 0.46)
    for (let i = 0; i <= n; i++)
      box(p, sand, width * (i / n - 0.5), 6.08 + start / 2, 0, 0.62, 4.09 + start, 0.455)
    box(p, 0x998063, 0, 5.87 + start, -0.08, width, 0.12, 0.52)
  }
  rail(854.6, 789.7, half, 63.4, 23)
  rail(854.6, 748.1, half, 19.8, 7, 1.49)
  rail(817.6, 785.3, -half, 86.6, 24)
  rail(832.85, 828.4, 0, 30.9, 11)
  rail(838.9, 738.4, Math.PI, 31.8, 10)
  box(root, 0xcfcabe, 836, 7.82, 786, 0.32, 0.26, 56)
  for (let i = 0; i <= 25; i++) box(root, 0xbcb9ab, 836, 7.34, 758 + 2.24 * i, 0.32, 0.78, 0.5)
  box(root, 0xe0ded6, 835.8, 5.53, 828.76, 13, 4.96, 0.3)
  box(root, metal, 835.8, 8.04, 828.76, 13.1, 0.13, 0.4)
  for (const x of [831.45, 835.8, 840.15]) box(root, 0xaba9a0, x, 5.55, 828.93, 0.046, 4.88, 0.04)
  // Legible punched screen openings along the long side and a solid
  // raised lip where the last run terminates over the north entrance.
  box(root, 0xc7c1ae, 845.33, 8.36, 738.41, 18.86, 1.77, 0.48)
  box(root, sand, 854.59, 5.07, 748.1, 0.46, 1.62, 19.8)
  for (const [x, z] of [
    [854.79, 823.25],
    [817.42, 740.61],
  ]) {
    const g = face(root, x, z, x > 830 ? half : -half)
    for (const y of [4.92, 8.42]) {
      box(g, dark, 0, y, 0.07, 1.16, 0.65, 0.14)
      for (const dy of [-0.23, 0, 0.23]) box(g, metal, 0, y + dy, 0.19, 1.22, 0.065, 0.19)
    }
  }
  for (const z of [739.91, 824.92]) {
    const n = z < 800
    const x = n ? 820.2 : 851.55
    box(root, metal, x, 10.62, z, n ? 5.85 : 6.72, 0.18, n ? 4.35 : 7.55)
    const g = face(root, x - 0.55, n ? 738.2 : 828.6, n ? Math.PI : 0)
    for (const y of [5.1, 8.68]) {
      box(g, 0x284952, 0, y, 0.06, 2.05, 2.14, 0.13)
      box(g, metal, 0, y, 0.15, 0.065, 2.14, 0.07)
      box(g, metal, 0, y - 0.19, 0.15, 2.05, 0.06, 0.07)
    }
  }
  box(root, 0x283749, 845.3, 3.69, 738.08, 7.7, 0.96, 0.21)
  label(root, 'PARKVIEW GARAGE', 845.3, 3.69, 737.96, 6.95, 0.78, Math.PI, null, '#fcfaf0')
}

function paving(root) {
  const walk = 0xdad1c1
  for (const pad of [
    rect(763, 790, 782, 845),
    rect(799.8, 790, 817.4, 871.5),
    rect(817.4, 854, 867, 871.5),
    rect(817.4, 828.6, 854.8, 831),
    rect(854.8, 738.2, 856.5, 831),
    rect(817.4, 742, 819.1, 744.7),
  ])
    mass(root, pad, -0.035, 0.058, walk)
  for (const pad of [west.pad(-8, 0, 8, 65.6), east.pad(-8, 0, 8, 54.5), lounge.pad(-7.3, 6, 7.3, 27.8)])
    rectangle(root, pad, -0.035, 0.067, walk)
}
function gardens(root, plant) {
  // The shared court carries the second row of palms. Leave the garage
  // exits and the path running immediately behind this border unobstructed.
  for (const [l, r] of [
    [817.52, 823.07],
    [826.38, 845.08],
    [848.05, 854.8],
  ]) {
    mass(root, rect(l, 828.77, r, 830.47), 0.04, 0.092, 0x66553b)
    for (let x = l + 0.52; x < r; x += 1.16) plant(x % 3 > 2 ? 3 : 2, x, 830.04, 0.83 + 0.14 * Math.sin(x))
  }
  for (const x of [819.12, 822.34, 828.15, 831.58, 835.07, 838.65, 842.23, 849.45, 853.08])
    plant(0, x, 829.65, 5.65 + 0.42 * Math.sin(x))
  for (const [a, b] of [
    [738.28, 817.96],
    [820.72, 830.46],
  ]) {
    mass(root, rect(854.87, a, 856.5, b), 0.04, 0.093, 0x705c40)
    for (let z = a + 0.8; z < b; z += 1.6) plant(z % 4 > 2 ? 2 : 3, 855.38, z, 0.92 + 0.14 * Math.cos(z))
  }
  for (const [x, z, w, d] of [
    [781, 815.8, 1.45, 5.65],
    [800.96, 844, 1.72, 7.8],
    [766.16, 821.52, 1.38, 4.17],
  ]) {
    box(root, 0x78634c, x, 0.067, z, w, 0.056, d)
    for (let n = -d / 2 + 0.5; n < d / 2; n += 0.98) plant(2, x, z + n, 0.91 + 0.15 * Math.sin(n))
  }
  // Crescent of low planting along the preserve side of the projection.
  rectangle(root, lounge.pad(-7.19, 13, -5.88, 26), 0.05, 0.097, 0x6b563d)
  for (let i = 0; i < 12; i++)
    plant(i % 3 === 1 ? 3 : 2, ...lounge.at(-6.5, 13.42 + i * 1.07), 0.86 + 0.26 * Math.cos(i))
}

export function parkviewHall(root, plant) {
  towers(root)
  const skin = elevations(root)
  greatRoom(root, skin)
  garageBase(root)
  paving(root)
  doors(root, skin)
  skin.upper()
  skin.install()
  gardens(root, plant)
}

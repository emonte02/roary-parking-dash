import { Color } from 'three'
import { box, group } from '../../art.js'
import { at, yaw, studio, tower, entry, exit, westDoors } from './plan.js'
import {
  panels,
  concrete,
  hopper,
  light,
  wire,
  truss,
  door,
  steel,
  ribs,
  grid,
  high,
  sign,
} from './panels.js'

const white = 0xffffff,
  block = 0xd9e7eb,
  band = 0xf7fcf5,
  base = 0xe5efed,
  lip = 0xb5bfbe,
  reveal = 0x727f85

// Reflected light from the lot lifts the cool whites on the shaded east
// elevation. Keep the north glazing and the sunlit west wall independent.
const bounced = new Color()
const { width, depth, deck, parapet } = studio
const { east, front, back, shoulder, peak } = tower

// Distance along a facade, height and distance into the wall. The same
// returns form real shadow pockets at the entry and behind the high sashes.
function elevation({ face }, x, z, dx, dz, reverse = false) {
  const p = (u, y, inset = 0) => [x + dx * u - dz * inset, y, z + dz * u + dx * inset]
  function wall(a, b, low, high, color, pattern, inset = 0) {
    if (reverse) [a, b] = [b, a]
    if (reverse && dz && [block, base, band].includes(color))
      color = bounced.setHex(color).multiplyScalar(1.57)
    face(color, p(a, low, inset), p(b, low, inset), p(b, high, inset), p(a, high, inset), pattern)
  }
  function opening(a, b, low, high, inset, pattern, sill = inset) {
    if (reverse) [a, b] = [b, a]
    face(white, p(a, low, sill), p(b, low, sill), p(b, high, inset), p(a, high, inset), pattern)
    for (const u of [a, b]) face(lip, p(u, low), p(u, low, sill), p(u, high, inset), p(u, high))
    face(base, p(a, low), p(b, low), p(b, low, sill), p(a, low, sill))
    face(reveal, p(a, high), p(b, high), p(b, high, inset), p(a, high, inset))
  }
  return { wall, opening }
}

function lantern(p, skin) {
  const { x, width: span, recess } = entry
  const a = x - span / 2,
    b = x + span / 2
  const north = elevation(skin, 0, front, 1, 0, true),
    lot = elevation(skin, east, 0, 0, 1, true)
  north.opening(a, b, 0.055, 2.29, recess, door)
  // Metal jamb, transom and the broad push rail inside the north return.
  north.wall(a, b, 2.16, 2.29, lip, undefined, recess - 0.025)
  north.wall(a + 0.09, a + 0.14, 0.11, 2.16, lip, undefined, recess - 0.025)
  north.wall(b - 0.14, b - 0.09, 0.11, 2.16, lip, undefined, recess - 0.025)
  north.wall(width, a, 0, 2.29, block, concrete)
  north.wall(b, east, 0, 2.29, block, concrete)
  north.wall(width, east, 2.29, 2.77, block)
  lot.wall(front, back, 0, 2.77, block, concrete)
  for (const [f, start, end] of [
    [north, width, east],
    [lot, front, back],
  ]) {
    const middle = (start + end) / 2
    f.wall(start, middle - 0.46, 2.77, 4.38, block)
    f.wall(middle + 0.46, end, 2.77, 4.38, block)
    f.opening(middle - 0.46, middle + 0.46, 2.77, 4.38, 0.08, hopper, -0.12)
    f.wall(start, end, 4.38, shoulder, block)
    f.wall(middle - 0.48, middle + 0.48, 2.735, 2.78, lip, undefined, -0.025)
  }
  elevation(skin, 0, back, 1, 0).wall(width, east, 0, shoulder, block)
  elevation(skin, width, 0, 0, 1).wall(front, back, 0, shoulder, block)
  const cx = (width + east) / 2,
    cz = (front + back) / 2
  box(p, lip, cx, shoulder - 0.035, cz, east - width + 0.08, 0.07, back - front + 0.08)
  // Ribbed light well and four sloping lights seen above the parapet.
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]
  const rim = (i, y) => [cx + 1.13 * corners[i][0], y, cz + 1.13 * corners[i][1]]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    skin.face(0xf3f6f6, rim(i, shoulder), rim(j, shoulder), rim(j, 5.63), rim(i, 5.63), light)
    skin.face(i % 2 ? 0xf4f6ed : 0xc8d8e0, rim(i, 5.63), rim(j, 5.63), [cx, peak, cz])
    const [x, , z] = rim(i, 5.63)
    const [u, , v] = rim(j, 5.63)
    skin.face(
      0x424d57,
      rim(i, 5.67),
      [x + (u - x) * 0.036, 5.67, z + (v - z) * 0.036],
      [cx, peak + 0.016, cz],
    )
    skin.face(reveal, rim(i, 5.6), rim(j, 5.6), rim(j, 5.65), rim(i, 5.65))
  }
}

function workshop(p, skin) {
  const north = elevation(skin, 0, 0, 1, 0, true)
  const l = exit.x - exit.width / 2,
    r = exit.x + exit.width / 2
  // The clerestory drops to a full grid at the Lot 7 end.
  // Westward pane subdivisions beyond the photographed bays are estimates.
  const corner = 32.85
  north.wall(0, l, 0, 1.39, base)
  north.wall(r, width, 0, 1.39, base)
  north.wall(0, l, 1.39, 2.24, band)
  north.wall(r, corner, 1.39, 2.24, band)
  north.opening(l, r, 0.055, 2.24, exit.recess, steel)
  north.wall(0, 17.45, 2.24, 3.05, band)
  for (const a of [17.45, 22.55, 27.65]) {
    north.opening(a, a + 4.1, 2.24, 3.05, 0.145, high)
    north.wall(a + 4.1, a + 5.1, 2.24, 3.05, band)
  }
  north.wall(32.75, corner, 2.24, 3.05, band)
  north.opening(corner, 35.63, 1.39, 3.05, 0.145, grid)
  north.wall(35.63, width, 1.39, 3.05, band)
  north.wall(0, width, 3.05, parapet, block)
  north.wall(0, width, 3.03, 3.065, lip, undefined, -0.015)
  const west = elevation(skin, 0, 0, 0, 1)
  let edge = 0
  for (const { z, width: span, recess } of westDoors) {
    const a = z - span / 2,
      b = z + span / 2
    west.wall(edge, a, 0, 2.2, base)
    if (span > 1.5) {
      const mid = (a + b) / 2
      west.opening(mid, b, 0.055, 2.2, -recess, steel)
      west.opening(mid, a, 0.055, 2.2, -recess, steel)
      west.wall(mid - 0.02, mid + 0.02, 0.06, 2.19, reveal, undefined, -recess + 0.025)
    } else west.opening(a, b, 0.055, 2.2, -recess, steel)
    edge = b
  }
  west.wall(edge, depth, 0, 2.2, base)
  west.wall(0, depth, 2.2, parapet, block)
  elevation(skin, 0, depth, 1, 0).wall(0, width, 0, parapet, 0x929997)
  const lot = elevation(skin, width, 0, 0, 1, true)
  lot.wall(0, front, 0, 1.39, base, concrete)
  lot.wall(0, front, 1.39, 3.05, band, undefined, 0.065)
  lot.wall(0, front, 3.05, parapet, block, concrete)
  for (const y of [1.39, 3.05])
    box(p, y === 1.39 ? band : lip, width - 0.03, y, front / 2, 0.115, 0.045, front)
  // Recess returns and a small wall fixture on the otherwise blank belt.
  for (const z of [0, front]) elevation(skin, 0, z, 1, 0).wall(width - 0.07, width, 1.39, 3.05, lip)
  box(p, 0x5f605d, width + 0.02, 1.76, 8.08, 0.195, 0.22, 0.18)
  lot.wall(8.01, 8.15, 1.75, 1.83, 0xf4e6d4, undefined, -0.12)
  skin.flat(0x908e85, 0, 0, width, depth, deck)
  for (const z of [0.07, depth - 0.07])
    box(p, lip, width / 2, (deck + parapet) / 2, z, width + 0.07, parapet - deck, 0.17)
  for (const x of [0.07, width - 0.07])
    box(p, lip, x, (deck + parapet) / 2, depth / 2, 0.17, parapet - deck, depth)
}

function yard(p, skin) {
  // The posts and closed gates are inset from the low eave over the two
  // service aprons. Keep the approach clear to the fence, including the spur.
  const south = 21.06,
    fence = 20.05,
    edge = east - 0.41
  const level = (z) => 3.32 + 0.028 * (south - z)
  const roof = (x, u, z) =>
    skin.face(white, [x, 3.32, south], [u, 3.32, south], [u, level(z), z], [x, level(z), z], ribs)
  for (let j = 0; j < 3; j++) roof((j * width) / 3, ((j + 1) * width) / 3, depth)
  roof(width, east, back)
  // Give the camera a physical soffit behind the wire, even where its
  // sightline clears the fence and runs below the outer truss.
  for (const [x, u, z] of [
    [0, width, depth],
    [width, east, back],
  ]) {
    const mid = (south + z) / 2
    box(p, 0x858e92, (x + u) / 2, level(mid) - 0.052, mid, u - x, 0.08, south - z).rotation.x =
      Math.atan(0.028)
  }
  skin.barrier(0, south, east, south, 3.32, 2.87)
  function run(x, z, dx, dz, breaks) {
    const { wall } = elevation(skin, x, z, dx, dz)
    const a = breaks[0],
      b = breaks.at(-1)
    skin.barrier(x + a * dx, z + a * dz, x + b * dx, z + b * dz, 2.39)
    for (let i = 1; i < breaks.length; i++) {
      const l = breaks[i - 1],
        r = breaks[i]
      wall(l, r, 0.06, 2.39, white, wire)
      if (i % 2 === 1 || (dx && i === breaks.length - 1)) {
        const h = level(z + r * dz)
        box(p, 0x818e90, x + r * dx, h / 2, z + r * dz, 0.115, h, 0.115)
      }
    }
  }
  const bays = [0.32, 3.26, 4.95, 6.64, 9.83, 13, 16.2, 19.4, 22.6, 25.8, 29, 32.15, 33.83, 35.51, edge]
  run(0, fence, 1, 0, bays)
  run(0.32, 0, 0, 1, [depth, 13.47, 16.72, fence])
  run(edge, 0, 0, 1, [back, 14.75, 17.47, fence])
  const eave = elevation(skin, 0, south, 1, 0)
  for (let i = 0; i < 8; i++) eave.wall((east * i) / 8, (east * (i + 1)) / 8, 2.87, 3.32, white, truss)
  for (const x of [0, east]) {
    const start = x ? back : depth
    skin.barrier(x, start, x, south, level(start), 2.87)
    for (let j = 0; j < 2; j++) {
      const a = start + ((south - start) * j) / 2,
        b = (start + south) / 2 + ((south - start) * j) / 2
      skin.face(
        white,
        [x, level(a) - 0.45, a],
        [x, level(b) - 0.45, b],
        [x, level(b), b],
        [x, level(a), a],
        truss,
      )
    }
  }
  // Purlins visible behind the open truss, three exhausts above the sheets.
  for (const z of [12.2, 15.45, 18.7, fence])
    elevation(skin, 0, z, 1, 0).wall(0.25, edge, level(z) - 0.18, level(z), 0x727b80)
  for (const [x, z] of [
    [12.4, 13.7],
    [23.6, 18.8],
    [26.5, 18.8],
  ]) {
    const y = level(z)
    box(p, 0x878e90, x, y + 0.29, z, 0.42, 0.64, 0.42)
    box(p, 0xb3bbba, x, y + 0.64, z, 0.59, 0.095, 0.59)
  }
  skin.flat(0x999995, 0, depth, edge, fence, 0.059)
  for (const [x, end] of [
    [4.95, 24.48],
    [33.83, 20.76],
  ]) {
    skin.flat(0xc3bfb4, x - 1.64, fence, x + 1.64, end, 0.061)
    const gate = elevation(skin, 0, fence + 0.025, 1, 0)
    gate.wall(x - 0.07, x + 0.07, 0.08, 2.36, lip)
    gate.wall(x - 0.18, x + 0.18, 1.12, 1.21, reveal)
  }
}

function approaches(p, skin, plant) {
  // Extend the shared return at Lot 7 up to the recessed sill. Set the
  // low marker in grass on its east side, outside both approach lines.
  const paving = 0xe2dfd5
  skin.flat(paving, width, 5.9, 38.64, front + entry.recess, 0.063)
  for (const z of [6.65, 8.02, front - 0.1]) skin.flat(0xb6b5ac, width, z, 38.64, z + 0.019, 0.068)
  skin.flat(paving, exit.x - 0.87, -3.78, exit.x + 0.87, exit.recess, 0.061)
  skin.flat(paving, -2.37, -4.14, 0.24, 5.92, 0.062)
  box(p, 0x10294b, 40.15, 0.51, 3.25, 0.25, 0.9, 1.22)
  box(p, 0xd5b362, 40.15, 0.89, 3.25, 0.28, 0.18, 1.26)
  elevation(skin, 40.3, 0, 0, 1).wall(3.85, 2.65, 0.08, 0.98, white, sign)

  for (const [x, h] of [
    [0.35, 6.45],
    [4.95, 7.35],
    [13.8, 6.6],
    [19.34, 7.2],
    [27.6, 7.55],
  ])
    plant(0, ...at(x, -1.72), h)
  plant(0, ...at(39.86, 12.86), 3.72)
  // Keep the low fan clear of the straight walk from the named landing.
  plant(0, ...at(41.36, 5.66), 0.49)
}

export function ceramics(root, plant) {
  const [x, z] = at(0, 0)
  const p = group(root, x, 0, z)
  p.rotation.y = yaw
  const skin = panels()
  workshop(p, skin)
  lantern(p, skin)
  yard(p, skin)
  approaches(p, skin, plant)
  skin.install(p)
}

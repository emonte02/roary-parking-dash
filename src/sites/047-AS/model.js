import { Group, LOD } from 'three'
import { batch, box, labelPanel, mesh } from '../../art.js'
import { mass } from '../../core-art.js'
import { elevations } from './elevations.js'
import { AS, hedge, doorDepth, west, east, north, south, front, side, height, porch, stair } from './plan.js'

const wall = 0xecebed,
  aluminum = 0xbabec4,
  steel = 0x60676c
const red = 0xb02c3b,
  glass = 0x233242
const half = Math.PI / 2

function pad(p, color, x, z, u, v, y = 0.065) {
  mesh(p, labelPanel, color, (x + u) / 2, y, (z + v) / 2, u - x, v - z).rotation.x = -half
}

function block(p, trim) {
  mass(p, AS[0], 0, 3.46, wall)
  const w = east - west,
    d = south - north
  const x = (east + west) / 2,
    z = (north + south) / 2
  // Fill above each portal, leaving the taller opening at the service bay.
  box(p, wall, x, (height + 3.46) / 2, z, w, height - 3.46, d)
  box(p, glass, front, 2.805, north + doorDepth / 2, 2, 1.31, doorDepth)
  box(p, glass, east - doorDepth / 2, 2.805, side, doorDepth, 1.31, 1.3)
  box(p, aluminum, x, height - 0.055, z, w + 0.12, 0.11, d + 0.12)
  pad(p, 0x898782, west + 0.21, north + 0.21, east - 0.21, south - 0.21, height + 0.01)
  // Small service housings read from high driving views.
  box(trim, 0xa0988a, 419.5, 8.71, 947.36, 1.17, 0.56, 1.3)
  box(trim, aluminum, 419.5, 9.04, 947.36, 1.32, 0.1, 1.45)
  box(trim, steel, 436.6, 8.92, 951.05, 0.43, 1, 0.47)
  box(trim, aluminum, 436.6, 9.45, 951.05, 0.59, 0.09, 0.61)
}

function canopy(p, trim) {
  const { x, z, right, end, top } = porch
  box(p, red, (x + right) / 2, top - 0.07, (z + north) / 2, right - x, 0.14, north - z)
  box(p, red, (right + east) / 2, top - 0.07, (north + end) / 2, right - east, 0.14, end - north)
  // Standing seams over a deeper crimson fascia and exposed red purlins.
  pad(p, 0xcb8b73, x + 0.04, z + 0.04, right - 0.04, north, top + 0.009)
  pad(p, 0xcb8b73, east, north, right - 0.04, end - 0.04, top + 0.009)
  for (let j = 0; j < 25; j++) {
    const a = x + 0.28 + j * 0.48
    pad(p, 0xe0a08c, a, z + 0.04, a + 0.042, a > east ? end - 0.04 : north, top + 0.018)
  }
  box(trim, 0x8e2031, (x + right) / 2, 3.695, 944.65, right - x - 0.28, 0.205, 0.15)
  box(trim, 0x8e2031, 446, 3.695, 950.1, 0.15, 0.205, 10.76)
  for (let j = 0; j < 9; j++) box(trim, red, 444, 3.72, 945.2 + j * 1.24, 4.59, 0.155, 0.09)
  for (const a of [435.76, 440.7, 441.02, 445.68, 445.99]) box(p, red, a, 1.9, 944.65, 0.16, 3.8, 0.16)
  for (const b of [947.86, 951.82, 955.05, 955.35]) box(p, red, 446, 1.9, b, 0.16, 3.8, 0.16)
  // Paired uprights and single raking legs change direction at the corner.
  // The walking index uses the center of a tilted box. Small base plates
  // also index its foot, which can be 40 cm off that centerline.
  for (const [a, lean] of [
    [435.02, 0.18],
    [439.58, -0.21],
    [444.72, 0.21],
  ]) {
    box(p, red, a, 1.91, 944.65, 0.155, 3.88, 0.155).rotation.z = lean
    box(p, red, a + 1.84 * Math.tan(lean), 0.09, 944.65, 0.2, 0.18, 0.2)
  }
  for (const [b, lean] of [
    [948.39, -0.21],
    [953.29, -0.19],
    [953.44, 0.19],
  ]) {
    box(p, red, 446, 1.91, b, 0.155, 3.88, 0.155).rotation.x = lean
    box(p, red, 446, 0.09, b - 1.84 * Math.tan(lean), 0.2, 0.18, 0.2)
  }
}

function stairs(p, trim) {
  const { x, foot, tread, count, width, top, end } = stair
  const run = tread * count,
    mid = foot + run / 2,
    depth = end - foot - run
  box(p, steel, x, top - 0.09, end - depth / 2, width, 0.18, depth)
  box(p, steel, x, top / 2 - 0.09, mid, width, 0.18, Math.hypot(run, top)).rotation.x = -Math.atan2(top, run)
  for (let j = 0; j < count; j++)
    box(trim, aluminum, x, (top * (j + 1)) / count - 0.035, foot + (j + 0.5) * tread, width, 0.07, tread)
  for (const h of [0.49, 0.96]) {
    box(trim, steel, x, top + h, end - 0.05, width, 0.064, 0.064)
    box(trim, steel, x - width / 2, top + h, end - depth / 2, 0.064, 0.064, depth)
  }
  for (const a of [x - width / 2, x + width / 2]) {
    box(p, steel, a, top / 2 + 0.96, mid, 0.06, 0.06, Math.hypot(run, top)).rotation.x = -Math.atan2(top, run)
    box(p, steel, a, top / 2, end - 0.12, 0.085, top, 0.085)
    box(trim, steel, a, top + 0.48, end - 0.05, 0.065, 1, 0.065)
    box(trim, steel, a, top / 2 + 0.48, mid, 0.04, 0.04, Math.hypot(run, top)).rotation.x = -Math.atan2(
      top,
      run,
    )
    for (let j = 0; j <= 5; j++)
      box(trim, steel, a, (j * top) / 5 + 0.42, foot + (j * run) / 5, 0.05, 1.14, 0.05)
  }
}

// Picnic sets leave a through walk against the glass and a break on
// the door axis. The tabletop and both benches remain physical at grade.
function picnic(p, trim, z) {
  const x = 444.57,
    metal = 0x24303c
  box(p, metal, x, 0.8, z, 0.76, 0.075, 1.72)
  for (const s of [-1, 1]) {
    box(p, metal, x + s * 0.72, 0.455, z, 0.3, 0.076, 1.72)
    box(trim, metal, x, 0.39, z + s * 0.58, 0.09, 0.78, 0.09)
    box(trim, metal, x, 0.38, z + s * 0.58, 1.54, 0.088, 0.088)
  }
}

function grounds(p, trim, plant) {
  // Join the north walk at the loading spur and the east return on the
  // outside of the gravel. Shared paths and parking belong to the campus.
  pad(p, 0xa09b93, 428.5, 934.6, 446.3, north)
  pad(p, 0xd7d3c8, 421, 933.3, 425, 940.2)
  pad(p, 0xd7d3c8, 421, 940.2, 428.5, north + 0.22)
  pad(p, 0xbcb9b4, porch.x, porch.z, 446.3, north + doorDepth, 0.078)
  pad(p, 0xbcb9b4, east - doorDepth, north + doorDepth, 446.3, porch.end, 0.078)
  pad(p, 0xbbb9ac, 414.45, 941.9, 416.2, stair.foot)
  for (const z of [946.72, 951.64, 954.18]) picnic(p, trim, z)
  for (let j = 1; j <= 5; j++)
    pad(p, 0xaaa498, 421, 933.3 + j * 2.14, j < 4 ? 425 : 428.5, 933.326 + j * 2.14, 0.078)
  pad(p, 0x817d73, 441.36, 938.45, 442.28, 939.05, 0.079)
  pad(p, 0x464744, 441.58, 938.6, 442.06, 938.91, 0.086)
  for (const x of [417.85, 434.62, 439.8]) {
    pad(p, 0xb9b4a3, x - 1, south, x + 1, 956.99)
    box(trim, 0x97948a, x, 0.56, 956.05, 1.26, 1.12, 0.65)
    box(trim, steel, x, 1.145, 956.05, 1.08, 0.055, 0.48)
  }
  // Trimmed hedge along the service yard. Keep the stair foot open.
  box(p, 0x526532, hedge.x, 0.715, hedge.z, hedge.width, 1.43, hedge.length)
  for (let j = 0; j < 14; j++) plant(2, 413.74, 931.65 + j * 1.13, 1.89 + 0.09 * Math.sin(2.6 * j))
}

export function artStudio(root, plant) {
  const trim = new Group()
  block(root, trim)
  elevations(root, trim)
  canopy(root, trim)
  stairs(root, trim)
  grounds(root, trim, plant)
  // Keep the full silhouette, access and seating at distance. Subdivide
  // only the nearby metalwork, roof fittings and individual treads.
  batch(trim)
  const detail = new LOD()
  detail.position.set(429, 4, 950)
  trim.position.copy(detail.position).negate()
  detail.addLevel(trim, 0)
  detail.addLevel(new Group(), 75, 0.08)
  root.add(detail)
}

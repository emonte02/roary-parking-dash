import { cscPoint, site } from './csc-site.js'
import corridors from '../data/corridors.json' with { type: 'json' }
export { corridors }
import lanes from '../data/lanes.json' with { type: 'json' }
// Survey frame, north up. Convert digitizing coordinates to local ground metres once.
import roads from '../data/roads.json' with { type: 'json' }
import stalls from '../data/stalls.json' with { type: 'json' }
import labels from '../data/labels.json' with { type: 'json' }
import ways from '../data/ways.json' with { type: 'json' }
export { roads, stalls, labels, ways, lanes }
export const scale = 1.1898827960677423
// The two Green School buildings share a Navigate pin. Keep the west
// wing's existing map position available to both named arrival cameras.
export const sipa2 = [884, 551]
export const apartmentStops = [
  ['UAA', 'University Apartments · A', 1577 / scale, 389 / scale],
  ['UAB', 'University Apartments · B', 1650 / scale, 388 / scale],
  ['UAC', 'University Apartments · C', 1608 / scale, 411 / scale],
  ['UAD', 'University Apartments · D', 1621 / scale, 458 / scale],
  ['UAE', 'University Apartments · E', 1672 / scale, 462 / scale],
  ['UAK', 'University Apartments · K', 1556 / scale, 425 / scale],
  ['UAL', 'University Apartments · L', 1519 / scale, 465 / scale],
]
const shops = cscPoint(-26, -27)
export const namedPlaces = [
  ['CSCS', 'Campus Support Complex Shops', shops[0] / scale, shops[1] / scale],
  ...labels,
  ...apartmentStops,
  ['GH1', 'Greek Housing 1', 1589 / scale, 847 / scale],
  ['SPE', 'Jelke Learning Community', 1566 / scale, 879 / scale],
  ['LHN', 'Lakeview Hall North', 1105 / scale, 786 / scale],
  ['LHS', 'Lakeview Hall South', 1105 / scale, 844 / scale],
  ['SIPA2', 'School of International & Public Affairs II', sipa2[0] / scale, sipa2[1] / scale],
]
export const point = ([x, z]) => [x * scale, z * scale]
export const extent = [1620 * scale, 1200 * scale]
// Even/odd scan conversion preserves the median islands and individual lot aisles.
const columns = Math.ceil(extent[0] * 2),
  mask = new Uint8Array(columns * Math.ceil(extent[1] * 2))
for (const rings of roads) {
  const rows = new Map()
  for (const ring of rings) {
    let [x, z] = ring.at(-1)
    for (const [u, v] of ring) {
      for (let j = Math.ceil(2 * Math.min(z, v)); j < 2 * Math.max(z, v); j++) {
        if (!rows.has(j)) rows.set(j, [])
        rows.get(j).push(2 * (x + ((u - x) * (j * 0.5 - z)) / (v - z)))
      }
      x = u
      z = v
    }
  }
  for (const [j, hits] of rows) {
    hits.sort((a, b) => a - b)
    for (let i = 1; i < hits.length; i += 2)
      mask.fill(1, j * columns + Math.ceil(hits[i - 1]), j * columns + Math.ceil(hits[i]))
  }
}
export function onStreet(x, z) {
  return (
    x >= 0 &&
    x < extent[0] &&
    z >= 0 &&
    z < extent[1] &&
    mask[Math.round(z * 2) * columns + Math.round(x * 2)] === 1
  )
}
// Check a whole footprint against the same half-metre grid used for driving.
// The extra half cell covers the rounding of both the root and the curb.
export function clearVerge(x, z, radius) {
  const ix = Math.round(x * 2),
    iz = Math.round(z * 2),
    r = Math.ceil(radius * 2) + 1
  const left = Math.max(0, ix - r),
    right = Math.min(columns - 1, ix + r)
  if (left > right) return true
  for (let row = Math.max(0, iz - r); row <= Math.min(iz + r, mask.length / columns - 1); row++) {
    for (let i = row * columns + left; i <= row * columns + right; i++) if (mask[i]) return false
  }
  return true
}
// Shared positions for the north gate and PG6 skybridge clearance checks.
export const northGate = { x: 941.5, z: 116, piers: [-14, 0, 14] }
export const bridgePiers = [199, 231].flatMap((z) => [
  [1155.44, z],
  [1158.56, z],
])
export const circles = [
  [793.5, 204],
  [1299, 184],
  [1304, 675],
].map(point)
// Guide coordinates use the original digitizing grid. Derive this stop
// from the local drive aisle so it moves with the registered site.
const [arrivalX, arrivalZ] = cscPoint(67.7, 33.12)
const [eyeX, eyeZ] = cscPoint(35.8, 39.72)
const [aimX, aimZ] = cscPoint(31.3, 18.87)
// Guide cameras look at building fronts. Starting points stay on public roadways.
export const areas = [
  ['Lot 9 · University Dr', 631, 210, 0, [593, 48, 305, 647, 0, 236], 'Lot9'],
  ['Pitbull Stadium', 526, 795, 1.65, [594, 86, 728, 644, 8, 844], 'PBST'],
  ['Frost Art Museum', 1122, 679, 1.57, [995, 14, 706, 1038, 8, 727], 'PPFAM'],
  ['Arena & PG3', 441.6, 383.6, 2.12, [685 / scale, 5.8, 502 / scale, 640 / scale, 6.6, 510 / scale], 'OBCC'],
  ['The Wertheim', 1052, 771, 2.04, [1264.4 / scale, 9, 941.3 / scale, 1290 / scale, 5, 995 / scale], 'WPAC'],
  ['Graham Center', 1228, 461, 0, [1069, 4, 588, 1069, 7.5, 562], 'GC'],
  ['Nature Preserve', 625, 599, 0.96, [638, 61, 748, 549, 6, 687], 'Preserve'],
  [
    'CSC · Lot 26',
    arrivalX / scale,
    arrivalZ / scale,
    -Math.PI / 2 + site.angle,
    [eyeX / scale, 2.3, eyeZ / scale, aimX / scale, 8.1, aimZ / scale],
    'CSC',
  ],
  ['Tamiami Hall', 855, 829, 1.59, [828, 20, 878, 829, 14, 811], 'TAM'],
  ['Green Library', 930, 391, -Math.PI / 2, [919, 6, 428.6, 958, 17, 428.6], 'GL'],
  ['Student Success', 1254, 523, 0.8, [1149, 12, 581, 1179, 9, 548], 'SASC'],
  ['Tech Station', 865, 205, 1.69, [929, 15, 213, 937, 12, 158], 'PG6'],
  ['FIU main entrance', 784, 72, -0.014, [792.5, 5.1, 58, 791, 6.03, 100], 'GATE'],
].map(([name, x, z, angle, view, code]) => ({
  name,
  x: x * scale,
  z: z * scale,
  angle,
  code,
  view: view.map((v, i) => (i % 3 === 1 ? v : v * scale)),
}))
export const north = [
  [668, 189],
  [704, 199],
  [750, 209],
  [769, 210],
  [780, 216],
  [794, 222],
  [806, 216],
  [819, 203],
  [846, 203],
  [858, 205],
  [878, 202.6],
  [915, 194],
  [929, 189],
  [974, 182],
  [1002, 181],
  [1046, 180],
  [1116, 183],
  [1176, 183],
  [1256, 183],
].map(point)
export const west = [
  [176, 476],
  [241, 475],
  [322, 474],
  [352, 474],
  [372, 465],
  [384, 452],
  [399, 419],
  [415, 398],
  [448, 378],
].map(point)

// Ambient traffic uses the same two-way centerlines as the lane markings.
export const traffic = lanes
  .filter(
    ([name, count, oneWay, , path]) =>
      name &&
      count === 2 &&
      !oneWay &&
      path.reduce(
        (length, [x, z], i) => (i ? length + Math.hypot(x - path[i - 1][0], z - path[i - 1][1]) : length),
        0,
      ) > 210,
  )
  .map(([, , , , path]) => path)

// Index nearby road segments once. While coasting, look a few metres ahead
// along the lane. Steering, reversing and driving through lots stay manual.
const roadTiles = new Map()
const tileAt = (x, z) => Math.floor(x / 32) * 1000 + Math.floor(z / 32)
// The driving lines follow the same tapers as the paint. A striped median
// isn't a spare lane, even on three-lane survey sections.
export const driveSegments = []
for (const [name, oneway, path] of corridors) {
  for (let j = 1; j < path.length; j++) {
    const [x, z] = path[j - 1],
      [u, v] = path[j],
      length = Math.hypot(u - x, v - z)
    if (length < 0.05) continue
    const edge = (path[j - 1][2] + path[j][2]) / 2
    const median = (path[j - 1][3] + path[j][3]) / 2
    const width = edge + 1.06
    const offsets = []
    if (oneway) {
      const count = Math.round(edge / 1.59)
      for (let k = 0; k < count; k++) offsets.push((k - (count - 1) / 2) * 3.18)
    } else {
      const count = Math.max(1, Math.round((edge - median) / 3.18))
      for (let k = 0; k < count; k++) {
        const offset = median + ((k + 0.5) / count) * (edge - median)
        offsets.push(offset, -offset)
      }
    }
    const segment = { name, x, z, dx: (u - x) / length, dz: (v - z) / length, length, width, offsets, oneway }
    driveSegments.push(segment)
    if (!name || name.startsWith('PG')) continue
    for (
      let i = Math.floor((Math.min(x, u) - width) / 32);
      i <= Math.floor((Math.max(x, u) + width) / 32);
      i++
    )
      for (
        let k = Math.floor((Math.min(z, v) - width) / 32);
        k <= Math.floor((Math.max(z, v) + width) / 32);
        k++
      ) {
        const key = i * 1000 + k
        if (!roadTiles.has(key)) roadTiles.set(key, [])
        roadTiles.get(key).push(segment)
      }
  }
}

// Prefer the road matching the driver's heading when two streets overlap.
export function streetAt({ x, z, angle }) {
  const roads = roadTiles.get(tileAt(x, z))
  if (!roads) return ''
  let best = Infinity,
    name = ''
  const vx = Math.sin(angle),
    vz = Math.cos(angle)
  for (const s of roads) {
    const a = x - s.x,
      b = z - s.z
    const t = Math.max(0, Math.min(s.length, a * s.dx + b * s.dz))
    const d = (a - t * s.dx) ** 2 + (b - t * s.dz) ** 2
    if (d > s.width ** 2) continue
    const rating = d + 16 * (1 - Math.abs(s.dx * vx + s.dz * vz))
    if (rating < best) {
      best = rating
      name = s.name
    }
  }
  return name
    .replace('Southwest ', 'SW ')
    .replace(' Avenue', ' Ave')
    .replace(' Street', ' St')
    .replace(' Drive', ' Dr')
    .replace('East Campus Circle', 'E Campus Cir')
}

export function coastAngle(p, dt) {
  const vx = Math.sin(p.angle),
    vz = Math.cos(p.angle)
  const x = p.x + vx * 5,
    z = p.z + vz * 5
  let best = Infinity,
    turn = 0
  const nearby = roadTiles.get(tileAt(x, z))
  if (!nearby) return p.angle
  for (const s of nearby) {
    const dot = s.dx * vx + s.dz * vz,
      sign = dot < 0 ? -1 : 1
    if (Math.abs(dot) < 0.93 || (s.oneway && sign < 0)) continue
    const along = Math.max(0, Math.min(s.length, (x - s.x) * s.dx + (z - s.z) * s.dz))
    const a = x - s.x - along * s.dx,
      b = z - s.z - along * s.dz
    const dist = a * a + b * b
    if (dist > s.width * s.width || dist >= best) continue
    const side = (b * s.dx - a * s.dz) * sign
    let offset,
      error = Infinity
    for (const lane of s.offsets) {
      if (!s.oneway && lane < 0) continue
      if (Math.abs(side - lane) < error) {
        offset = lane
        error = Math.abs(side - lane)
      }
    }
    const heading = Math.atan2((s.dx * vz - s.dz * vx) * sign, Math.abs(dot))
    best = dist
    turn = heading + Math.atan((side - offset) / 10)
  }
  return p.angle + Math.max(-0.7 * dt, Math.min(0.7 * dt, turn * (1 - Math.exp(-dt * 4))))
}

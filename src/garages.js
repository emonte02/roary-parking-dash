import { link } from './sites/044-ACC/plan.js'
import access from '../data/garage-access.json' with { type: 'json' }
import { labels, point, onStreet } from './streets.js'
import { carLength, carWidth } from './vehicle.js'

// Public vehicle circulation only. Coordinates are east and south in metres,
// with PG1/2 rotated clockwise and PG3/4 counterclockwise into campus north.
// Rows are [x1,z1,x2,z2,optional width]. The same clear strips are used for
// rendering, driving, garage teleports, and excluding static vehicles.
const layouts = {
  PG1: {
    loop: [1320, 712, 1386, 767],
    lanes: [
      [1320, 767, 1320, 778, 12],
      [1386, 730.5, 1397, 730.5, 12],
    ],
    target: [1320, 740, Math.PI],
    approach: [[1320, 768]],
  },
  PG2: {
    loop: [1320, 825, 1386, 879],
    lanes: [
      [1320, 815, 1320, 825, 12],
      [1386, 861, 1397, 861, 12],
    ],
    target: [1320, 850, 0],
    approach: [[1320, 825]],
  },
  PG3: {
    loop: [535, 307, 617, 370],
    lanes: [
      [617, 307, 627, 307, 5],
      [599, 329, 627, 329, 10],
      [617, 370, 627, 370, 5],
    ],
    target: [575, 307, -Math.PI / 2],
    approach: [[617, 307]],
  },
  PG4: {
    loop: [1206, 116, 1286, 179],
    lanes: [
      [1196, 158, 1206, 158, 10],
      [1206, 158, 1286, 158, 9],
      [1286, 116, 1296, 116, 5],
      [1266, 138, 1296, 138, 10],
      [1286, 179, 1296, 179, 5],
    ],
    target: [1248, 158, Math.PI / 2],
    approach: [[1206, 158]],
  },
  PG5: {
    // Keep the south court separate. The old N–S shortcut passed
    // through both ramp barriers, below the second-floor aisles.
    ground: [
      [1343, 116, 1399, 116, 9],
      [1399, 116, 1399, 117, 8],
      [1399, 117, 1454, 117, 8],
      [1343, 171, 1365, 171, 9],
      [1364, 166, 1364, 180, 9],
    ],
    landings: [1421, 1372],
    loop: [1353, 116, 1444, 151.5],
    lanes: [
      [1372, 139, 1353, 139, 11],
      [1444, 151.5, 1444, 189],
      [1409, 189, 1444, 189],
      [1409, 189, 1409, 171],
      [1409, 171, 1444, 171],
    ],
    target: [1444, 132, Math.PI],
    approach: [
      [1352, 151.5],
      [1421, 151.5],
      [1436, 151.5],
      [1442, 149],
      [1444, 144],
    ],
  },
  PG6: {
    ground: [
      [1048, 108, 1161, 108, 8],
      [1101, 108, 1101, 147.5, 7],
      [1101, 147.5, 1161, 147.5, 4.6],
    ],
    landings: [1130, 1082],
    loop: [1058, 108, 1151, 181],
    lanes: [
      [1130, 127, 1151, 127, 9],
      [1082, 140, 1058, 140, 8],
      [1058, 162, 1151, 162],
    ],
    target: [1151, 152, 0],
    approach: [
      [1058, 127],
      [1130, 127],
      [1144, 127],
      [1150, 130],
      [1151, 137],
    ],
  },
}
export const deckRise = 4.2
const entryFaces = { W: [1, 0], E: [-1, 0], N: [0, 1], S: [0, -1] }
export const garages = [
  [6, 'Tech Station', 'PCA', 1022, [848, 208]],
  [4, 'Red Garage', 'CASE', 1181.5, [985.6, 214]],
  [5, 'Market Station', 'AHC4', 1331, [1108.5, 199]],
  [1, 'Gold Garage', 'GC', 1320, [1081, 574]],
  [2, 'Blue Garage', 'WPAC', 1320, [1092, 788]],
  [3, 'Panther Garage', 'OBCC', 641, [490, 381]],
].map(([number, label, dest, turn, finish]) => {
  const name = 'PG' + number
  const {
    bounds: [left, top, right, bottom],
    ports,
  } = access[name]
  const {
    loop: [l, t, r, b],
    lanes,
    ground = [],
    landings,
    approach,
    target: [x, z, angle],
  } = layouts[name]
  const y = landings ? deckRise : 0
  const gates = ports.map(([face, at, width, flow, path]) => {
    const [dx, dz] = entryFaces[face]
    const split = number === 5 && face === 'W' && flow === 'ramp'
    return {
      face,
      split,
      at,
      width,
      flow,
      offset: split ? width / 3 : width > 7 ? Math.min(2.15, width / 4) : 0,
      path,
      dx,
      dz,
      x: dx ? (dx > 0 ? left : right) : at,
      z: dz ? (dz > 0 ? top : bottom) : at,
    }
  })
  const ramps = (landings || []).map((end, i) => ({ ...gates[i], end }))
  const lateral = Math.abs(Math.sin(angle)) > 0.5
  const aisles = [
    [l, t, r, t],
    number === 5 ? [landings[0], b, r, b, ramps[0].width] : [l, b, r, b],
    [l, t, l, number === 5 ? ramps[1].z : b],
    [r, t, r, b],
    ...lanes,
  ]
  const offset = number === 4 ? 7.15 : 6.45
  return {
    name,
    number,
    label,
    dest,
    building: labels.find((l) => l[0] === dest)[1],
    left,
    top,
    right,
    bottom,
    cx: (left + right) / 2,
    cz: (top + bottom) / 2,
    w: right - left,
    h: bottom - top,
    gates,
    ground,
    ramps,
    aisles,
    approach,
    turn,
    finish: point(finish),
    x,
    y,
    z,
    angle,
    lateral,
    bayX: x + (lateral ? 0 : offset),
    bayZ: z + (lateral ? offset : 0),
  }
})

export function garageAt(x, z, margin = 0) {
  return garages.find(
    (g) => x >= g.left - margin && x <= g.right + margin && z >= g.top - margin && z <= g.bottom + margin,
  )
}
export function inAisle(lines, x, z, pad = 0) {
  return lines.some(([a, b, c, d, span = 7.6]) => {
    const dx = Math.max(Math.min(a, c) - x, x - Math.max(a, c), 0)
    const dz = Math.max(Math.min(b, d) - z, z - Math.max(b, d), 0)
    return dx * dx + dz * dz <= (span / 2 + pad) ** 2
  })
}
// Flat thresholds and landings keep the axles clear at each change in grade.
export function rampHeight(r, x) {
  const t = Math.max(0, Math.min(1, ((x - r.x) * r.dx - 4) / (Math.abs(r.end - r.x) - 8)))
  return deckRise * t * t * (3 - 2 * t)
}
export function rampAt(g, x, z) {
  return g.ramps.find(
    (r) => Math.abs(z - r.z) <= r.width / 2 && (r.end - x) * r.dx >= 0 && (x - r.x) * r.dx >= 0,
  )
}
export function inOpening(g, x, z) {
  return g.gates.some(
    (gate) =>
      Math.abs(gate.dx ? z - gate.z : x - gate.x) <= gate.width / 2 &&
      Math.abs(gate.dx ? x - gate.x : z - gate.z) < 1,
  )
}
// Optional previous height distinguishes overlapping aisles. No sideways
// shortcuts from a ground-floor through lane onto a ramp or upper floor.
export function floorAt(x, z, previous) {
  const g = garageAt(x, z)
  if (!g) return onStreet(x, z) && !(previous > 0.5) ? 0 : null
  const wall = Math.min(x - g.left, g.right - x, z - g.top, g.bottom - z) < 0.42
  if (wall && !inOpening(g, x, z)) return null
  if (!g.y) return !(previous > 0.48) && inAisle(g.aisles, x, z) ? 0 : null
  const ramp = rampAt(g, x, z)
  if (ramp) {
    const h = rampHeight(ramp, x)
    if (previous === undefined || Math.abs(h - previous) < 0.48) return h
  }
  if ((previous === undefined || previous < 0.48) && inAisle(g.ground, x, z)) return 0
  if ((previous === undefined || previous > g.y - 0.48) && inAisle(g.aisles, x, z)) return g.y
  return null
}

const longitudinal = [-0.5, -0.25, 0, 0.25, 0.5].map((t) => t * carLength)
const lateral = [-carWidth / 2, 0, carWidth / 2]
// Sample both sides of the complete car at the wall, even when its center
// is still on pavement. Simulation steps move at most 0.4 m in Free Drive.
export function fitsGarage(x, z, angle, y) {
  const g = garageAt(x, z, 3)
  // The resident lot uses street-level bays under the Parkview deck.
  // Check the whole car at its single entrance and both stair corners.
  if (!g && (x < 814 || x > 858 || z < 734 || z > 832)) {
    // At grade the centre alone can straddle a grass island. Check the
    // tyres as well, leaving room for bumper overhang while parking.
    const u = Math.sin(angle),
      v = Math.cos(angle)
    for (const axle of [-1.4, 1.4])
      for (const wheel of [-0.85, 0.85])
        if (!onStreet(x + axle * u + wheel * v, z + axle * v - wheel * u)) return false
    return true
  }
  const dx = Math.sin(angle),
    dz = Math.cos(angle)
  for (const forward of longitudinal) {
    for (const side of lateral) {
      const a = x + forward * dx - side * dz,
        b = z + forward * dz + side * dx
      if (floorAt(a, b, y) === null) return false
    }
  }
  return true
}

// Only follow the grade when actually on the incline. A flat aisle can run
// directly above the foot of a ramp or underneath its upper landing.
export function activeRamp(g, p) {
  const r = g && rampAt(g, p.x, p.z)
  return r && Math.abs(rampHeight(r, p.x) - (p.y ?? 0)) < 0.12 ? r : null
}

export function garageHeading(g, p, dt) {
  const r = activeRamp(g, p)
  const gate =
    r ||
    g.gates.find(
      (t) =>
        Math.abs((p.x - t.x) * t.dz - (p.z - t.z) * t.dx) < t.width / 2 &&
        Math.abs((p.x - t.x) * t.dx + (p.z - t.z) * t.dz) < 10,
    )
  if (!gate) return p.angle
  const vx = Math.sin(p.angle),
    vz = Math.cos(p.angle)
  const parallel = vx * gate.dx + vz * gate.dz
  if (Math.abs(parallel) < 0.82) return p.angle
  const sign = Math.sign(parallel)
  const side = ((p.x - gate.x) * gate.dz - (p.z - gate.z) * gate.dx) * sign
  const offset = gate.split && sign < 0 && side > -gate.offset / 2 ? 0 : gate.offset
  const correction =
    Math.atan2(sign * (gate.dx * vz - gate.dz * vx), Math.abs(parallel)) - Math.atan((side + offset) / 7)
  return p.angle + correction * (1 - Math.exp(-5 * dt))
}

// Fit simulated rows along the actual circulation strips. Reserve the mission
// bay first, then reject any rectangle that intrudes on another bay, an
// intersecting lane, a doorway, the perimeter wall or a ramp opening.
const rows = new WeakMap()
export function garageBays(g) {
  if (rows.has(g)) return rows.get(g)
  const bays = []
  const aisles = g.aisles.map(([x, z, u, v, w = 7.6]) => ({
    x: (x + u) / 2,
    z: (z + v) / 2,
    rx: (Math.abs(x - u) + w) / 2,
    rz: (Math.abs(z - v) + w) / 2,
  }))
  const slots = g.ramps.map((r) => {
    const start = r.x + r.dx * 15
    return { x: (start + r.end) / 2, z: r.z, rx: Math.abs(r.end - start) / 2, rz: r.width / 2 + 0.32 }
  })
  function add(x, z, alongX, side, offset, target = false) {
    const rx = alongX ? 1.54 : 2.57,
      rz = alongX ? 2.57 : 1.54
    const overlap = (b) => Math.abs(x - b.x) < rx + b.rx && Math.abs(z - b.z) < rz + b.rz
    if (!target) {
      if (
        x - rx < g.left + 0.45 ||
        x + rx > g.right - 0.45 ||
        z - rz < g.top + 0.45 ||
        z + rz > g.bottom - 0.45
      )
        return
      if (g.number === 5 && z < g.top + 10 && Math.abs(x - link.x) < rx + link.width / 2) return
      if (aisles.some(overlap) || slots.some(overlap) || bays.some(overlap)) return
    }
    const aimX = alongX ? x : x - offset,
      aimZ = alongX ? z - offset : z
    bays.push({
      x,
      z,
      rx,
      rz,
      aimX,
      aimZ,
      angle: alongX ? (side > 0 ? 0 : Math.PI) : (side * Math.PI) / 2,
      open: target || bays.length % 9 === 7,
      target,
    })
  }
  add(g.bayX, g.bayZ, g.lateral, 1, Math.hypot(g.bayX - g.x, g.bayZ - g.z), true)
  const paths = [...g.aisles].sort(
    ([a, b, c, d], [e, f, h, i]) => Math.hypot(e - h, f - i) - Math.hypot(a - c, b - d),
  )
  for (const [x, z, u, v, w = 7.6] of paths) {
    const alongX = x !== u
    const length = Math.hypot(x - u, z - v)
    if (length < 16) continue
    const origin = alongX ? g.x : g.z
    const min = alongX ? Math.min(x, u) : Math.min(z, v)
    const step = 3.14,
      first = origin + step * Math.ceil((min - origin) / step)
    for (let at = first; at <= min + length; at += step)
      for (const side of [-1, 1]) {
        const offset = side * (w / 2 + 2.65)
        add(alongX ? at : x + offset, alongX ? z + offset : at, alongX, side, offset)
      }
  }
  rows.set(g, bays)
  return bays
}

// Measure to the aisle alongside a vacancy. Using the parked car's center
// could select a space from the other side of a back-to-back row.
export function openGarageBay(g, p) {
  if (!g || p.y !== g.y) return null
  let best = null,
    nearest = Infinity
  for (const bay of garageBays(g)) {
    if (!bay.open) continue
    const dist = Math.hypot(bay.aimX - p.x, bay.aimZ - p.z)
    if (dist < nearest) {
      nearest = dist
      best = bay
    }
  }
  return best
}

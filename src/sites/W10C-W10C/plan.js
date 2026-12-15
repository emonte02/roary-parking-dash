// Ground coordinates in metres. The short walls face Lot 30 and the courts.
// The roof overhang and accessible decks are separate from the solid skirt.
export const center = [266.31, 519.8]
export const yaw = 0.0187
export const w = 10.45,
  d = 12.25
export const cabinets = [-8.25, -3.25, 0, 4.12, 8.2]
export const sideDoor = -8.7
export const inset = 0.09
export const view = [269.1, 1.9, 540.25, 266.55, 1.99, 532.1]
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const ground = (x, z) => [center[0] + x * c + z * s, center[1] + z * c - x * s]

export const W10C = [
  [
    [-w, -d],
    [-w, d],
    [-0.9, d],
    [-0.9, d - inset],
    [0.9, d - inset],
    [0.9, d],
    [w, d],
    [w, sideDoor + 0.46],
    [w - inset, sideDoor + 0.46],
    [w - inset, sideDoor - 0.46],
    [w, sideDoor - 0.46],
    [w, -d],
    ...cabinets.toReversed().flatMap((x) => [
      [x + 0.56, -d],
      [x + 0.56, -d - 0.6],
      [x - 0.56, -d - 0.6],
      [x - 0.56, -d],
    ]),
  ].map(([x, z]) => ground(x, z)),
]

// Each approach has its own right-handed frame. U runs right when looking
// at the door, V runs away from the wall. The east ramp runs straight,
// the south ramp turns ninety degrees on a level intermediate platform.
export const deck = 0.94
const tread = 0.32,
  rise = deck / 5
function approach({
  at,
  half,
  landing: [left, right],
  stair: [near, far],
  ramp: [inner, outer],
  end,
  turn,
  foot,
}) {
  const start = left - 4 * tread
  const mid = turn === undefined ? 0 : 0.56
  // Each patch rises along U unless the final flag selects V.
  const surfaces = [
    [left, right, 0, far, deck, deck],
    [right, turn ?? end, inner, outer, deck, mid],
  ]
  // Guard segments run in increasing U or V for the clearance test.
  const guards = [
    [left, 0, left, near, deck, deck],
    [start, near, left, near, rise, deck],
    [start, far, left, far, rise, deck],
    [left, far, right, far, deck, deck],
    [right, inner, turn ?? end, inner, deck, mid],
    [right, outer, turn ?? end, outer, deck, mid],
  ]
  for (let i = 0; i < 4; i++) {
    const h = rise * (i + 1)
    surfaces.push([start + i * tread, start + (i + 1) * tread, near, far, h, h])
  }
  // Adjacent treads share one feathered shadow to avoid dark transverse stripes.
  const shadows = [
    [start, left, near, far],
    [left, right, 0, far],
    [right, end, inner, outer],
  ]
  if (turn !== undefined) {
    shadows.push([turn, end, outer, foot])
    surfaces.push([turn, end, inner, outer, mid, mid], [turn, end, outer, foot, mid, 0, true])
    guards.push(
      [right, outer, right, far, deck, deck],
      [turn, inner, end, inner, mid, mid],
      [end, inner, end, outer, mid, mid],
      [turn, outer, turn, foot, mid, 0],
      [end, outer, end, foot, mid, 0],
    )
  }
  return { at, half, surfaces, guards, shadows }
}

export const south = approach({
  at: (u, v) => [u, d + v],
  half: 0.9,
  landing: [-1.72, 1.72],
  stair: [1.7, 3.44],
  ramp: [0.06, 1.76],
  end: 7.45,
  turn: 5.75,
  foot: 6.57,
})
export const east = approach({
  at: (u, v) => [w + v, sideDoor - u],
  half: 0.46,
  landing: [-1.54, 1.3],
  stair: [0.28, 2.02],
  ramp: [0.28, 2.02],
  end: 7.9,
})

function level({ guards, surfaces, half }, u, v, previous, pad) {
  for (const [a, b, x, z] of guards) {
    const du = u - Math.max(a, Math.min(x, u))
    const dv = v - Math.max(b, Math.min(z, v))
    if (du * du + dv * dv < (pad + 0.045) ** 2) return null
  }
  for (const [a, b, n, f, h, k, alongV] of surfaces) {
    if (u < a || u > b || v < n || v > f) continue
    if (v < pad && (v < pad - inset || Math.abs(u) > half - pad)) return null
    const y = h + (k - h) * (alongV ? (v - n) / (f - n) : (u - a) / (b - a))
    return Math.abs(previous - y) <= 0.28 ? y : null
  }
}

// Only override the ordinary walking map on the decks and their guards.
export function systemsFloor(x, z, previous = 0, pad = 0.4) {
  if (x < 262 || x > 280 || z < 502 || z > 540) return
  const dx = x - center[0],
    dz = z - center[1]
  const localX = dx * c - dz * s,
    localZ = dz * c + dx * s
  if (z > 531) return level(south, localX, localZ - d, previous, pad)
  if (x > 276 && z < 515) return level(east, sideDoor - localZ, localX - w, previous, pad)
}

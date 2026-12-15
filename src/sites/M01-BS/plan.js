// The long side of the trailer faces Panther Garage. Coordinates are in
// campus metres, including the two separate ground-level stair mouths.
export const west = 490.82,
  east = 498.18,
  north = 346.76,
  south = 363.74
export const front = 355.7,
  rear = 359.24,
  halfDoor = 0.47,
  inset = 0.09
export const units = [492.7, 496.3]
export const deck = 0.85,
  rise = deck / 5,
  tread = 0.29
export const ramp = { left: 498.3, right: 499.8, toe: 344.9, head: 354.85 }
export const porch = { edge: ramp.right, gap: 356.55, end: 358.05 }
export const back = { edge: 489.32, start: 358.81, end: 360.31 }

// The ground solid stops at the opaque leaves. Neither open landing
// belongs to this footprint, even where the roof hangs over the ramp.
export const BS = [
  [
    [west, north],
    ...units.flatMap((x) => [
      [x - 0.51, north],
      [x - 0.51, north - 0.53],
      [x + 0.51, north - 0.53],
      [x + 0.51, north],
    ]),
    [east, north],
    [east, front - halfDoor],
    [east - inset, front - halfDoor],
    [east - inset, front + halfDoor],
    [east, front + halfDoor],
    [east, south],
    [west, south],
    [west, rear + halfDoor],
    [west + inset, rear + halfDoor],
    [west + inset, rear - halfDoor],
    [west, rear - halfDoor],
  ],
]

const foot = porch.edge + 4 * tread,
  heel = back.start - 4 * tread

// Each guard runs between two points on the *walking* surface. The stair
// rails slope down to the first tread, rather than below the last riser.
export const guards = [
  [ramp.left, ramp.toe, 0, ramp.left, ramp.head, deck],
  [ramp.right, ramp.toe, 0, ramp.right, ramp.head, deck],
  [porch.edge, ramp.head, deck, porch.edge, porch.gap, deck],
  [east, porch.end, deck, porch.edge, porch.end, deck],
  [porch.edge, porch.gap, deck, foot, porch.gap, rise],
  [porch.edge, porch.end, deck, foot, porch.end, rise],
  [back.edge, back.end, deck, west, back.end, deck],
  [back.edge, back.start, deck, back.edge, back.end, deck],
  [back.edge, heel, rise, back.edge, back.start, deck],
  [west, heel, rise, west, back.start, deck],
]

function steps(distance) {
  return rise * (4 - Math.floor(distance / tread))
}

export function bikeShopFloor(x, z, previous = 0, pad = 0.4) {
  if (z < 344 || z > 361 || x < 488 || x > 502 || (x > west && x < east)) return
  // Check the ends of the rails as well as their sides at the turn.
  for (const [a, b, , c, d] of guards) {
    const dx = Math.max(0, a - x, x - c)
    const dz = Math.max(0, b - z, z - d)
    if (dx * dx + dz * dz < (pad + 0.036) ** 2) return null
  }
  let y
  if (x >= ramp.left && x <= ramp.right && z >= ramp.toe && z < ramp.head)
    y = (deck * (z - ramp.toe)) / (ramp.head - ramp.toe)
  else if (x >= east && x <= porch.edge && z >= ramp.head && z <= porch.end) y = deck
  else if (x > porch.edge && x < foot && z >= porch.gap && z <= porch.end) y = steps(x - porch.edge)
  else if (x >= back.edge && x <= west && z >= heel && z <= back.end)
    y = z < back.start ? steps(back.start - z) : deck
  else return

  const offset = Math.abs(z - (x >= east ? front : rear))
  const wall = x >= east ? x - east : west - x
  if (wall < pad && (offset > halfDoor - pad || wall < pad - inset)) return null
  return Math.abs(y - previous) <= 0.28 ? y : null
}

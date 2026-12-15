// Local +z follows the long wall south to the public sidewalk. The stair
// flights and the switchback sit outside the solid footprint, on the east.
export const center = [1489.46, 192.28]
export const yaw = -0.017
export const halfWidth = 1.78,
  halfLength = 7.62,
  inset = 0.085,
  opening = 1
export const doors = [-0.3, 4.72]
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const ground = (x, z) => [center[0] + x * c + z * s, center[1] + z * c - x * s]

const wall = halfWidth
export const SANE = [
  [
    [-wall, -halfLength],
    [wall, -halfLength],
    ...doors.flatMap((z) => [
      [wall, z - opening / 2],
      [wall - inset, z - opening / 2],
      [wall - inset, z + opening / 2],
      [wall, z + opening / 2],
    ]),
    [wall, halfLength],
    [-wall, halfLength],
  ].map(([x, z]) => ground(x, z)),
]

// Shared by the mesh, shoulder test and camera rails. Each rectangle runs
// north to south, with heights at its two ends. Only the outer lane starts
// at grade. The northern platform connects the runs without a lip.
export const deck = 0.8
const turn = 0.42,
  north = -9.28,
  fold = -7.62,
  inside = wall + 0.12,
  divider = wall + 1.78,
  outer = divider + 0.13,
  edge = wall + 3.51,
  innerEnd = -1.12,
  foot = -0.8
export const floors = [
  [inside, edge, north, fold, turn, turn],
  [outer, edge, fold, foot, turn, 0.035],
  [inside, divider, fold, innerEnd, turn, deck],
]
// From the road, retain the stringer profile in place of individual treads.
export const distantFloors = [...floors]
export const guards = [
  [inside, north, edge, north, turn, turn],
  [inside, north, inside, fold, turn, turn],
  [edge, north, edge, fold, turn, turn],
  [inside, fold, inside, innerEnd, turn, deck],
  [divider, fold, divider, innerEnd, turn, deck],
  [outer, fold, outer, foot, turn, 0.035],
  [edge, fold, edge, foot, turn, 0.035],
]
for (const [start, end] of [
  [innerEnd, 0.84],
  [3.9, 5.56],
]) {
  const landing = [wall, divider, start, end, deck, deck]
  floors.push(landing)
  distantFloors.push(landing)
  if (start > 0) guards.push([wall, start, divider, start, deck, deck])
  guards.push([divider, start, divider, end, deck, deck])
  const tread = 0.31
  distantFloors.push([inside, divider, end, end + 4 * tread, deck, deck / 5])
  for (let i = 0; i < 4; i++) {
    const y = ((4 - i) * deck) / 5
    floors.push([inside, divider, end + tread * i, end + tread * (i + 1), y, y])
  }
  for (const x of [inside, divider]) guards.push([x, end, x, end + 4 * tread, deck, deck / 5])
}

export function empowermentFloor(x, z, previous = 0, pad = 0.4) {
  if (x < 1490 || x > 1496 || z < 182 || z > 200) return
  const dx = x - center[0],
    dz = z - center[1]
  const u = dx * c - dz * s,
    v = dz * c + dx * s
  for (const [a, b, e, f] of guards) {
    const du = u - Math.max(a, Math.min(e, u)),
      dv = v - Math.max(b, Math.min(f, v))
    if (du * du + dv * dv < (pad + 0.036) ** 2) return null
  }
  for (const [a, b, n, f, low, high] of floors) {
    if (u < a || u > b || v < n || v > f) continue
    if (u < wall + pad) {
      if (u < wall + pad - inset || !doors.some((door) => Math.abs(v - door) <= opening / 2 - pad))
        return null
    }
    const y = low + ((high - low) * (v - n)) / (f - n)
    return Math.abs(previous - y) <= 0.28 ? y : null
  }
}

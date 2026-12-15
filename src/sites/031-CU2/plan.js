import { rect } from '../../plan-ring.js'

// Absolute game metres. Walk up to the closed leaves, including the pair
// under the southeast landing. The stair itself does not fill that corner.
export const west = 987.2,
  east = 1004.2,
  north = 365.3,
  south = 408.4
export const recess = 0.18
export const westPiers = [388.18, 391.26, 394.34, 397.42]
export const doors = [
  // x, z, outward yaw, clear width
  [1001.6, north, Math.PI, 1.98],
  [east, 396.5, Math.PI / 2, 1.98],
  [east, 406.85, Math.PI / 2, 2.22],
  [988.9, south, 0, 1.04],
]

// The continuous block stops behind the lane-facing panels. Their actual
// boxes provide the final 60 cm and step back at each service door.
const backing = east - 0.6
export const panels = []
let start = north
for (const [, z, , width] of [doors[1], doors[2]]) {
  const from = z - width / 2,
    to = z + width / 2
  panels.push(rect(backing, start, east, from), rect(backing, from, east - recess, to))
  start = to
}
panels.push(rect(backing, start, east, south))

function endDoor([x, z, , width], side) {
  const half = (side * width) / 2
  return [
    [x - half, z],
    [x - half, z - side * recess],
    [x + half, z - side * recess],
    [x + half, z],
  ]
}

export const hall = [
  [west, north],
  [west, 371.15],
  [986.25, 371.15],
  [986.25, 378.15],
  [west, 378.15],
  ...westPiers.flatMap((z) => [
    [west, z],
    [986.26, z],
    [986.26, z + 1.03],
    [west, z + 1.03],
  ]),
  [west, south],
  ...endDoor(doors[3], 1),
  [backing, south],
  [backing, north],
  ...endDoor(doors[0], -1),
]

// Only the low landing and first run occupy the ground. Leave the space
// below the higher return free all the way to the recessed door.
export const stair = {
  inside: 1004.32,
  outside: 1006.72,
  start: 400.85,
  turn: 402.96,
  foot: 406.05,
  end: 408.32,
}
export const fence = [rect(987.04, south, 987.16, 420.4), rect(987.04, 420.28, 1004.52, 420.4)]
export const cabinets = [
  // Center, width, depth and height above grass
  [990.8, 410.9, 1.94, 1.74, 1.66],
  [994.68, 410.9, 1.94, 1.74, 1.78],
  [990.72, 415.9, 2.17, 2.42, 2.04],
  [994.44, 414.72, 1.96, 0.85, 0.73],
  [998.12, 414.72, 1.96, 0.85, 0.73],
  [993.42, 417.72, 1.28, 1.69, 1.53],
]

// The walking index also picks up the panel, tread, landing, cabinet
// and fence boxes. No solid ring across the space below the landing.
export const CU2 = [hall]

import { rect } from '../../plan-ring.js'

export const view = [880.5, 2.1, 891.5, 889.5, 6.8, 874]
export const turn = [897.7, 865.7]
const half = Math.PI / 2
export function around(radius, angle) {
  return [turn[0] + radius * Math.sin(angle), turn[1] + radius * Math.cos(angle)]
}

export function arc(radius, start, sweep, count) {
  return Array.from({ length: count + 1 }, (_, i) => around(radius, start + (i * sweep) / count))
}

// The slab continues over the rec-to-quad walk. Only the enclosed portions
// reach grade. The east projection ends before the crosswalk.
export const north = rect(883.7, 756.5, 895.8, 807.5)
export const service = rect(895.8, 782.8, 900, 801.3)
export const court = rect(883.7, 819, 895.8, 854.7)
export const south = rect(908.6, 865.7, 952.9, 882)
export const westEnd = rect(881.6, 854.7, 897.7, 865.7)
export const southEnd = rect(897.7, 867.6, 908.6, 881.15)
export const lobby = [
  ...arc(9.3, -half, half, 12),
  [897.7, 867.6],
  [904.05, 867.6],
  ...arc(6.35, half, half, 10),
  turn,
]

// Place the three bowed stair enclosures on their own axes. The side
// returns are straight, the outer landings follow a shallow arc.
export const stairs = [
  { x: 892.45, z: 756.5, angle: Math.PI, width: 9.1, depth: 3.45 },
  { x: 881.6, z: 805.65, angle: -half, width: 7.8, depth: 2.7 },
  { x: 952.9, z: 876.65, angle: half, width: 9.1, depth: 3.4 },
].map(({ x, z, angle, width, depth }) => {
  const point = (u, d) => [
    x + u * Math.cos(angle) + d * Math.sin(angle),
    z - u * Math.sin(angle) + d * Math.cos(angle),
  ]
  const edge = Array.from({ length: 9 }, (_, i) => {
    const t = (i - 4) / 4
    return point((t * width) / 2, depth - 0.93 * t * t)
  })
  return { x, z, angle, width, depth, ring: [point(-width / 2, -0.1), ...edge, point(width / 2, -0.1)] }
})

export const rows = [
  { x: 881.94, z: 756.6, count: 10, side: -1 },
  { x: 897.69, z: 765.46, count: 4, side: 1 },
  { x: 881.94, z: 814.83, count: 9, side: -1 },
  { x: 897.69, z: 814.83, count: 9, side: 1 },
]
export const pitch = 4.43
export const piers = rows.flatMap(({ x, z, count }) =>
  Array.from({ length: count + 1 }, (_, i) =>
    rect(x - 0.32, z + i * pitch - 0.32, x + 0.32, z + i * pitch + 0.32),
  ),
)
export const supports = [-60, -30].map((degrees) => {
  const angle = (degrees * Math.PI) / 180
  const [x, z] = around(11.22, angle)
  return { x, z, angle }
})

// The map consumes whole walls. Keep the smaller free-standing supports
// in the walking mesh so the camera can pass over them at their actual height.
const northwest = rect(881.6, 756.5, 883.7, 760.9)
const northeast = rect(895.8, 756.5, 898, 765.46)
const stairWest = rect(881.6, 800.9, 883.7, 807.5)
const stairEast = rect(895.8, 801.3, 897.95, 807.5)
const southDoor = rect(897.7, 881.15, 900.25, 882)

export const walls = [
  north,
  service,
  court,
  south,
  westEnd,
  southEnd,
  northwest,
  northeast,
  stairWest,
  stairEast,
  southDoor,
]

const northFoot = [
  northwest[0],
  northwest[1],
  northwest[2],
  stairWest[3],
  stairWest[0],
  stairWest[1],
  stairEast[2],
  stairEast[3],
  service[2],
  service[3],
  service[0],
  northeast[1],
  northeast[2],
  northeast[3],
]
const heel = [southEnd[0], southDoor[1], southDoor[2], southDoor[3], southEnd[2], southEnd[3]]
export const PH = [northFoot, court, south, westEnd, heel, lobby, ...stairs.map((s) => s.ring)]

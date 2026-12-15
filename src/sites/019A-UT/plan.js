// Local u follows the diagonal walk towards SW 14th Street. Positive v
// points to the southeast tower. The four paving ends meet shared walks.
export const origin = [1024, 737]
export const yaw = Math.PI / 4
export function at(u, v = 0) {
  return [origin[0] + (u + v) * Math.SQRT1_2, origin[1] + (v - u) * Math.SQRT1_2]
}
export const walkEnds = [-22 * Math.SQRT2, 9 * Math.SQRT2]
export const view = [1036.8, 4.3, 724.2, 1018, 10, 743]

export const west = [
  [912, 736.25, 957.55, 747.95],
  [909.75, 736.55, 912, 747.55],
  [962.45, 741.65, 980.75, 753.45],
  [962.45, 740.35, 965.65, 741.65],
  [980.75, 748.85, 986.55, 753.45],
  [962.45, 753.45, 965.65, 757.55],
]

// The setback along the southwest court shelters the side doors. Only
// the two solid flanks of the bridge reach ground beside the central walk.
export const towers = [
  { start: -31.4, end: 13.15, side: -1 },
  { start: -24.4, end: 22.3, side: 1 },
]
export const inside = 7.75,
  outside = 23.45
export const returns = [
  [-34, -18.2, -31.4, -11.6],
  [13.15, -15, 14.35, -7.75],
  [-26.9, 13.5, -24.4, 20],
  [22.3, 7.75, 24, 15.4],
]
export const halls = towers.flatMap(({ start, end, side }) => [
  [start, side * outside, -14, side * 11.8],
  [-14, side * outside, end, side * inside],
  [-9.7, side * inside, -6.6, side * 2.3],
])
export const arcades = [
  { start: 912, end: 957.55, count: 9, front: 751.7 },
  { start: 965.65, end: 986.55, count: 4, front: 757.55 },
]
function ring([x, z, u, v]) {
  return [
    [x, z],
    [x, v],
    [u, v],
    [u, z],
  ]
}
// Join shallow offsets to their parent walls in the map. Keep the arcade
// piers separate in the walking index, so each arch remains usable.
function elbow() {
  const [x, z, u, v] = west[2]
  const [, north, east] = west[3]
  return [
    [x, north],
    [x, v],
    [u, v],
    [u, z],
    [east, z],
    [east, north],
  ]
}
function towerPlan({ start, end, side }, i) {
  const [, b, a, d] = returns[2 * i + 1]
  const inner = side * inside
  // Both end caps step out on the court side of the main wall.
  const outerCorner = side < 0 ? b : d
  return [
    at(start, side * outside),
    at(start, side * 11.8),
    at(-14, side * 11.8),
    at(-14, inner),
    at(-9.7, inner),
    at(-9.7, side * 2.3),
    at(-6.6, side * 2.3),
    at(-6.6, inner),
    at(a, inner),
    at(a, outerCorner),
    at(end, outerCorner),
    at(end, side * outside),
  ]
}
export const UH = [
  ring(west[0]),
  ring(west[1]),
  elbow(),
  ring(west[4]),
  ring(west[5]),
  ...towers.map(towerPlan),
  ...[returns[0], returns[2]].map((rect) => ring(rect).map(([u, v]) => at(u, v))),
]

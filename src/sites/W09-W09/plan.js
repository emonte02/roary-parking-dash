// The origin is the middle of the north gable. Local +Z runs down the
// ridge toward Lot 10. All ground rings and the named view use game metres.
export const north = [292.23, 513.5]
export const yaw = 0.0164
export const half = 9.32
export const length = 24.77
export const shed = { start: 11.2, end: 21.35, depth: 3.11 }
export const inset = 0.14
export const view = [277.85, 3.2, 540.1, 283.15, 1.78, 534.75]

const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const at = (u, v) => [north[0] + c * u + s * v, north[1] - s * u + c * v]

// Door centres and widths along the two long walls and the north end.
// The short doors either side of the west pair share its landing.
export const west = [
  [18.95, 0.94],
  [21.13, 1.82],
  [23.38, 0.94],
]
export const east = [[1.65, 1.82]]
export const service = [[-0.82, 0.94]]

function openings(doors, point) {
  return doors.flatMap(([center, width]) => {
    const a = center - width / 2,
      b = center + width / 2
    return [point(a, 0), point(a, inset), point(b, inset), point(b, 0)]
  })
}

export const W9 = [
  [
    at(-half, 0),
    ...openings(west, (v, d) => at(-half + d, v)),
    at(-half, length),
    at(half, length),
    at(half, shed.end),
    at(half + shed.depth, shed.end),
    at(half + shed.depth, shed.start),
    at(half, shed.start),
    ...openings(east, (v, d) => at(half - d, v)).reverse(),
    at(half, 0),
    ...openings(service, (u, d) => at(u, d)).reverse(),
  ],
]

import { southeast } from '../../plan-ring.js'

// Local +u follows the ticket facade to the southeast. +v faces the plaza.
// Both baselines join the clipped corner at 45 degrees.
export const center = [426, 833]
export const view = [403, 3.25, 839.6, 423, 5.5, 836]
export const bullpen = { x: 418, z: 782, width: 3 }
export const service = { x: 495, z: 845.6, width: 5.6 }
export const home = [447, 812]
export const mound = [home[0] + 13.02, home[1] - 13.02]
export const apron = [
  [412, 833.75],
  [414.5, 832.2],
  [411.14, 828.35],
  [411.14, 827],
  [413.8, 827],
  [432, 845.2],
  [433, 845.2],
  [433, 847.4],
  [426.5, 847.4],
  [422.85, 845],
  [419.15, 845],
  [416.2, 841.1],
  [412, 840.25],
]
export const deck = 3.64
export const flight = { start: 2.54, tread: 0.326, count: 20, width: 4.76 }
export const backstop = 7.9 * Math.SQRT2
export const miter = Math.SQRT2 - 1

// d measures back from the padding. s runs away from home toward a foul pole.
export function wing(west, s, d) {
  return west ? [428.5 - d, 819.6 - s] : [439.4 + s, 830.5 + d]
}
export const diagonal = (u, v) => [426 + (u - v) * Math.SQRT1_2, 833 + (u + v) * Math.SQRT1_2]

// Recesses at the front of both dugouts and a full opening at the gate.
// The overhead press box and the exposed steps do not fill the portal.
function stand(west) {
  return [
    [0, 0],
    [11.4, 0],
    [11.4, 3.3],
    [28.3, 3.3],
    [28.3, 0],
    [31.2, 0],
    [31.2, 14.7],
    [-14.7 * miter, 14.7],
  ].map(([s, d]) => wing(west, s, d))
}
export const BBS = [
  stand(true),
  stand(false),
  ...southeast(center, [
    [
      [-7.9, -backstop],
      [7.9, -backstop],
      [9.9, -6.36],
      [-9.9, -6.36],
    ],
    ...[-1, 1].map((side) =>
      [
        [2.48, -6.36],
        [9.9, -6.36],
        [12.55, -0.05],
        [12.55, 4.8],
        // The ticket windows project from the first-base side only.
        ...(side === 1
          ? [
              [11.99, 4.8],
              [11.99, 5.27],
              [7.66, 5.27],
              [7.66, 4.8],
            ]
          : []),
        [2.48, 4.8],
      ].map(([u, v]) => [u * side, v]),
    ),
  ]),
]

// Once above grade stay between the two aisle rails, including their mitres.
// A ground approach to a dugout must never snap up onto the stand.
export function bbsFloor(x, z, previous = 0, radius = 0.4) {
  if (Math.abs(x - mound[0]) < 2.75 && Math.abs(z - mound[1]) < 2.75) {
    const distance = Math.hypot(x - mound[0], z - mound[1])
    if (distance < 2.75) return 0.2 * Math.min(1, (2.75 - distance) / 1.55)
  }
  if (x < 413 || z > 846 || x > 471 || z < 788) return
  const v = (z - x - 407) * Math.SQRT1_2
  const u = (x + z - 1259) * Math.SQRT1_2
  if (
    v <= flight.start &&
    v >= flight.start - flight.count * flight.tread &&
    Math.abs(u) <= flight.width / 2 - radius
  ) {
    const height =
      (deck * Math.min(flight.count, 1 + Math.floor((flight.start - v) / flight.tread))) / flight.count
    return Math.abs(height - previous) < 0.28 ? height : null
  }
  if (previous <= 0.28) return
  const d = Math.max(428.5 - x, z - 830.5, backstop + v)
  const onAisle = d >= 4.5 + radius && d <= 7.7 - radius && z >= 788.7 + radius && x <= 470.3 - radius
  return onAisle && Math.abs(previous - deck) < 0.28 ? deck : null
}

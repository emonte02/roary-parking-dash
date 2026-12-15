// Local metres along the ridge and toward the south service lane.
export const origin = [300.52, 966.05]
export const yaw = 0.016
const cos = Math.cos(yaw),
  sin = Math.sin(yaw)
export const at = (u, v) => [origin[0] + cos * u + sin * v, origin[1] - sin * u + cos * v]
export const length = 46.1,
  depth = 24.45
export const elbow = 51.3,
  end = 59,
  store = 55.45,
  returnDepth = 12.45
export const recess = 0.16

// Traverse each elevation with the outside on local +Z. Narrow personnel
// doors and wide roller shutters sit in the same folded metal reveals.
function wall(x, z, angle, span, openings) {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const point = (u, d) => at(x + c * u - s * d, z - s * u - c * d)
  const rim = [point(0, 0)]
  for (const [center, width] of openings) {
    const a = center - width / 2,
      b = center + width / 2
    rim.push(point(a, 0), point(a, recess), point(b, recess), point(b, 0))
  }
  return { x, z, angle, span, openings, rim }
}
const right = Math.PI / 2
export const hall = [
  wall(0, 0, -right, depth, [
    [3.1, 1.87],
    [13, 1.01],
    [16.2, 1.01],
  ]),
  wall(0, depth, 0, length, [
    [7.4, 1.01],
    [23.6, 1.01],
    [41.7, 3.05],
  ]),
  wall(length, depth, right, depth, [
    [4.3, 3.05],
    [11.1, 1.01],
    [20.15, 3.05],
  ]),
  wall(length, 0, Math.PI, length, [
    [4.3, 3.05],
    [16.85, 1.6],
    [24.7, 1.01],
    [33.85, 1.01],
    [37.2, 3.05],
  ]),
]
// The attached L-shaped roof is largely open. Only its enclosed far
// end belongs in the map. Posts and screens are indexed from the model.
export const shed = [
  wall(store, 0, -right, returnDepth, [[5.2, 1.92]]),
  wall(store, returnDepth, 0, end - store, []),
  wall(end, returnDepth, right, returnDepth, [[1.8, 1.6]]),
  wall(end, 0, Math.PI, end - store, []),
]
export const W01 = [hall, shed].map((sides) => sides.flatMap((side) => side.rim))
export const view = [354, 3.6, 1001, 342.5, 2.35, 989.9]

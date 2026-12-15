// Local x follows the touchline toward the east video display. Both the
// outline and the renderer rotate around the painted midfield mark.
export const center = [771.4, 1006.7]
export const bearing = 0.0162
export function stadiumPoint(x, z) {
  const c = Math.cos(bearing),
    s = Math.sin(bearing)
  return [center[0] + c * x + s * z, center[1] - s * x + c * z]
}

export const view = [795, 126, 850, 783.6, 29, 937]

// Gate numbers run counterclockwise from the southwest. Angle is the
// outward normal, measured from south toward east in the local frame.
const pi = Math.PI
export const gates = [
  ['1', -48, 83, -0.32],
  ['2', -17, 87, 0],
  ['3', 16.5, 87, 0],
  ['4', 48, 83, 0.32],
  ['5', 96, 35, pi / 2],
  ['AUX', 96, -10, pi / 2],
  ['6', 84, -50, (3 * pi) / 4],
  ['6A', 77, -57, (3 * pi) / 4],
  ['7', 50, -79, pi - 0.32],
  ['8', 16, -84, pi],
  ['9', -16, -84, pi],
  ['10', -50, -79, pi + 0.32],
  ['11', -96, -43.5, (-3 * pi) / 4],
]

// Bounds of the enclosed blocks. Keep the concourse, corner tunnels,
// ticket forecourt and sheltered gap in front of the lobby at grade.
export const landon = [
  [-108, -90, -38.5, -31, 10.85],
  [-106.7, -90, -31, -25, 10.85],
  [-108, -90, -25, -11, 10.85],
  [-107.4, -90, -11, 46, 7.65],
]
export const kiosks = [
  [0, -81, 20, 5.7, 0],
  [0, 86, 20, 6.9, 0],
  ...[-1, 1].flatMap((s) => [
    [s * 32.8, -80.7, 23.4, 5.3, -s * 0.085],
    [s * 32.2, 83.9, 22.6, 5.5, s * 0.08],
  ]),
]
export const ramps = [
  [-79, -52, pi * 1.25],
  [-81, 52, -pi / 4],
  [81, 52, pi / 4],
  [95, -26.9, pi / 2],
]

// Recess the fronts into the deep superstructure. The high walk and
// rakers over the passages are deliberately absent from the ground map.
export const stands = [
  // inner left/right, last row left/right, back of upper walkway
  [[-57, -36], [57, -36], [-67, -56], [67, -56], [-69, -62], [69, -62], 10],
  [[61.7, -31.3], [61.7, 31.3], [85, -39], [85, 39], [91, -41], [91, 41], 6],
  [[57, 36], [-57, 36], [67, 56], [-67, 56], [69, 62], [-69, 62], 10],
  [[-61.7, 31.3], [-61.7, -31.3], [-85, 39], [-85, -39], [-91, 41], [-91, -41], 6],
]
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
export function rect(x, z, w, d, a = 0) {
  const c = Math.cos(a),
    s = Math.sin(a)
  return [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([u, v]) => [x + (c * u * w + s * v * d) / 2, z + (c * v * d - s * u * w) / 2])
}
// An individual ground strip follows each bank's slight bow. Do not
// bridge the two open tunnels with a solid rectangular map footprint.
export function rim(side, a, b, t, bow = 0) {
  const pt = mix(a, b, t)
  if (side % 2 === 0) pt[1] += (side === 0 ? -1 : 1) * bow * (1 - Math.abs(2 * t - 1))
  return pt
}
export const walls = [
  ...landon.map(([l, r, n, s]) => [
    [l, n],
    [r, n],
    [r, s],
    [l, s],
  ]),
  ...kiosks.map((row) => rect(...row)),
  rect(84, 2, 10, 19),
  rect(0, 74.4, 16.6, 6.4),
  ...stands.flatMap(([a, b, c, d], i) => {
    const mid = rim(i, a, b, 0.5, 1.8),
      back = rim(i, c, d, 0.5, 1.6)
    const end = mix(b, d, 0.17)
    const ring = [a, mid, b, end, mix(mid, back, 0.17), mix(a, c, 0.17)]
    if (i % 2 === 0) return [ring]
    const [u, , v] = stands[(i + 1) % 4]
    return [ring, [b, u, mix(u, v, 0.17), end]]
  }),
]
export const PBST = walls.map((ring) => ring.map(([x, z]) => stadiumPoint(x, z)))

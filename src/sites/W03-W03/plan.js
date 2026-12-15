// Metres along the hall from the northwest corner. The gables face the
// two drives. The shallow roof on the court side is open underneath.
export const origin = [273.9, 890.55]
export const yaw = 0.027
const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const at = (u, v) => [origin[0] + u * c + v * s, origin[1] - u * s + v * c]
export const length = 71.55,
  depth = 9.36,
  step = 6.55,
  edge = 16.05,
  recess = 0.16

// Widths of the closed leaves and shutters. The recess returns are also
// part of the walk and camera boundary, including at the short west end.
export const entry = [60.1, 1.02]
export const court = [
  [1.77, 2.5],
  [4.55, 2.17],
  [8.6, 3.66],
  [18, 1],
  [34.8, 3.66],
  [43.1, 1],
  [46.6, 1],
  [49.5, 1],
  [60.45, 1],
]
export const stations = [6.8, 9.7, 15.2, 20.7, 26.25, 31.8, 37.3, 43.15, 49, 54.95, 60.9, 66.85]
export const rows = [11.82, 14.61]

function reveal([center, width], z, direction) {
  const a = center - (direction * width) / 2,
    b = center + (direction * width) / 2,
    back = z - direction * recess
  return [at(a, z), at(a, back), at(b, back), at(b, z)]
}
export const W03 = [
  [
    at(0, 0),
    at(0, depth),
    ...court.flatMap((opening) => reveal(opening, depth, 1)),
    at(length, depth),
    at(length, 0),
    ...reveal(entry, 0, -1),
  ],
]

// Stand on the common stem of the fork, just before the wayfinding sign.
export const view = [336.65, 1.87, 875.9, 334, 2.09, 888.92]

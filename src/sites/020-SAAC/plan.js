// The local origin is the middle of the north wall. The long axis
// runs slightly east of south, parallel to the lot and the service yard.
export const front = [331.12, 584.8]
export const yaw = 0.0224
export const halfWidth = 9.14
export const length = 54.87
export const recess = 0.16
export const opening = 2.94

export function at(u, v) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [front[0] + c * u + s * v, front[1] + c * v - s * u]
}

// The inset vestibule doors are solid. Both hoods and the full width
// of the shelter at the back stay out of the pedestrian footprint.
export const SAAC = [
  [
    at(-halfWidth, 0),
    at(-halfWidth, length),
    at(halfWidth, length),
    at(halfWidth, 0),
    at(opening / 2, 0),
    at(opening / 2, recess),
    at(-opening / 2, recess),
    at(-opening / 2, 0),
  ],
]
export const view = [331.3, 1.84, 571.4, front[0], 2.18, front[1]]

// Meet the shared sidewalk stem and the striped aisle at their full widths.
export const forecourt = [
  [330.3, 577],
  [332.3, 577],
  [332.3, 580.9],
  [344, 580.9],
  [344, 583.9],
  [333.17, 583.9],
  [333.17, 585.05],
  [329.1, 585.05],
  [329.1, 580.9],
  [330.3, 580.9],
]
export const monument = [334, 569.93]

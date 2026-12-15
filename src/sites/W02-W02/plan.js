// East along the main ridge, south toward the sculpture yard.
export const origin = [261.69, 928.12]
export const yaw = 0.0218
const cos = Math.cos(yaw),
  sin = Math.sin(yaw)
export const at = (u, v) => [origin[0] + u * cos + v * sin, origin[1] - u * sin + v * cos]
export const length = 84.3,
  depth = 9.5,
  recess = 0.2,
  chamfer = 1.62

// The projecting southwest room interrupts the rear wall. Otherwise the
// two long banks of canopies stand on posts outside the enclosed gable.
export const front = [
  [3.5, 1.86],
  [8.3, 0.96],
  [25.4, 0.96],
  [39.9, 0.96],
  [47.8, 0.96],
  [61.3, 3.68],
  [69.5, 3.68],
  [74, 3.68],
  [78, 3.68],
  [81.7, 3.06],
]
export const back = [
  [25.4, 0.96],
  [54.8, 0.96],
]
export const returnDoor = [[4.2, 0.96]]
export const west = 1.12,
  east = 7.1,
  rear = 12

function edge(z, sign, doors) {
  return doors.flatMap(([u, width]) => {
    const a = u - width / 2,
      b = u + width / 2
    return [at(a, z), at(a, z + sign * recess), at(b, z + sign * recess), at(b, z)]
  })
}
export const W02 = [
  [
    at(0, 0),
    at(0, depth),
    at(west, depth),
    at(west, rear),
    ...edge(rear, -1, returnDoor),
    at(east, rear),
    at(east, depth),
    ...edge(depth, -1, back),
    // The east curb turns diagonally under the square gable overhang.
    at(length - chamfer, depth),
    at(length, depth - chamfer),
    at(length, 0),
    ...edge(0, 1, front).reverse(),
  ],
]

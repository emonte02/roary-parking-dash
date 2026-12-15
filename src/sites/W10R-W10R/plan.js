// The long axis heads slightly east of south. The separate W10S shed
// ends north of this footprint. Lot 29 and the paved walk are to the west.
export const center = [208.1, 504.36]
export const yaw = 0.022
export const halfWidth = 3.57,
  halfLength = 9.18
export const doors = [-5.7, 5.3]
export const opening = 0.94,
  recess = 0.085

const c = Math.cos(yaw),
  s = Math.sin(yaw)
export const ground = (x, z) => [center[0] + x * c + z * s, center[1] + z * c - x * s]

// Stop the player at each closed leaf, just inside the jambs. The two
// aprons and the east edge of the shared sidewalk remain walkable.
const west = -halfWidth
export const W10R = [
  [
    [west, -halfLength],
    ...doors.flatMap((z) => [
      [west, z - opening / 2],
      [west + recess, z - opening / 2],
      [west + recess, z + opening / 2],
      [west, z + opening / 2],
    ]),
    [west, halfLength],
    [halfWidth, halfLength],
    [halfWidth, -halfLength],
  ].map(([x, z]) => ground(x, z)),
]

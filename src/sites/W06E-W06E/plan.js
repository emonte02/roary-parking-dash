// The equipment bay opens towards the cage path. Only the closed leaves
// recede into the west wall. The roof and the low sill leave the turf clear.
export const center = [364.35, 408.35]
export const halfLength = 3.12
export const halfWidth = 1.535
export const jamb = 0.925
export const recess = 0.07

const [x, z] = center
const west = x - halfLength
export const W06E = [
  [
    [west, z - halfWidth],
    [west, z - jamb],
    [west + recess, z - jamb],
    [west + recess, z + jamb],
    [west, z + jamb],
    [west, z + halfWidth],
    [x + halfLength, z + halfWidth],
    [x + halfLength, z - halfWidth],
  ],
]

// The long axis follows the gap between the hall and the trailer. Only the
// closed wall line belongs in the walking index, excluding both low sills.
export const center = [202.55, 488.82]
export const halfLength = 2.45
export const halfDepth = 1.575
export const inset = 0.05
export const shutter = 1.24
export const door = [0.3, 1.26] // offsets east of the west corner

const [x, z] = center
const west = x - halfLength
const north = z - halfDepth
export const W10S = [
  [
    [west, north],
    [west, z - shutter],
    [west + inset, z - shutter],
    [west + inset, z + shutter],
    [west, z + shutter],
    [west, z + halfDepth],
    [x + halfLength, z + halfDepth],
    [x + halfLength, north],
    [west + door[1], north],
    [west + door[1], north + inset],
    [west + door[0], north + inset],
    [west + door[0], north],
  ],
]

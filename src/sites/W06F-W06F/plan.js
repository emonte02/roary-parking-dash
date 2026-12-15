// The west shed stands between the curved walk and the third-base dugout.
// Only the closed walls and recessed leaves obstruct the ground route.
export const center = [265.3, 388.5]
export const halfWidth = 1.52
export const halfLength = 4.47
export const shutter = 2.48
export const service = { width: 1.2, offset: 0.92 }
export const inset = 0.09

const [x, z] = center
const west = x - halfWidth,
  north = z - halfLength
const door = north + service.offset
export const W06F = [
  [
    [west, north],
    [west, door - service.width / 2],
    [west + inset, door - service.width / 2],
    [west + inset, door + service.width / 2],
    [west, door + service.width / 2],
    [west, z + halfLength],
    [x + halfWidth, z + halfLength],
    [x + halfWidth, north],
    [x + shutter / 2, north],
    [x + shutter / 2, north + inset],
    [x - shutter / 2, north + inset],
    [x - shutter / 2, north],
  ],
]

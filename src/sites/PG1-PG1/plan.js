// Absolute game elevations. The open fifth level is lower than the four
// stair caps. The glazed lift at the end of the PC walk rises higher still.
export const top = 12.72
export const coping = 13.88
export const stair = 15.82
export const lift = 17.3
export const lobby = { x: 1307, z: 710, width: 3, landing: 2 }

// Limits of the arcade between the corner returns. Distances run left
// to right as seen from outside each elevation.
export const walls = [
  { face: 'N', x: 1389, z: 702, angle: Math.PI, length: 69.4, bays: 11 },
  { face: 'E', x: 1397, z: 771.5, angle: Math.PI / 2, length: 63, bays: 10 },
  { face: 'S', x: 1314, z: 778, angle: 0, length: 75, bays: 12 },
  { face: 'W', x: 1307, z: 711.5, angle: -Math.PI / 2, length: 60, bays: 7, shoulder: 3.5 },
]

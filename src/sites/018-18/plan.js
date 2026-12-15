// Campus metres. The press platform overhangs the circulation space behind
// the rake. Its piers and the perimeter screens are indexed from the meshes.
export const northEnd = 618.6
export const southEnd = 658.2
export const aisles = [626, 639.1, 650.8]
export const press = 638.9
export const pitch = { x: 490.58, z: 638.72, width: 67.17, length: 108.67, yaw: -0.023 }

export const approaches = {
  west: { x: 430, z: 637.2, width: 2 },
  northwest: { x: 433.9, z: 573, width: 2.2 },
  north: { x: 491.3, z: 573, width: 4 },
}

// Only the low end of the stepped deck lacks pedestrian headroom. Leave
// the tall bays, the press overhang and both end walks open.
export const FIUS = [
  [
    [444.2, northEnd],
    [449, northEnd],
    [449, southEnd],
    [444.2, southEnd],
  ],
]
export const view = [417, 2.2, approaches.west.z, 437.8, 3.55, 638.2]

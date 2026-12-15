import { rect } from '../../plan-ring.js'

// Ground solids only. Keep the cross walk, the north court and the three
// openings onto the south forecourt separate from the overhanging floors.
export const center = 1338.25
export const doors = [1312.6, 1321.7, 1354.9, 1364]

export const CP = [
  // A service recess faces the drive west of the long north wing.
  [
    [1302.5, 300.55],
    [1302.5, 308.9],
    [1305.3, 308.9],
    [1305.3, 325.4],
    [1302.5, 325.4],
    [1302.5, 355.95],
    [1332.25, 355.95],
    [1332.25, 300.55],
  ],
  [
    [1344.25, 327.85],
    [1344.25, 356.1],
    [1365.25, 356.1],
    [1365.25, 352.85],
    [1367.75, 352.85],
    [1367.75, 349.8],
    [1371.85, 349.8],
    [1371.85, 327.85],
    [1363.3, 327.85],
    [1363.3, 324.5],
    [1355.5, 324.5],
    [1355.5, 327.85],
  ],
  rect(1302.2, 362, 1310.95, 371.6),
  rect(1365.55, 362.15, 1374.35, 371.85),
  ...doors.map((x, i) => {
    const a = [1310.95, 1317.15, 1344.25, 1360.45][i]
    const b = [1317.15, 1332.25, 1360.45, 1365.55][i]
    const z = i < 2 ? 362 : 362.15
    return [
      [a, z],
      [a, z + 6.35],
      [b, z + 6.35],
      [b, z],
      [x + 1.36, z],
      [x + 1.36, z + 2.3],
      [x - 1.36, z + 2.3],
      [x - 1.36, z],
    ]
  }),
]

// From the southern grove, looking up at the sign and the rounded bay.
export const view = [center, 2.2, 396.5, center, 6.5, 371.7]

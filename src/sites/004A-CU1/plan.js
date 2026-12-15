import { rect } from '../../plan-ring.js'

// Public exterior masses. The cooling screen and the hall share a wall.
// The narrower south end is an enclosed yard, not another occupied floor.
export const bank = rect(1024.25, 365.3, 1034.55, 419.3)
export const hall = rect(1034.55, 365.3, 1049.86, 419.3)
export const bay = rect(1049.86, 374.35, 1056.08, 383.76)
export const yard = rect(1034.55, 419.3, 1046.44, 443.5)
export const fanRows = Array.from({ length: 4 }, (_, i) => 371.93 + 13.56 * i)

export const aprons = [
  rect(1023.25, 365.3, 1024.25, 419.3),
  rect(1049.86, 365.3, 1051.74, 419.3),
  rect(1049.86, 373.2, 1057.18, 384.66),
  rect(1046.44, 419.3, 1049.86, 443.5),
  rect(1034.55, 443.5, 1049.86, 447.15),
]

// Do not populate the roof, projecting bay, enclosed yard or its walkway
// with automatic roadside planting.
export const utilityReserve = [1023, 364, 34.5, 83.2]

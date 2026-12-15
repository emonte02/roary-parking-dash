import { rect } from '../../plan-ring.js'

// Each section widens to the east. The glasshouse has a straight west wall.
export const ranges = [
  // north end, south end, east wall, eave, ridge
  [237.85, 242.85, 1260.85, 8.15, 11.12],
  [242.85, 249.1, 1262.65, 9.15, 12.43],
  [249.1, 256.5, 1264.5, 9.95, 13.48],
]
export const west = 1248.45
const hall = [
  [1232.45, 259.5],
  [1232.45, 269.9],
  [1235.55, 271.75],
  [1242.05, 271.75],
  [1245.15, 269.9],
  [1245.15, 259.5],
]
const link = rect(1245.15, 259.5, 1259.6, 267.1)
const south = rect(1248.35, 267.1, 1259.6, 285.55)

// The entrance canopy spans part of the gap, with a clear walk beneath it.
export const WC = [hall, link, south, ...ranges.map(([a, b, east]) => rect(west, a, east, b))]
export const view = [1234.4, 2.35, 234.6, 1245.2, 4.6, 254.4]

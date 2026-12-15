import { rect } from '../../plan-ring.js'

// Separate at grade. The gallery roofs connect the wings at either end
// of the garden, but neither crossing is part of a solid footprint.
export const OE = [
  rect(1242.15, 356.1, 1249.8, 431.55),
  rect(1262.2, 362, 1286.15, 431.55),
  [
    [1246.9, 326],
    [1246.9, 351.8],
    [1286.8, 351.8],
    [1286.8, 334.6],
    [1293, 334.6],
    [1293, 325.5],
    [1288.5, 325.5],
    [1285.8, 322.6],
    [1283.4, 325],
    [1280.5, 322.1],
    [1282.6, 320],
    // Recess the angled dock wall at the two paved service turns.
    [1278.8, 316.2],
    [1274.1, 321],
    [1275.6, 323.1],
    [1275.6, 334.4],
    [1262, 334.4],
    [1262, 326],
  ],
  rect(1258.9, 435.65, 1286.15, 439.55),
  rect(1288.5, 350.9, 1293.4, 355.85),
  rect(1288.5, 431.85, 1293.4, 436.65),
]

// Look straight up the south approach. Also used for the on-foot landing.
export const view = [1255.9, 2.25, 463, 1255.9, 4.1, 431]

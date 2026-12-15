import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'

const views = {
  bike1: { from: [508, 2, 348], to: [492, 3, 352], fov: 56, portrait: false },
  bike2: { from: [496, 2, 370], to: [490, 3, 356], fov: 56, portrait: true },
  bike6: { from: [506, 1.75, 324], to: [507, 2, 334], fov: 56, portrait: true },
  bike8: { from: [515, 2, 361], to: [507, 2, 355], fov: 56, portrait: false },
  bike9: { from: [501, 1.75, 345], to: [508, 2, 357], fov: 56, portrait: false },
  sun1: { from: [844, 2, 236], to: [864, 3, 225], fov: 56, portrait: false },
  sun3: { from: [862, 1.7, 231], to: [860, 3, 218], fov: 56, portrait: true },
  eastlot1: { from: [1469, 2, 185], to: [1488, 3, 192], fov: 56, portrait: true },
  eastlot3: { from: [1499, 2, 174], to: [1488, 3, 192], fov: 56, portrait: false },
  pond1: { from: [1043, 1.7, 498], to: [1038, 1.7, 488], fov: 56, portrait: false },
  pond4: { from: [1044, 1.7, 488], to: [1038, 1.9, 491], fov: 56, portrait: true },
  shade1: { from: [549, 2, 844], to: [545, 2, 858], fov: 56, portrait: false },
  shade2: { from: [554, 1.75, 862], to: [544, 2, 858], fov: 56, portrait: true },
  boats1: { from: [249, 2, 595], to: [260, 2, 577], fov: 56, portrait: false },
  boats3: { from: [252, 1.78, 600], to: [261, 1.8, 611], fov: 56, portrait: true },
}
const routes = []
function pair(id, points, mode = 'walk', end = 0) {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode, y: end })
}
// Both crossings from the garage-side walk reach the Bike Shop deck.
pair(
  'ramp',
  [
    [522, 344.24],
    [502.7, 344.24],
    [499.05, 344.24],
    [499.05, 344.9],
    [499.05, 355.7],
  ],
  'walk',
  0.85,
)
pair(
  'steps',
  [
    [522, 364.45],
    [502.67, 364.45],
    [502.67, 357.3],
    [501.3, 357.3],
    [499.05, 357.3],
  ],
  'walk',
  0.85,
)
pair('north-pad', [
  [502.7, 334],
  [504.9, 334],
  [505.8, 333.25],
  [507.36, 333.25],
])
pair('north-spur', [
  [507.3, 344.24],
  [507.3, 336.9],
  [505.85, 336.51],
  [505.85, 333.25],
])
pair('south-spur', [
  [501.3, 357.3],
  [505.75, 356.72],
  [505.75, 355.15],
  [510.6, 355.15],
])
for (const x of [505.75, 508.59])
  pair('picnic-' + x, [
    [507.2, 344.24],
    [507.2, 351.82],
    [x, 351.82],
    [x, 358.48],
    [507.15, 358.48],
    [507.15, 364.45],
  ])
for (const x of [502.25, 502.7, 503.15])
  pair('shop-walk-' + x, [
    [x, 325],
    [x, 364.45],
  ])
pair(
  'lane',
  [
    [517.6, 353],
    [517.55, 374],
    [517.15, 380],
    [516, 385],
    [514.7, 390],
  ],
  'drive',
)
pair(
  'bay',
  [
    [1497.4, 183],
    [1497.4, 198],
    [1497.54, 202.9],
  ],
  'drive',
)
pair(
  'empowerment',
  [
    [1497.54, 202.9],
    [1495.6, 202.9],
    [1494.3, 201.2],
    [1492.08, 200],
    [1492.06, 197.05],
    [1491.84, 197.05],
  ],
  'walk',
  0.8,
)
pair(
  'switchback',
  [
    [1494.12, 201.5],
    [1494, 195],
    [1494, 191.25],
    [1494.1, 184],
    [1492.25, 184],
    [1492.16, 192.03],
    [1491.88, 192.03],
  ],
  'walk',
  0.8,
)
pair('health', [
  [1497.54, 202.9],
  [1495.72, 205.1],
  [1488.9, 205.1],
  [1484, 204.5],
  [1484, 208.6],
  [1481, 209],
  [1481, 229],
  [1480, 232],
  [1476, 236],
  [1476, 248],
  [1477, 258],
])
pair(
  'west-ramp',
  [
    [852.9, 233.12],
    [853.462, 229.884],
    [853.006, 215.191],
    [854.812, 213.735],
    [858.575, 213.759],
    [856.319, 225.128],
    [858.359, 225.533],
    [859.175, 228.617],
    [861.778, 228.676],
    [863.273, 228.5],
  ],
  'walk',
  0.72,
)
pair(
  'east-ramp',
  [
    [877.3, 234.25],
    [877.02, 229.154],
    [876.648, 217.16],
    [874.959, 216.684],
    [872.765, 227.739],
    [871.058, 227.4],
    [871.226, 228.463],
    [867.276, 228.536],
    [867.272, 228.376],
  ],
  'walk',
  0.72,
)
pair('crossing', [
  [839.8, 233.12],
  [857, 233.53],
  [879.85, 233.55],
  [894, 232.14],
  [900.7, 230.77],
  [904, 231.43],
  [904, 253.5],
])
pair(
  'university',
  [
    [906, 239.8],
    [896, 239.7],
    [883, 241.2],
    [875, 242.95],
    [866, 242.65],
    [851, 240.9],
    [839, 238.6],
    [829, 236.2],
  ],
  'drive',
)
pair('stadium', [
  [547.65, 845],
  [547.91, 853.32],
  [546.24, 855.05],
  [543.83, 857.77],
  [540.88, 861.1],
])
pair('trail', [
  [550.6, 840],
  [550.6, 857.2],
  [549.1, 857.2],
  [546.24, 855.05],
  [543.83, 857.77],
])
pair('pond', [
  [1016, 499.3],
  [1026, 503.8],
  [1044.9, 513.55],
  [1042.65, 501],
  [1042.65, 490.89],
  [1039.58, 490.24],
])
pair('lot', [
  [1086.1, 462.6],
  [1085, 466.7],
  [1074, 465.9],
  [1064, 463.1],
  [1050, 459.1],
  [1038, 457],
  [1039.25, 463],
  [1041.15, 470],
  [1042.7, 480],
  [1042.65, 490.89],
  [1039.58, 490.24],
])
// The northern boat row occupies the former diagonal at Z 579.5.
for (const offset of [-0.4, 0, 0.4])
  pair('around-bows-' + offset, [
    [265, 579.5],
    [264.6, 581.85 + offset],
    [251, 581.85 + offset],
    [250, 582],
    [247.54, 582],
    [247.51, 580.4],
  ])
pair('shed', [
  [247.51, 580.4],
  [251, 581.4],
  [260, 581.4],
])
for (const x of [255.78, 256, 256.22])
  pair('vessels-' + x, [
    [x, 608.4],
    [x, 640],
  ])
pair('trailer-turn', [
  [241.65, 607],
  [241.4, 597.5],
  [248.4, 597.5],
  [251, 600],
  [251, 609.8],
  [248.56, 611.2],
  [248.59, 612.74],
])
const paving = [
  [502.7, 334],
  [504.7, 334],
  [507.3, 337.1],
  [507.3, 339.5],
  [499.05, 344.74],
  [514, 344.24],
  [518.1, 344.24],
  [502.7, 347.82],
  [502.7, 352.1],
  [507.2, 349.86],
  [507.2, 351.37],
  [504.58, 356.75],
  [501, 357.3],
  [507.15, 359.08],
  [502.7, 360.03],
  [502.7, 362.98],
  [514, 364.45],
  [518, 364.45],
  [1488.9, 204.22],
  [1497.4, 197],
  [853, 233.54],
  [870, 233.54],
  [885, 232.97],
  [900.7, 230.77],
  [904, 231.5],
  [547.91, 853.32],
  [546.24, 855.05],
  [549.1, 857.2],
  [1022.1, 501.96],
  [1041.8, 490.7],
  [253, 575.1],
  [261, 585.6],
  [254, 611.6],
  [261.85, 607.9],
]
const targets = paving.map(([x, z]) => ({
  id: 'surface-' + [x, z],
  ray: [
    [x, 0.46, z],
    [x, -0.025, z],
  ],
  ignoreFoliage: true,
}))
const spec = { center: [860, 430], span: 1400, views, targets, routes }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/edges-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
const failures = Object.entries(run.blocked).filter(([, v]) => v !== null)
for (const { id } of targets) if (!Number.isFinite(run.rays[id])) failures.push([id, run.rays[id]])
assert.deepEqual(failures, [])
console.log(routes.length, 'campus edge directions and', targets.length, 'pavement connections pass')

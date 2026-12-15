import { campusPoint as rb, center } from '../src/sites/011-RB/plan.js'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'
import { arcEdge } from '../src/sites/CW8-CW8/plan.js'
import { eastWalk } from '../src/sites/052-MANGO/plan.js'
const views = {
  approach: { from: [826.8, 2.34, 509], to: [855.3, 11.93, 476.8], fov: 51 },
  bend: { from: [911.55, 3.07, 486], to: [901, 2.3, 474.5], fov: 46 },
  ryder: { from: [946.7, 2.2, 417.5], to: [947.4, 6.2, 444], fov: 55, portrait: true },
  business: { from: [921, 1.85, 420], to: [900, 7.5, 426.6], fov: 55 },
  colonnade: { from: [851, 2.25, 288.78], to: [869, 3.75, 288.2], fov: 54 },
  gate: { from: [933.9, 2.65, 138.4], to: [916.3, 2.41, 174], fov: 48, portrait: true },
}
const routes = []
function pair(id, points, mode = 'walk', y = 0) {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode, y })
}
pair(
  'west-stair',
  [
    [851.478, 396.683],
    [843.855, 388.166],
  ],
  'walk',
  5.03,
)
pair(
  'east-stair',
  [
    [873.073, 394.991],
    [883.617, 398.854],
  ],
  'walk',
  5.03,
)
pair('west-bridge', [
  [824.25, 374],
  [829.7, 374],
  [835.2, 374],
])
pair('ziff-crossing', [
  [842.13, 291],
  [850, 288.6],
  [861, 288.8],
])
pair('ziff-east', [
  [917.45, 270.55],
  [933, 270.6],
])
pair('ziff-cbc', [
  [917.5, 335],
  [917.5, 342],
  [917.5, 353],
])
pair(
  'cbc-ryder',
  [
    [918.5, 429],
    [918.5, 435],
    [918.5, 436.2],
    rb([10.38, -9.3]),
    rb([10.38, 1.45]),
    rb([26.7, 1.45]),
    rb([28.65, 0.9]),
  ],
  'walk',
  0.62,
)
pair('cbc-mango', [[909, 432], ...eastWalk.toReversed()])
for (const offset of [-0.93, 0, 0.93])
  pair('covered' + offset, [[894.8, 476.87 + offset], ...arcEdge(offset)])
pair('end-ryder', [
  [907.4, 474.1],
  [909.35, 472.2],
  [911.3, 469.6],
])
// Approach by the stair openings and turn under the arcade. Descend
// from landing height rather than attempting to cross a handrail at grade.
for (const side of [-1, 1]) {
  const point = (x, z) => rb([center + side * (center - x), z])
  pair(
    'north' + side,
    [[side === -1 ? 934.5 : 960.5, 432.3], point(23.2, -8), point(23.2, -1.5), point(29.45, -1.12)],
    'walk',
    0.62,
  )
}
pair('west-loggia', [
  [835, 476.6],
  [893.8, 476.6],
  [893.8, 447.9],
])
pair('lobby', [
  [858.92, 481],
  [858.92, 475.08],
])
pair('island', [
  [919.6, 171.5],
  [919.53, 177.8],
  [918.71, 180.3],
  [916.7, 181.88],
  [915.37, 182.15],
  [912.65, 181.66],
  [910.99, 180.14],
  [910.45, 178.3],
  [910.42, 174.8],
])
pair(
  'drive-up',
  [
    [919, 157.5],
    [915, 159],
    [912.6, 161.8],
    [910.4, 165.9],
    [909.42, 169.5],
    [909.1, 179],
    [909.2, 182.5],
    [910.7, 186],
    [913, 190],
    [917.3, 192],
    [920.5, 193],
  ],
  'drive',
)
pair(
  'north-drive',
  [
    [929, 155],
    [926.4, 168],
    [925.1, 177],
    [924.6, 190],
  ],
  'drive',
)
pair(
  'cbc-drive',
  [
    [834.7, 436.4],
    [861.4, 436.4],
  ],
  'drive',
)
pair(
  'west-drive',
  [
    [846, 282],
    [846, 300],
  ],
  'drive',
)
pair(
  'median',
  [
    [926.66, 266],
    [927.55, 330],
  ],
  'drive',
)
pair(
  'east-drive',
  [
    [964.4, 267.5],
    [965.5, 334],
  ],
  'drive',
)
const spec = { center: [888, 390], span: 315, views, routes, targets: [] }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/business-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }, null, 2))
console.log('Local checks saved in', dir)
assert.deepEqual(
  Object.entries(run.blocked).filter(([, p]) => p !== null),
  [],
  'Business route obstruction',
)
console.log(routes.length, 'routes clear')

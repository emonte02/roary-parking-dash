import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'
import { studioWalk } from '../src/sites/CW3-CW3/plan.js'
import { healthLink, groveLink } from '../src/sites/CW5-CW5/plan.js'
import { southWalk } from '../src/studio-site.js'
import { stair } from '../src/sites/010-BT/plan.js'

const views = {
  court: { from: [1020, 1.74, 301], to: [1035.8, 5.34, 286.1], fov: 55 },
  canopy: { from: [1080.6, 1.86, 281.9], to: [1042, 3.5, 277], fov: 53 },
  fromBay: { from: [1109, 1.77, 277.1], to: [1063, 2.12, 277.68], fov: 54, portrait: true },
  stair: { from: [977.1, 1.65, 349], to: [992.8, 3.1, 351.95], fov: 49 },
  conservatory: { from: [1234.4, 2.35, 234.6], to: [1245.2, 4.6, 254.4], fov: 54, portrait: true },
  laboratory: { from: [1338.25, 2.2, 396.5], to: [1338.25, 6.5, 371.7], fov: 55, portrait: true },
  east: { from: [1399.8, 1.84, 359.2], to: [1371.6, 4.8, 359], fov: 55 },
  boulevard: { from: [966, 2.7, 368.5], to: [993, 4.25, 350], fov: 52 },
}
const routes = []
function both(id, points, mode = 'walk', upper = 0) {
  routes.push({ id, mode, points }, { id: id + '-reverse', mode, points: points.toReversed(), y: upper })
}
for (const offset of [-0.93, 0, 0.93]) {
  both(
    'courtyard' + offset,
    studioWalk.map(([x, z]) => [x, z + offset]),
  )
  both('lab' + offset, [
    [1287.5, 359 + offset],
    [1303.3, 359 + offset],
    [1310.3, 359 + offset],
  ])
}
both('workshop-parking', [
  [1101, 277],
  [1108, 277],
  [1108, 269.39],
  [1113.86, 269.39],
])
both('courtyard-gate', [
  [1045, 244],
  [1044.35, 248],
  [1044.8, 254],
  [1048.5, 260],
  [1048.5, 274],
])
both('south-studios', [
  [1032.5, 304],
  [1032.5, 335.6],
  [992.2, 335.6],
  [992.2, 351],
  [992.6, 351],
])
both(
  'porch',
  [
    [974, 353.1],
    [992.56, 353.1],
  ],
  'walk',
  stair.top,
)
both('conservatory', [
  [1242.08, 305.8],
  [1242.08, 287],
])
both('conservatory-link', [[1243.2, 306], ...southWalk])
both('health', healthLink)
both('grove', groveLink)
both('laboratory-approach', [
  [1338.25, 396.5],
  [1338.25, 375.3],
])
both(
  'chemistry-lot',
  [
    [1298, 286],
    [1304, 286],
    [1304, 282.16],
    [1309.5, 282.16],
  ],
  'drive',
)
both(
  'studio-aisle',
  [
    [1121, 258],
    [1121, 287],
  ],
  'drive',
)
both(
  'west-drive',
  [
    [966, 318],
    [966, 382],
  ],
  'drive',
)
for (const [x, z] of [
  [1113.86, 269.39],
  [1114.13, 274.89],
])
  both(
    'studio-bay' + z,
    [
      [1121, z],
      [x, z],
    ],
    'drive',
  )
const spec = { center: [1184, 319], span: 480, views, routes, targets: [] }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/studio-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }, null, 2))
console.log('Local checks saved in', dir)
console.table(run.cost)
assert.deepEqual(
  Object.entries(run.blocked).filter(([, p]) => p !== null),
  [],
  'Studio and laboratory obstructions',
)
console.log(routes.length, 'routes clear')

import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'
import { eastWalk, eastCrossings } from '../src/medical-site.js'
import { link } from '../src/sites/044-ACC/plan.js'
import { origin } from '../src/sites/039-AHC3/plan.js'

const views = {
  court: { from: [1399, 7.3, 401], to: [1422, 3.7, 409], fov: 52 },
  approach: { from: [1384.5, 2.1, 468], to: [1385, 5.7, 435], fov: 56, portrait: true },
  stair: { from: [1448.5, 2.3, 471], to: [1447.6, 3.4, 431], fov: 58 },
  link: { from: [1465, 2.7, 412.2], to: [1435, 6, 411.8], fov: 52 },
  crosswalk: { from: [1486.5, 1.95, 324.2], to: [1451, 8.3, 323.5], fov: 56, portrait: true },
  service: { from: [1463, 3, 360], to: [1452, 3, 350], fov: 53 },
}
const routes = []
function pair(id, points, mode = 'walk', y = 0) {
  routes.push({ id, mode, points, y }, { id: id + '-back', mode, points: points.toReversed(), y })
}
pair('west-parking', [
  [1387.55, 472.09],
  [1387.55, 469],
  [1384.6, 464],
  [1384.6, 423.1],
  [1444.65, 423.1],
  [1444.65, 423.55],
])
pair(
  'west-turn',
  [
    [1426, 478],
    [1392, 478],
    [1389, 477],
    [1387.55, 475],
    [1387.55, 472.09],
  ],
  'drive',
)
pair(
  'service-drive',
  [
    [1475.5, 443],
    [1474, 455.5],
    [1473.2, 458.5],
    [1471, 460.7],
    [1468, 461.5],
    [1408, 461.5],
  ],
  'drive',
)
pair('service-loop', [
  [1414, 471.67],
  [1448.5, 471.67],
  [1448.5, 473.02],
  [1464, 473.02],
  [1462, 465.4],
  ...eastWalk.slice(5).toReversed(),
  [1444, 414],
])
pair('door', [
  [1448.5, 471.6],
  [1448.1, 457.85],
  [1447.68, 446],
  [1447.68, 408],
])
for (const x of [1440.02, 1444, 1447.98])
  pair('beneath' + Math.round(x), [
    [x, 408],
    [x, 419],
  ])
pair('west-arcade', [
  [1369, 424.7],
  [1376, 424.7],
  [1384.6, 423.1],
  [1394.5, 423.1],
  [1394.5, 423.39],
])
pair('court', [
  [1394.6, 359],
  [1398.8, 363.1],
  [1403.92, 367.2],
  [1403.6, 368.34],
  [1438.18, 402.92],
  [1434.92, 406.17],
  [1438.4, 408.6],
  [1444, 408.6],
  [1444, 419],
])
for (const z of [402.9, 410])
  pair('sphere' + Math.floor(z), [
    [1411, z],
    [1423, z],
  ])
pair('blade', [
  [1444, 412.45],
  [1469.2, 412.45],
])
pair('portal', [
  [1450.35, 410],
  [1450.35, 405],
  [1451.21, 402.19],
])
for (const { x, z, west, east } of eastCrossings)
  pair('curbs' + Math.round(z), [
    [west, z],
    [x, z],
    [east, z],
  ])
const nursing = (u, v) => [origin[0] + (u - v) * Math.SQRT1_2, origin[1] + (u + v) * Math.SQRT1_2]
pair('diagonal', [
  [1405.6, 359.6],
  [1410, 355.6],
  [1419.1, 346.5],
  [1427.8, 337],
  nursing(64, 35.5),
  nursing(64, 26.85),
  nursing(11, 26.85),
  nursing(11, 25.1),
])
pair('stair-return', [[1387.88, 266], [1387.88, 267.2], nursing(-6, 12.35), nursing(-5.36, 12.35)])
pair('lecture', [
  [1410, 263.2],
  [1413.5, 267.05],
  nursing(11, -3.1),
  nursing(27, -1.7),
  nursing(35, -1.8),
  nursing(35, 6.15),
])
pair('crescent', [[1457, 291.45], [1454, 308], nursing(64, 0), nursing(64, 26.7)])
pair('lot14', [
  [1499.75, 407.23],
  [1494.5, 407.23],
  [1490, 397],
  [1489, 382.1],
  [1487.55, 364],
  [1486.67, 345],
  [1486.5, 324.2],
  [1474.6, 324.2],
  [1460, 324.2],
  [1454.1, 313.2],
  nursing(64, 1),
  nursing(64, 26.8),
  nursing(50.7, 26.8),
  nursing(50.7, 24.38),
])
pair(
  'lot14-park',
  [
    [1505.75, 407.23],
    [1499.75, 407.23],
  ],
  'drive',
)
pair('apron', [[1465, 343.7], [1463.9, 346.5], [1456.6, 354.2], [1455, 352.6], nursing(94.44, 25)])
const targets = []
for (const offset of [-0.92, 0, 0.92]) {
  const x = link.x + offset
  pair(
    'link' + offset,
    [
      [x, 98.6],
      [x, 116],
    ],
    'walk',
    link.y,
  )
  pair('grade' + offset, [
    [x, 103],
    [x, 78.7],
  ])
  for (const z of [104.5, 105.05, 106, 108.9]) {
    targets.push({
      id: 'lintel' + offset + '-' + z,
      ray: [
        [x, 4.3, z],
        [x, 7.1, z],
      ],
    })
  }
}
pair('entry', [
  [1462, 108],
  [1462, 97],
  [1438, 97],
  [1435.65, 89],
  [1435.65, 85],
  [1431.34, 85],
])
pair('shopfront', [
  [1338.5, 202.1],
  [1455.5, 202.1],
  [1455.5, 151],
  [1462, 151],
  [1462, 100],
])
pair('market', [
  [1399, 202],
  [1399, 212],
])
pair('west', [
  [1340, 200],
  [1340, 100],
])
pair(
  'east-curb',
  [
    [1471.3, 185],
    [1471.3, 95],
  ],
  'drive',
)
pair(
  'loading',
  [
    [1330, 89],
    [1367, 89],
  ],
  'drive',
)
// Follow the corrected west curb cut in both directions. The old AHC4
// approach at z140 now ends on the sidewalk north of the parking ramp.
pair(
  'pg5-turn',
  [
    [1324, 216],
    [1331.5, 207],
    [1331.4, 176],
    [1331.1, 164],
    [1331.6, 157],
    [1335, 152.5],
    [1339, 151.5],
    [1343, 151.5],
  ],
  'drive',
)
const spec = { center: [1441, 385], span: 218, views, routes, targets }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/medical-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }, null, 2))
assert.deepEqual(
  Object.entries(run.blocked).filter(([, hit]) => hit !== null),
  [],
)
assert.deepEqual(
  Object.entries(run.rays).filter(([, hit]) => hit !== null),
  [],
)
console.log(routes.length, 'routes and', targets.length, 'overhead checks clear')

import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'
import { promenade } from '../src/arts-site.js'

const views = {
  lake: { from: [1184, 4.7, 829], to: [1247, 7, 846], fov: 55 },
  gallery: { from: [1306, 2.1, 825], to: [1264, 7, 865], fov: 58, portrait: true },
  research: { from: [1272, 2.35, 818], to: [1257, 7, 789], fov: 55 },
  chapel: { from: [1466, 2.4, 582], to: [1516, 7, 578], fov: 58, portrait: true },
  cut: { from: [1488, 2.4, 671], to: [1444, 7, 650], fov: 56 },
  tower: { from: [930, 2.6, 626], to: [926, 5, 605], fov: 56, portrait: true },
}
const routes = []
function pair(id, points, mode = 'walk') {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode })
}
// Keep the through path usable at the join and on both sides of the centerline.
for (const offset of [-1.12, 0, 1.12]) {
  const x = promenade.x + offset
  pair('promenade' + offset, [
    [x, 752],
    [x, 893],
  ])
}
pair('research-north', [
  [1246.2, 748],
  [1246.2, 752],
])
pair('arcade', [
  [1306, 755.8],
  [1306, 899],
  [1305.07, 912.17],
  [1302.41, 917.4],
])
pair('north-spoke', [
  [1272.25, 759],
  [1306, 777],
  [1272.25, 799],
])
pair('center-spoke', [
  [1272.25, 800],
  [1314, 800],
])
pair('museum-approach', [
  [1272.25, 800],
  [1306, 822.4],
  [1305.5, 825],
  [1304.2, 827],
  [1274.5, 868],
  [1272.25, 870],
])
pair('museum-landing', [
  [1306, 891.6],
  [1281, 876.4],
  [1272.25, 871],
])
pair('south-curve', [
  [1272, 890],
  [1272, 898],
  [1272.7, 903.84],
  [1278.74, 913.25],
  [1282.26, 919.1],
])
for (const z of [789, 811])
  pair('garage-crossing' + z, [
    [1306, z],
    [1327, z],
  ])
pair(
  'garage-turn',
  [
    [1320, 773],
    [1320, 820],
  ],
  'drive',
)
pair(
  'research-drive',
  [
    [1200, 725],
    [1199.9, 734],
    [1199.4, 740],
    [1201.45, 745.5],
    [1206.7, 749.1],
    [1213, 752.75],
  ],
  'drive',
)
pair('tower-bay', [
  [908.95, 624.23],
  [915, 624.23],
  [918.8, 620],
  [918.8, 615],
])
pair('tower-crossing', [
  [930, 630],
  [930, 615],
])
pair(
  'tower-aisle',
  [
    [915, 641],
    [915, 621],
    [919, 619],
    [936, 619],
  ],
  'drive',
)
pair(
  'tower-parking',
  [
    [915, 624.23],
    [908.95, 624.23],
  ],
  'drive',
)
pair('north-slot', [
  [1412.84, 599.71],
  [1407.8, 597.8],
  [1399, 604],
  [1403.15, 616.53],
])
pair(
  'north-court',
  [
    [1454, 578],
    [1435, 578],
    [1424, 581],
    [1416, 589],
    [1412.84, 599.71],
  ],
  'drive',
)
pair(
  'east-loop',
  [
    [1463.5, 535.8],
    [1461, 555],
    [1461, 570],
    [1462.4, 581.9],
    [1472, 598],
    [1482, 617],
    [1477.4, 628.54],
    [1475.2, 671.3],
  ],
  'drive',
)
pair(
  'chapel-drive',
  [
    [1472, 598],
    [1485, 598],
    [1497, 601.5],
    [1505, 605.5],
    [1512, 610],
  ],
  'drive',
)
pair('lake-crossing', [
  [1455, 535.8],
  [1471.84, 535.8],
  [1470.9, 544],
  [1470.1, 558],
  [1470.74, 575],
  [1471.6, 580],
  [1476, 580],
])
pair('chapel-west', [
  [1454, 584.4],
  [1462.4, 581.9],
  [1471, 580],
  [1475, 580],
])
pair('bell-court', [
  [1504, 601],
  [1504, 599],
  [1517, 599],
  [1528.4, 601],
  [1539, 598.65],
  [1554, 595.45],
  [1554, 598.2],
])
pair('east-sidewalk', [
  [1455.3, 583.62],
  [1463, 596],
  [1472.64, 615.65],
  [1473.19, 621],
  [1469.84, 639],
  [1468.9, 661],
  [1468.58, 675],
  [1465, 681.4],
  [1457, 696],
  [1454.1, 701.9],
  [1447.1, 712.3],
])
pair('lot-three-cut', [
  [1464, 648],
  [1470, 648],
  [1471, 627.7],
  [1483.35, 629.3],
  [1507.57, 647.57],
])
pair('east-crossing', [
  [1466, 671.3],
  [1481, 671.3],
])
for (const z of [654.4, 663.6])
  for (const offset of [-1.12, 0, 1.12])
    pair('mall' + z + '-' + offset, [
      // Bend around the bookstore handrail where the paths meet.
      [1352, (z > 660 ? 663 : z) + offset],
      [1354.83, z + offset],
      [1368, z + offset],
    ])
for (const z of [684, 694])
  pair('bronzes' + z, [
    [1366, z],
    [1439, z],
  ])
const targets = []
for (const [x, z] of [
  [1272.25, 809],
  [1272.25, 871],
  [1306, 825],
  [1306, 789],
  [1306, 811],
  [930, 616.5],
  [918.8, 616.9],
  [1457, 696],
  [1471, 580],
  [1504, 599],
  [1554, 595],
  [1399, 604],
]) {
  for (const dx of [-0.5, 0, 0.5]) {
    targets.push({
      id: 'clear-' + x + '-' + z + '-' + dx,
      ray: [
        [x + dx, 0.25, z],
        [x + dx, 2.6, z],
      ],
      ignoreFoliage: true,
    })
  }
}
const spec = { center: [1272, 760], span: 650, views, routes, targets }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/arts-')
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

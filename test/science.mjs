import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'
import { flights, levels } from '../src/sites/042-AHC4/plan.js'
import { stair } from '../src/sites/043-AHC5/plan.js'

const views = {
  promenade: { from: [1173, 1.9, 343], to: [1172, 6.8, 307], fov: 52 },
  canopy: { from: [1125.24, 2.1, 243.16], to: [1136.16, 1.8, 253], fov: 52 },
  terrace: { from: [1306.26, 2, 435], to: [1306.26, 6, 411], fov: 55, portrait: true },
  gallery: { from: [1390, 1.98, 271], to: [1375, 5.42, 273], fov: 55 },
  crossing: { from: [1288, 2.6, 291], to: [1315, 5, 276], fov: 51 },
  garden: { from: [1471, 2, 222], to: [1471, 7.8, 239], fov: 61, portrait: true },
}
const routes = []
function pair(id, points, mode = 'walk', y = 0) {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode, y })
}
for (const [x, z] of [
  [1113.86, 269.39],
  [1114.13, 274.89],
]) {
  pair(
    'parking' + z,
    [
      [x, z],
      [1121, z],
    ],
    'drive',
  )
  pair('yard' + z, [
    [x, z],
    [1126.75, z],
    [1126.75, 257.65],
    [1142, 257.65],
  ])
}
pair('shed-doors', [
  [1126.75, 257.65],
  [1126.75, 249.2],
  [1139.98, 249.2],
  [1139.98, 250.7],
])
for (const x of [1158.69, 1187.93])
  pair('portico' + x, [
    [x, 316],
    [x, 335.4],
    [1173.7, 335.4],
    [1165, 345.6],
    [1159.7, 354],
  ])
for (const x of [1168.4, 1176.9])
  pair('planter' + x, [
    [x, 318.5],
    [x, 326],
  ])
pair('wertheim', [
  [1205, 255.2],
  [1220, 255.2],
  [1236, 255.2],
])
pair(
  'stocker',
  [
    [1306.26, 428.7],
    [1306.26, 418.5],
  ],
  'walk',
  0.48,
)
pair(
  'terrace',
  [
    [1295.1, 421.19],
    [1305, 421.19],
  ],
  'walk',
  0.48,
)
pair('oe-stocker', [
  [1278, 433.57],
  [1287.35, 433.57],
  [1287.35, 428.7],
  [1306.26, 428.7],
])
pair('chemistry-stocker', [
  [1338.25, 380],
  [1338.25, 394.68],
  [1297.18, 394.68],
  [1297.18, 407],
])
pair(
  'chemistry-lot',
  [
    [1298, 286],
    [1304, 286],
    [1304, 282.16],
    [1309.5, 282.16],
  ],
  'drive',
)
pair('chemistry-span', [
  [1307, 269],
  [1322, 269],
])
pair('chemistry-ahc4', [
  [1318.7, 266.9],
  [1318.7, 296],
])
pair('grove-diagonal', [
  [1350.9, 312.2],
  [1367.94, 294.31],
  [1381.2, 280.86],
])
pair('grove-bend', [
  [1346, 286.08],
  [1354.87, 286.66],
  [1361.2, 289.4],
  [1367.94, 294.31],
  [1372.8, 299.4],
  [1377.42, 308.72],
])
pair('gallery-crossing', [
  [1365, 269],
  [1384, 269],
])
pair('gallery-walk', [
  [1369.5, 266.5],
  [1384, 281],
])
pair('east-return', [
  [1387.88, 266],
  [1387.88, 229],
  [1393, 229],
  [1396, 229],
  [1396, 239.7],
])
const steps = [[flights[0].x, 252.6]]
for (let level = 1; level < levels.length; level++) {
  for (const leg of flights) steps.push([leg.x, leg.z], [leg.end, leg.north])
  steps.push([1314.1, 239.25])
  if (level < levels.length - 1) steps.push([1317.73, 239.25], [1317.73, 252.38], [1313.4, 252.38])
}
pair('angled-stair', steps, 'walk', levels.at(-1))
pair('garden-stair', [
  [stair.x, stair.north - 1],
  [stair.x, stair.south + 1],
])
pair('garden-under', [
  [1414, 253.65],
  [1476, 253.65],
])
pair('garden-bypass', [
  [1467, 232],
  [1467, 273],
])
for (const x of [1457.5, 1481])
  pair('crossing' + x, [
    [x, 209],
    [x, 234.8],
  ])
const spec = { center: [1307, 327], span: 402, views, routes, targets: [] }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/science-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }, null, 2))
console.log('Local checks saved in', dir)
assert.deepEqual(
  Object.entries(run.blocked).filter(([, p]) => p !== null),
  [],
  'Science route obstruction',
)
console.log(routes.length, 'routes clear')

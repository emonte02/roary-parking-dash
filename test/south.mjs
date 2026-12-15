import { southDrives } from './south-drives.js'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'

const views = {
  avenue: { from: [1623.35, 3.5, 761], to: [1623.5, 3.95, 686.5], fov: 44 },
  porch: { from: [1623.5, 2.1, 707], to: [1623.5, 4.2, 684], fov: 54, portrait: true },
  studio: { from: [447.1, 2.15, 932.1], to: [440.5, 3.54, 946.25], fov: 54, portrait: true },
  stairs: { from: [422, 3.2, 919], to: [416, 3.4, 945], fov: 48 },
  circle: { from: [174, 3.6, 845], to: [205.8, 4, 814], fov: 49 },
  entrance: { from: [209, 2.15, 834], to: [206.7, 4.5, 815], fov: 51, portrait: true },
  arcades: { from: [1264.4, 9, 941.3], to: [1290, 5, 995], fov: 56 },
  music: { from: [1293.66, 2.15, 927.64], to: [1294.55, 3.6, 953], fov: 60, portrait: true },
}
const routes = []
function pair(id, points, mode = 'walk', end = 0) {
  routes.push({ id, points, mode }, { id: id + '-back', y: end, points: points.toReversed(), mode })
}
for (const [id, path] of Object.entries(southDrives)) pair(id, path, 'drive')

for (const d of [-0.72, 0, 0.72]) {
  pair(
    'house-front' + d,
    [
      [1623.5 + d, 705.25],
      [1623.5 + d, 685.3],
    ],
    'walk',
    0.64,
  )
  pair('house-link' + d, [
    [1605.9 + d, 668],
    [1605.9 + d, 694],
  ])
  pair('storm-front' + d, [
    [209 + d, 835.1],
    [209 + d, 831],
    [206.82 + d, 825],
    [206.76 + d, 815.78],
  ])
  pair('studio-north' + d, [
    [423 + d, 929.65],
    [423 + d, 941],
  ])
  pair(
    'music-approach' + d,
    [
      [1293.6 + d, 927.63],
      [1294.32 + d, 943.5],
      [1294.78 + d, 951.6],
    ],
    'walk',
    0.64,
  )
  pair(
    'theater-approach' + d,
    [
      [1240.55 + d, 959.8],
      [1247 + d, 965],
      [1252.67 + 0.67 * d, 970.97 - 0.74 * d],
      [1256.37 + 0.67 * d, 974.32 - 0.74 * d],
    ],
    'walk',
    0.64,
  )
}
pair('stage-west', [
  [1275.3, 900],
  [1275.3, 910.85],
  [1281.98, 918.6],
  [1284, 921.9],
  [1293.6, 927.6],
])
pair('stage-east', [
  [1306, 899.6],
  [1306, 911],
  [1302.6, 916.94],
  [1300.85, 921.25],
  [1293.4, 927.6],
])
pair('stage-aisle', [
  [1334.8, 945.17],
  [1331, 950.25],
  [1328.58, 953.64],
  [1317.8, 945.6],
  [1307.75, 942.33],
  [1294, 942.76],
  [1285, 945.5],
  [1273, 949],
  [1261, 954],
  [1253, 960],
  [1247, 965],
])
pair('stage-service', [
  [1362.34, 977.63],
  [1357.42, 978.1],
  [1357.42, 954.45],
  [1357.37, 941.53],
  [1374.12, 941.53],
])
pair('stage-parking-link', [
  [1374.12, 941.53],
  [1357.37, 941.53],
  [1357.42, 954.45],
  [1357.42, 974.2],
  [1346.7, 974.2],
  [1346, 959.9],
  [1337, 959.33],
  [1328.58, 953.64],
  [1317.8, 945.6],
  [1307.75, 942.33],
  [1294, 942.76],
])
pair('stage-east-link', [
  [1357.42, 978.1],
  [1352, 978.1],
])
pair(
  'stage-court',
  [
    [1280.3, 975],
    [1288, 991],
    [1292.82, 1001.4],
  ],
  'walk',
  0.64,
)
pair(
  'stage-rear',
  [
    [1299.5, 1060.2],
    [1299.5, 1054],
    [1298.4, 1023.94],
  ],
  'walk',
  0.64,
)
pair(
  'stage-wing',
  [
    [1339.5, 1048.9],
    [1334.5, 1044],
    [1307.7, 1019.65],
  ],
  'walk',
  0.64,
)
pair('studio-hatch', [
  [433.7, 922.1],
  [433.7, 926.9],
  [433.7, 932.2],
  [437.8, 932.2],
  [437.8, 945.25],
])
pair('studio-stair', [
  [416.32, 898],
  [416.51, 932.6],
  [415.35, 942.35],
])
routes.push(
  {
    id: 'stair-up',
    mode: 'walk',
    points: [
      [415.35, 942.35],
      [415.35, 950.5],
    ],
  },
  {
    id: 'stair-down',
    mode: 'walk',
    y: 4.05,
    points: [
      [415.35, 950.5],
      [415.35, 942.35],
    ],
  },
)
pair('studio-side', [
  [416.51, 932.6],
  [423, 932.6],
  [447.1, 932.1],
  [447.1, 949.5],
  [442.65, 949.5],
])
pair('studio-zebra', [
  [429.1, 968.5],
  [435.25, 965],
  [439, 963.4],
  [443.74, 963.3],
  [443.74, 970],
])
pair('house-east', [
  [1636.84, 762.51],
  [1635.25, 760.44],
  [1635.25, 694.5],
  [1623.5, 694.5],
])
pair('house-west-walk', [
  [1572.24, 645.8],
  [1572.24, 658.6],
  [1583.66, 658.61],
  [1586.7, 660.43],
  [1589.77, 665.05],
  [1595, 667],
])
pair('storm-hatch', [
  [201.6, 836.2],
  [201.6, 831.47],
  [201.6, 826.5],
  [207.1, 826.2],
  [206.76, 815.78],
])
pair('storm-walk', [
  [181.5, 825.99],
  [187, 826.7],
  [190, 826.98],
  [208, 826.15],
  [220.25, 825],
  [220.4, 811],
  [219.9, 793],
  [219.5, 777],
  [219, 762],
  [222.1, 758],
])
const targets = []
for (const [x, z] of [
  [1605.9, 673.4],
  [1605.9, 680],
  [1623.5, 691],
  [1623.5, 687.65],
  [207.1, 824],
  [209, 831],
  [220.4, 811],
  [447.1, 944],
  [437.8, 945.2],
  [423, 934],
  [1293.6, 943.5],
  [1247, 965],
  [1299.5, 1054],
  [1334.5, 1044],
  [1280.5, 975.14],
]) {
  for (const d of [-0.45, 0, 0.45])
    targets.push({
      id: 'clear-' + x + '-' + z + '-' + d,
      ray: [
        [x + d, 0.55, z],
        [x + d, 2.65, z],
      ],
      ignoreFoliage: true,
    })
}
const spec = { center: [1290, 995], span: 225, views, routes, targets }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/south-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
for (const group of [run.blocked, run.rays])
  assert.deepEqual(
    Object.entries(group).filter(([, v]) => v !== null),
    [],
  )
console.log(routes.length, 'routes and', targets.length, 'overhead checks clear')

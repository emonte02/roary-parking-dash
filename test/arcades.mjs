import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'

const views = {
  gold1: { from: [1320, 3.1, 797], to: [1321, 5, 773], fov: 56, portrait: false },
  gold3: { from: [1418, 3, 743], to: [1397, 4, 731], fov: 56, portrait: false },
  gold4: { from: [1320, 2.1, 786], to: [1320, 3.5, 778], fov: 60, portrait: true },
  gold9: { from: [1340, 86, 786], to: [1352, 3.7, 739], fov: 56, portrait: false },
  blue1: { from: [1320, 2.2, 797], to: [1320, 4.3, 815], fov: 56, portrait: false },
  blue3: { from: [1416, 3, 861], to: [1396, 5.2, 861], fov: 56, portrait: false },
  blue4: { from: [1321.25, 2.3, 804], to: [1320, 4, 815], fov: 62, portrait: true },
  blue9: { from: [1330, 92, 813], to: [1352, 3, 852], fov: 56, portrait: false },
  dmA2: { from: [1122, 1.77, 657], to: [1137, 2.5, 657], fov: 65, portrait: true },
  libA2: { from: [1115, 1.85, 548], to: [1137, 2.5, 526], fov: 62, portrait: true },
  gcA2: { from: [1212, 1.79, 553], to: [1193, 2.7, 533], fov: 64, portrait: true },
  pcA1: { from: [1208, 2.05, 700], to: [1240, 2.5, 704], fov: 56, portrait: false },
  pcA5: { from: [1275, 50, 746], to: [1262, 4, 697], fov: 56, portrait: false },
}
const routes = []
function pair(id, points, mode = 'walk') {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode })
}

for (const offset of [-0.86, 0, 0.86]) {
  pair('gold-lobby' + offset, [
    [1298, 710 + offset],
    [1305, 710 + offset],
    [1320, 710 + offset],
    [1320, 712],
  ])
  pair('east-walk' + offset, [
    [1405.3 + offset, 704],
    [1405.3 + offset, 882],
  ])
}
// The west walk narrows to 2.25 m. Allow 40 cm for Roary on both sides.
for (const dx of [-0.68, 0, 0.68]) {
  pair('avenue' + dx, [
    [1305.85 + dx, 695],
    [1305.85 + dx, 753],
    [1305.88 + dx, 891.6],
  ])
}
pair('north-court', [
  [1305.85, 695],
  [1305.85, 710],
  [1305.85, 774],
])
pair('gold-front', [
  [1306, 789],
  [1327, 789],
  [1405.3, 789.35],
  [1431, 789.35],
])
pair('blue-front', [
  [1306, 811],
  [1327, 811],
  [1329.7, 813.4],
  [1405.3, 813.4],
  [1431, 813.4],
])
pair('blue-south', [
  [1306, 898.2],
  [1394, 898.2],
  [1405.3, 882],
])
pair(
  'gold-to-blue',
  [
    [1320, 740],
    [1320, 851],
  ],
  'drive',
)
pair(
  'east-gold',
  [
    [1386, 730.5],
    [1406, 730.5],
    [1413, 732],
    [1420, 737],
    [1427.4, 747.5],
  ],
  'drive',
)
pair(
  'east-blue',
  [
    [1386, 861],
    [1405, 861],
    [1411, 859],
    [1422, 854],
    [1431, 843],
  ],
  'drive',
)
for (const z of [795.15, 807.23])
  pair(
    'divided' + z,
    [
      [1319.8, z],
      [1448, z],
    ],
    'drive',
  )
pair('to-gold-aisle', [
  [1320, 712],
  [1320, 740],
  [1320, 767],
  [1386, 767],
  [1386, 730.5],
  [1405.3, 730.5],
])
pair('blue-aisle', [
  [1405.3, 861],
  [1386, 861],
  [1386, 825],
  [1320, 825],
  [1320, 811],
])
pair('south-turn', [
  [1272.25, 759],
  [1306, 777],
  [1306, 789],
  [1320, 789],
  [1320, 811],
  [1306, 811],
  [1306, 822.4],
  [1272.25, 800],
])
pair('east-loop', [
  [1405.3, 730.5],
  [1405.3, 789.35],
  [1431, 789.35],
  [1431, 813.4],
  [1405.3, 813.4],
  [1405.3, 861],
])
pair('north-crossing', [
  [1272.8, 693],
  [1272.8, 710],
  [1272.8, 731],
])
pair('dm-pc', [
  [1109, 639],
  [1109, 657],
  [1139, 657],
  [1139, 670],
  [1143, 670],
])
pair('dm-library', [
  [1106, 558],
  [1136, 527],
  [1144, 527],
])
pair('library-graham', [
  [1193, 533],
  [1213, 554],
])
pair('court-east-edge', [
  [1223, 698],
  [1223, 704.1],
])
pair('pc-threshold', [
  [1208, 700],
  [1208, 702.5],
  [1210, 702.5],
  [1210, 703.55],
  [1211.6, 703.55],
  [1212.5, 703],
  [1226, 703],
])
pair('gold-arcade', [
  [1225, 710],
  [1305, 710],
  [1320, 710],
  [1320, 740],
])

// The legacy diagonals remain open beside the lower covered ones.
pair('dm-companion', [
  [1124, 657],
  [1133.99, 657],
  [1133.99, 670],
  [1139, 670],
  [1143, 670],
])
pair('library-arcade', [
  [1109.75, 561.7],
  [1109.75, 559],
  [1140.85, 527.9],
  [1148.95, 527.9],
])
pair('library-avenue', [
  [1136.2, 509.6],
  [1136.2, 523.9],
  [1138, 527],
  [1142.2, 527.9],
])
pair('library-court', [
  [1193.97, 555.09],
  [1196.55, 560.11],
  [1197.6, 563.53],
])
pair('graham-arcade', [
  [1193, 533],
  [1193, 539.04],
  [1194.78, 539.04],
  [1210.36, 554.62],
  [1211.42, 555.68],
  [1213, 554],
  [1214.5, 555.5],
])
pair('pc-to-gold', [
  [1208, 700],
  [1210.6, 701.8],
  [1214.8, 702],
  [1214.8, 710],
  [1305, 710],
  [1320, 710],
  [1320, 740],
])
pair('sculpture', [
  [1272.8, 693.3],
  [1305, 693.2],
  [1305.8, 710],
])
const paving = [
  [1116.1, 552.6],
  [1120, 548.7],
  [1123.9, 544.9],
  [1136.2, 519],
  [1138, 527],
  [1142.2, 527.9],
  [1196.46, 559.95],
  [1197.6, 563.53],
  [1201, 545.26],
  [1134, 665],
  [1214.8, 703],
  [1304.99, 710],
  [1305.9, 710],
  [1306.98, 710],
  [1305.85, 695],
  [1305.85, 710],
  [1306.5, 774],
  [1305.85, 751],
  [1305.85, 789],
  [1326.76, 789],
  [1396.25, 789],
  [1405.3, 789.35],
  [1405.3, 801.45],
  [1405.3, 812],
  [1328, 813.35],
  [1376, 813.4],
  [1306, 811],
  [1405.3, 716],
  [1405.3, 737.5],
  [1405.3, 760],
  [1405.3, 830],
  [1405.3, 870],
  [1351, 898.2],
  [1374, 898.2],
  [1394, 898.2],
  [1405.3, 882],
  [1272.8, 710],
  [1124, 657],
  [1121, 542.5],
  [1203, 543.5],
]
const targets = paving.map(([x, z]) => ({
  id: 'surface-' + [x, z],
  ray: [
    [x, 0.46, z],
    [x, -0.025, z],
  ],
  ignoreFoliage: true,
}))
const spec = { center: [1272, 715], span: 443, views, targets, routes }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/arcades-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
const failures = Object.entries(run.blocked).filter(([, v]) => v !== null)
for (const { id } of targets) if (!Number.isFinite(run.rays[id])) failures.push([id, run.rays[id]])
assert.deepEqual(failures, [])
console.log(routes.length, 'arcade directions and', targets.length, 'pavement connections pass')

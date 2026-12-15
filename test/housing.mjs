import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'
import { housingDrives } from './housing-drives.js'
import { court } from '../src/sites/019CN-LHN/plan.js'
import { portal } from '../src/sites/019CS-LHS/plan.js'

const views = {
  palm: { from: [1104, 1.75, 812], to: [1114, 2.9, 827], fov: 55, portrait: true },
  south: { from: [1133.5, 2.1, 849.1], to: [1124.5, 4.85, 837.3], fov: 53 },
  north: { from: [1158, 2.1, 780], to: [1143, 4, 785], fov: 59 },
  lounge: { from: [784, 2.18, 875], to: [791, 8.51, 833.1], fov: 50, portrait: true },
  garage: { from: [841, 3.6, 720], to: [845.3, 2.66, 741], fov: 60 },
  fromLake: { from: [957, 2.1, 932], to: [957, 4.52, 963], fov: 52 },
  court: { from: [1090.75, 2.04, 965], to: [1078.2, 5.7, 956], fov: 55 },
}
const routes = [],
  targets = []
function pair(id, points, mode = 'walk') {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode })
}
for (const [id, path] of Object.entries(housingDrives)) pair(id, path, 'drive')
for (const d of [-0.52, 0, 0.52]) {
  const q = d * Math.SQRT1_2
  pair('lake-arcades' + d, [
    court(d, -7),
    court(d, 16),
    [1105 + q, 813 - q],
    portal(1.15 + d, -11),
    portal(1.15 + d, -7.45),
    portal(0.45 + d, -2),
    portal(0.45 + d, 11),
  ])
  pair('lounge-west' + d, [
    [790, 833.1 + d],
    [761, 833.1 + d],
  ])
  pair('lounge-east' + d, [
    [790, 831.5 + d],
    [818, 831.5 + d],
  ])
  for (const x of [821, 852])
    pair('parkview-garden-' + x + '-' + d, [
      [x + d, 877],
      [x + d, 840],
    ])
  for (const x of [824.8, 846.6])
    pair('deck-to-green-' + x + '-' + d, [
      [x + d, 827],
      [x + d, 835],
    ])
  pair('north-exit' + d, [
    [816.4, 743.4 + d],
    [819.9, 743.4 + d],
  ])
  pair('sports-lawn' + d, [
    [853.42, 819.3 + d],
    [861, 819.3 + d],
  ])
  pair('tamiami-portal' + d, [
    [957.3 + d, 937],
    [957.3 + d, 961],
    [957.5 + d, 971],
    [959 + d, 975],
    [959 + d, 980],
  ])
  for (const [x, z] of [
    [1105, 813],
    [1094, 802],
    [1119.5, 833],
    [1099, 866.39],
    [1076.8, 867.5],
    [845.3, 738.2],
    [791, 833.1],
    [821, 861.52],
    [852, 861.52],
    [957.3, 947],
    [957.5, 961],
    [959, 977],
    [1080, 956],
  ]) {
    targets.push({
      id: 'head-' + [x, z, d],
      ray: [
        [x + d, 0.61, z],
        [x + d, 2.28, z],
      ],
      ignoreFoliage: true,
    })
  }
}
for (const [id, path] of Object.entries({
  'garage-west': [
    [843.2, 725],
    [843.2, 743.25],
    [827.18, 743.25],
    [827.18, 821],
    [824.8, 824],
    [824.8, 831.8],
  ],
  'garage-east': [
    [847.4, 725],
    [847.4, 743.25],
    [844.91, 744],
    [844.91, 819],
    [846.6, 824],
    [846.6, 831.8],
  ],
  'east-portal': [
    [792, 801.37],
    [791.46, 824],
    [802.3, 824],
  ],
  'west-portal': [
    [790, 823],
    [780.61, 823],
  ],
  'south-plaza': [
    [760, 863],
    [764, 855],
    [770, 845],
    [774, 841],
  ],
  'parkview-link': [
    [789, 777],
    [810, 777],
  ],
  'everglades-north': [
    [1038.4, 805.7],
    [1058, 805.7],
    [1077, 798.2],
    [1084.81, 795.55],
    court(0, -7),
    court(0, 5),
  ],
  'north-canopy': [
    [1057.48, 806.28],
    [1057.48, 797.62],
    [1059.8, 784.62],
    [1063.12, 777.11],
    [1072.2, 767.8],
  ],
  'north-hatch': [
    [1149.21, 772.93],
    [1146.67, 775.47],
    [1151.15, 779.95],
    [1153, 781.63],
    [1154.94, 784.76],
    [1152.4, 792.76],
    [1146.25, 800.17],
    [1139.64, 808.5],
  ],
  'west-door': [
    [1098, 870],
    [1099, 866.3],
    [1096, 865.35],
    [1091, 865.3],
    [1091, 863.35],
  ],
  'south-door': [
    [1080.4, 872.43],
    [1076.8, 867.5],
    [1073, 865],
    [1072.45, 863.4],
  ],
  'south-loop': [
    [1107, 886.2],
    [1115, 886.4],
    [1123, 886],
    [1128, 885.25],
    [1134, 883.25],
    [1139, 880.75],
    [1143.87, 876.4],
    [1141.98, 870.63],
    [1138.93, 866.11],
    [1134, 866.1],
  ],
  'east-lawn': [
    [1155, 811],
    [1155, 805.61],
    [1164.4, 799],
    [1165.61, 811.72],
    [1169.14, 819.87],
    [1169.85, 835.52],
    [1163.23, 834.87],
    [1152, 832.5],
  ],
  'lay-by': [
    [1007.2, 979.6],
    [992, 979.08],
    [959, 978.6],
    [959, 975],
    [957.5, 968.2],
  ],
  'east-lot': [
    [1102.91, 957.05],
    [1102.91, 953.31],
    [1092, 953.31],
    [1092, 940.12],
    [1082, 940.12],
    [1082, 956],
    [1080, 956],
  ],
  'west-tip': [
    [897, 939],
    [906, 939.92],
    [906, 950],
  ],
}))
  pair(id, path)
const heights = []
function elevation(x, z, y, tolerance = 0.035) {
  const id = 'underside-' + [x, z, y]
  targets.push({
    id,
    ray: [
      [x, 1, z],
      [x, 16, z],
    ],
    ignoreFoliage: true,
  })
  heights.push({ id, y, tolerance })
}
for (const x of [843.2, 845.3, 847.4]) elevation(x, 738.9, 3.05)
for (const z of [829.45, 833.1, 836.75]) for (const x of [781.5, 790, 800.1]) elevation(x, z, 7.1)
// Walk ribbons sit at -12 mm, the lawns below them at -55 mm.
// Include the junctions on both sides of each covered passage.
const paving = [
  [1072, 768],
  [1049, 816],
  [1089.5, 797.5],
  [1105, 813],
  [1112.75, 828.01],
  [1125.5, 840.78],
  [1076.8, 867.5],
  [1099, 866.4],
  [1098.5, 868.35],
  [1152, 832.5],
  [1155, 811],
  [782, 823],
  [782, 833.1],
  [799.8, 824],
  [799.8, 831.5],
  [824.8, 831],
  [846.6, 831],
  [856.5, 819.3],
  [906, 950],
  [957.3, 947],
  [989, 944],
  [959, 975],
  [1080, 956],
]
for (const [x, z] of paving)
  targets.push({
    id: 'surface-' + [x, z],
    ray: [
      [x, 0.46, z],
      [x, -0.025, z],
    ],
    ignoreFoliage: true,
  })
const spec = { center: [954, 842], span: 487, views, targets, routes }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/housing-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
const failures = Object.entries(run.blocked).filter(([, v]) => v !== null)
for (const { id } of targets) {
  const distance = run.rays[id]
  if (id.startsWith('surface-')) {
    if (!Number.isFinite(distance)) failures.push([id, distance])
    continue
  }
  const h = heights.find((v) => v.id === id)
  if (h ? !Number.isFinite(distance) || Math.abs(1 + distance - h.y) > h.tolerance : distance !== null)
    failures.push([id, distance])
}
assert.deepEqual(failures, [])
console.log(routes.length, 'housing directions and', targets.length, 'clearance checks pass')

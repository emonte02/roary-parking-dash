import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'
import { residenceDrives } from './residence-drives.js'

const views = {
  north: { from: [960, 2.44, 726], to: [960, 3.02, 751], fov: 57, portrait: true },
  green: { from: [946, 6, 814], to: [961, 4, 805], fov: 61 },
  breezeway: { from: [955.8, 1.84, 802.1], to: [945.2, 2.12, 791.5], fov: 58, portrait: true },
  gym: { from: [873.54, 2.36, 811.2], to: [902.6, 2.7, 811.2], fov: 57 },
  lake: { from: [1030.5, 2.04, 899.2], to: [1019, 6.8, 872], fov: 62, portrait: true },
  access: { from: [1070.46, 3.9, 888.25], to: [1053, 2.4, 851.3], fov: 56 },
  palms: { from: [995, 3, 837], to: [1015.6, 8.65, 857.6], fov: 56 },
}
const routes = [],
  targets = []
function pair(id, points, mode = 'walk') {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode })
}
for (const [id, path] of Object.entries(residenceDrives)) pair(id, path, 'drive')
for (const d of [-0.55, 0, 0.55]) {
  const q = d * Math.SQRT1_2
  pair('hall-crossing' + d, [
    [873.4, 811.2 + d],
    [900.91, 811.2 + d],
    [903.88, 811.2 + d],
    [906.65, 805 + d],
    [953.2, 805 + d],
  ])
  pair('pool-gate' + d, [
    [955.25 + q, 801.55 - q],
    [952.75 + q, 799.05 - q],
    [948.45 + q, 794.75 - q],
    [945.2 + q, 791.5 - q],
  ])
  pair('lot13' + d, [
    [960 + d, 724],
    [960 + d, 732],
    [960 + d, 758],
    [960 + d, 796.7],
  ])
  pair('diagonal' + d, [
    [964.08 + q, 800.35 + q],
    [1002 + q, 759 + q],
    [1033 + q, 728 + q],
    [1040.1 + q, 720.9 + q],
  ])
  pair('quad-eh' + d, [
    [964.9 + q, 810.05 - q],
    [1011.92 + q, 853.96 - q],
    [1015.13 + q, 856.91 - q],
  ])
  pair('lakeview' + d, [
    [969.3, 805.07 + d],
    [1007.8, 805.07 + d],
    [1017.2, 801.62 + d],
    [1034.8, 801.62 + d],
    [1038.06, 805.73 + d],
    [1041, 805.73 + d],
  ])
  pair('panther-west' + d, [
    [885, 749],
    [885, 752.4 + d],
    [876.59 + d, 752.4 + d],
    [876.59 + d, 840.34],
    [876.59 + d, 870.57],
  ])
  pair('pond' + d, [
    [959.5 + d, 812.8],
    [959.5 + d, 887.1],
    [960.5 + d, 911.4],
  ])
  pair('circle-door' + d, [
    [1021 + d, 885.74],
    [1021 + d, 880],
    [1021 + d, 875.68],
  ])
  for (const [x, z] of [
    [876.6, 782],
    [889.6, 811.2],
    [903.84, 811.3],
    [959.5, 870.1],
    [959.5, 827.34],
    [960, 738.6],
    [960, 751.4],
    [952.75, 799.05],
    [948.45, 794.75],
    [1021, 880.16],
    [1034.8, 801.62],
    [1035.19, 823.25],
    [1011.93, 854],
  ]) {
    targets.push({
      id: 'head-' + [x, z, d].join('-'),
      ray: [
        [x + d, 0.55, z],
        [x + d, 2.28, z],
      ],
      ignoreFoliage: true,
    })
  }
}
for (const [id, path] of Object.entries({
  'tower-end': [
    [960, 759.4],
    [968.26, 759.4],
    [968.26, 756],
  ],
  'north-steps': [
    [885.7, 748],
    [885.7, 753.93],
    [885.7, 755.6],
  ],
  'panther-south': [
    [876.6, 870.57],
    [878.8, 876.38],
    [883.2, 878.88],
    [887.8, 881.67],
    [891, 885.22],
    [907.47, 885.22],
  ],
  'panther-east': [
    [901, 834.6],
    [904.2, 834.6],
    [904.5, 859.5],
    [912, 860.85],
    [929, 863.3],
    [959.5, 863.14],
  ],
  'lake-side': [
    [1035.02, 806],
    [1034.91, 844.66],
  ],
  'eh-wing': [
    [1040, 853.34],
    [1040.17, 859.55],
    [1038.16, 861],
    [1035.1, 861],
  ],
  'stair-to-zebra': [
    [1072, 911],
    [1073.49, 912.34],
    [1073.04, 914.94],
    [1070.2, 917.38],
    [1057.75, 918.84],
    [1051.36, 920.32],
    [1048, 925.9],
  ],
  'quad-east': [
    [959.5, 798.64],
    [964.15, 800.3],
    [966.36, 805.07],
    [964.14, 810.18],
    [959.5, 811.8],
  ],
  'quad-west': [
    [959.5, 798.64],
    [954.96, 800.38],
    [952.91, 805.07],
    [954.83, 809.96],
    [959.5, 811.8],
  ],
  court: [
    [902, 767.5],
    [913.4, 767.5],
    [913.4, 770.6],
  ],
  'hatch-to-arcade': [
    [952.28, 723.75],
    [952.28, 733.9],
    [960, 733.9],
    [960, 757.9],
  ],
  'east-end': [
    [959.5, 861.5],
    [966, 861.5],
    [1012.43, 861.5],
  ],
}))
  pair(id, path)
const spec = { center: [966, 802], span: 346, views, routes, targets }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/residence-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
for (const group of [run.blocked, run.rays])
  assert.deepEqual(
    Object.entries(group).filter(([, v]) => v !== null),
    [],
  )
console.log(routes.length, 'residence directions and', targets.length, 'overhead checks clear')

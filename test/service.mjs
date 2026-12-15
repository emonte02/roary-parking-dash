import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'

import { courtTurn } from './west-court-turn.js'
const views = {
  works1: { from: [346, 2.6, 917], to: [319, 3, 927], fov: 56, portrait: false },
  works3: { from: [344, 2, 952], to: [306, 3, 938], fov: 56, portrait: true },
  works7: { from: [393, 2, 936], to: [373, 3, 946], fov: 56, portrait: false },
  works9: { from: [293, 2, 998], to: [293, 2.4, 1002], fov: 56, portrait: true },
  works11: { from: [352, 66, 969], to: [317, 0, 927], fov: 56, portrait: false },
  works13: { from: [421, 2, 958], to: [382, 3, 944], fov: 56, portrait: false },
  wester2: { from: [352, 2, 911], to: [317, 4, 898], fov: 56, portrait: true },
  wester4: { from: [247, 2, 876], to: [285, 4, 889], fov: 56, portrait: false },
  wester7: { from: [292, 48, 864], to: [310, 1, 909], fov: 56, portrait: false },
  wester8: { from: [308, 2, 922], to: [311, 3, 892], fov: 56, portrait: false },
  fives1: { from: [338, 2, 697], to: [347, 2, 692], fov: 56, portrait: false },
  fives2: { from: [373, 2, 691], to: [351, 3, 695], fov: 56, portrait: false },
  fives4: { from: [352, 2, 685], to: [344, 3, 694], fov: 56, portrait: false },
  fives6: { from: [367, 2, 679], to: [343, 4, 695], fov: 56, portrait: true },
}
const routes = []
function pair(id, points, mode = 'walk', end = 0) {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode, y: end })
}
for (const d of [-0.24, 0, 0.24]) {
  pair(
    'central-aisle' + d,
    [
      [268.5, 912.3 + d],
      [394, 912.3 + d],
    ],
    'drive',
  )
  pair(
    'east' + d,
    [
      [359 + d, 913],
      [359 + d, 938.4],
    ],
    'drive',
  )
  pair(
    'west' + d,
    [
      [268.5 + d, 881],
      [268.5 + d, 911],
    ],
    'drive',
  )
  pair(
    'south' + d,
    [
      [383, 937.8 + d],
      [407, 937.8 + d],
    ],
    'drive',
  )
  pair(
    'fleet' + d,
    [
      [336 + d, 677],
      [336 + d, 705],
    ],
    'drive',
  )
  pair('return' + d, [
    [340, 685.67 + d],
    [362, 685.67 + d],
  ])
  pair('sheds' + d, [
    [349.5 + d, 686],
    [349.5 + d, 696],
  ])
  pair('gap' + d, [
    [398 + d, 938],
    [398 + d, 946.5],
  ])
  pair('lot7' + d, [
    [336.42, 875.15 + d],
    [365.12, 877.1 + d],
    [385.36, 878.52 + d],
    [389.98, 874.85 + d],
    [393.96, 875.14 + d],
    [398, 875.17 + d],
  ])
}
pair('south-turn', courtTurn, 'drive')
pair(
  'turn',
  [
    [268.5, 883],
    [268.5, 905],
    [269.8, 909],
    [273.5, 912],
    [301, 912.3],
  ],
  'drive',
)
pair(
  'east-turn',
  [
    [317, 912.3],
    [350, 912.3],
    [354.5, 913],
    [357.5, 915],
    [359, 918],
    [359, 939],
  ],
  'drive',
)
pair(
  'w03-travel',
  [
    [302, 865],
    [329, 865],
    [363, 865],
  ],
  'drive',
)
pair(
  'studio',
  [
    [306, 960.6],
    [354, 960.3],
    [370, 960.2],
  ],
  'drive',
)
pair('north', [
  [335, 861],
  [335, 866],
  [336.42, 875.15],
  [333.8, 881.6],
  [333.95, 885],
  [333.96, 888.41],
])
pair('branch', [
  [336.42, 875.15],
  [337.5, 877.4],
  [341.5, 882],
  [344.4, 885.3],
  [346.6, 887.65],
  [346.9, 906.9],
  [345.11, 910.03],
  [345.11, 913],
])
pair('studio-to-return', [
  [333.78, 948.62],
  [339.3, 945.2],
  [347, 943.6],
  [351, 939],
  [356, 941],
  [359.3, 943.56],
])
pair('fronts', [
  [355, 942.12],
  [367.3, 942.12],
  [375, 938.3],
  [386, 941.9],
  [409.4, 941.9],
])
pair('south-fence', [
  [296, 993.65],
  [296, 995.6],
  [290.55, 995.6],
  [290.55, 999.32],
])
pair('lot31', [
  [369.27, 681.23],
  [365.23, 681.4],
  [364.6, 686.4],
  [362.22, 688.9],
])
pair('small-return', [
  [336, 686],
  [345.68, 686],
  [345.68, 689.07],
])
pair('yard-turn', [
  [336, 699],
  [341.44, 695],
  [341.44, 686],
  [345.68, 686],
  [345.68, 689.07],
])
const paving = [
  [335, 865],
  [337.25, 875.17],
  [350, 876],
  [364.6, 877.1],
  [385.36, 878.52],
  [389.42, 875.12],
  [346.53, 888.12],
  [346.87, 896],
  [346.93, 906.76],
  [345.2, 909.73],
  [277.8, 902.4],
  [280.6, 906.6],
  [308, 906.06],
  [343, 904.99],
  [278, 916.04],
  [296.4, 921.6],
  [316.78, 921.26],
  [333.9, 915.94],
  [312.8, 943.9],
  [340, 941.5],
  [345.51, 938.7],
  [359.3, 943.61],
  [363.1, 943.61],
  [366.6, 942],
  [386.3, 941.9],
  [391.56, 943.03],
  [398, 944.48],
  [404.4, 942.8],
  [340, 686],
  [345.68, 686],
  [345.68, 689.07],
  [349.15, 692.24],
  [342, 688.5],
  [355, 692.16],
  [362.08, 688.9],
]
const targets = paving.map(([x, z]) => ({
  id: 'surface-' + [x, z],
  ray: [
    [x, 0.46, z],
    [x, -0.025, z],
  ],
  ignoreFoliage: true,
}))
const spec = { center: [345, 844], span: 360, views, targets, routes }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/service-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
const failures = Object.entries(run.blocked).filter(([, v]) => v !== null)
for (const { id } of targets) if (!Number.isFinite(run.rays[id])) failures.push([id, run.rays[id]])
assert.deepEqual(failures, [])
console.log(
  routes.length,
  'West 2, 3 and 5 approach directions and',
  targets.length,
  'pavement connections pass',
)

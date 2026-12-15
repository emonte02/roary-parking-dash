import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'

import { serviceTurn, aroundYard } from './craft-routes.js'
const views = {
  clay3: { from: [403, 1.7, 955], to: [411, 2, 972], fov: 60, portrait: true },
  clay4: { from: [446, 2, 995], to: [421, 2.5, 982], fov: 56, portrait: false },
  alloy1: { from: [364, 2, 946], to: [328, 2.6, 973], fov: 56, portrait: false },
  alloy6: { from: [339, 47, 924], to: [330, 1, 960], fov: 56, portrait: false },
  alloy11: { from: [359, 1.8, 980], to: [366, 2, 986], fov: 56, portrait: false },
  plants2: { from: [297, 1.7, 972], to: [289, 2, 969], fov: 57, portrait: true },
  paint2: { from: [316, 1.75, 520], to: [302, 2.5, 522], fov: 55, portrait: true },
  paint6: { from: [312, 44, 510], to: [298, 0, 523], fov: 56, portrait: false },
  sprout2: { from: [550, 1.7, 825], to: [560, 2, 819], fov: 58, portrait: true },
  sprout5: { from: [562, 1.8, 781], to: [571, 2, 764], fov: 56, portrait: false },
}
const routes = []
function pair(id, points, mode = 'walk') {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode })
}

for (const d of [-0.24, 0, 0.24]) {
  pair('shade' + d, [
    [550.6, 850],
    [550.6, 832.4],
    [559.1 + d, 832.4],
    [559.1 + d, 828.74],
  ])
  pair('garden' + d, [
    [550.6, 795],
    [550.6, 832.4],
    [560.1 + d, 832.4],
    [560.1 + d, 839.1],
  ])
  pair('canopy' + d, [
    [361.5, 988.52 + d],
    [374.2, 988.52 + d],
  ])
  pair('work' + d, [
    [363 + d, 960.5],
    [363 + d, 981.2],
    [363, 983.65 + d],
    [355.6, 983.65 + d],
  ])
  pair('patio' + d, [
    [374.89, 969 + d],
    [360.41, 969 + d],
  ])
  pair('annex' + d, [
    [339.36 + d, 945.2],
    [339.36 + d, 956.3],
    [326.94 + d, 956.3],
    [326.94 + d, 945.2],
  ])
  pair('west-studio' + d, [
    [278.2, 540],
    [278.6, 535 + d],
    [282.54, 534 + d],
  ])
  pair('east-studio' + d, [
    [304.3, 498],
    [307 + d, 512],
    [307 + d, 517],
    [302.4, 515.4 + d],
  ])
  pair('lantern' + d, [
    [437.4, 963.2],
    [435, 965],
    [428.02 + d, 969.49],
    [428.02 + d, 975.72],
  ])
  pair('south' + d, serviceTurn(297.5 + d * 0.4, true), 'drive')
  pair('north' + d, serviceTurn(297.5 + d * 0.4, false), 'drive')
}
pair('west-walk', [
  [280, 502],
  [280, 530],
  [278.44, 535],
  [278.2, 540],
])
pair('aprons', [
  [271.6, 949.82],
  [296.6, 949.82],
  [296.6, 995.6],
  [271.6, 995.6],
])
pair('parking', [[272, 1014.8], ...aroundYard, [296, 995.4], [296, 982.3], [299.65, 982.3]])
pair('four-bays', [
  [368.4, 993],
  [368.4, 979],
  [368.4, 969],
])
pair('south-work', [
  [364.1, 993.1],
  [364.1, 985.4],
  [349.4, 985.4],
  [349.4, 995],
])
pair('approach', [
  [376, 992.1],
  [375.4, 963.5],
  [428, 963.5],
  [428, 973.65],
])
pair('trail', [
  [547.7, 843],
  [547.7, 850],
  [550.6, 850],
  [550.6, 858],
])
const paving = [
  [371.4, 988.52],
  [363, 981.2],
  [358, 983.65],
  [364.1, 990.04],
  [364.1, 992.23],
  [375.93, 983],
  [375.24, 963.5],
  [382, 963.4],
  [399, 963.23],
  [417, 963.23],
  [428, 971.2],
  [428, 973.5],
  [431.29, 966.84],
  [435, 965],
  [272.05, 949.8],
  [281.21, 949.8],
  [290.38, 949.8],
  [296.6, 961],
  [296.6, 986],
  [272.05, 995.6],
  [281.21, 995.6],
  [290.38, 995.6],
  [334.1, 946.81],
  [309.4, 965.15],
  [312.8, 965.03],
  [329, 962.06],
  [347, 962.09],
  [278.2, 540],
  [278.4, 535],
  [280, 528],
  [280, 515],
  [282.5, 534],
  [302.4, 515.4],
  [305.2, 515.8],
  [306.92, 517.04],
  [547.7, 849.7],
  [550.6, 850],
  [550.6, 832.4],
  [550.6, 790],
]
const targets = paving.map(([x, z]) => ({
  id: 'surface-' + [x, z],
  ray: [
    [x, 0.46, z],
    [x, -0.025, z],
  ],
  ignoreFoliage: true,
}))
const spec = { center: [414, 754], span: 593, views, targets, routes }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/crafts-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
const failures = Object.entries(run.blocked).filter(([, v]) => v !== null)
for (const { id } of targets) if (!Number.isFinite(run.rays[id])) failures.push([id, run.rays[id]])
assert.deepEqual(failures, [])
console.log(routes.length, 'studio and garden directions and', targets.length, 'pavement connections pass')

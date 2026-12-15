import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'
import { diamondDrives } from './diamonds-drives.js'

const views = {
  monument: { from: [401.4, 1.75, 856.5], to: [427, 5.5, 832.9], fov: 51 },
  cage: { from: [407.9, 4.4, 748], to: [427, 3.6, 722], fov: 52 },
  booths: { from: [417.1, 2.19, 841.75], to: [425.8, 5.6, 833], fov: 58, portrait: true },
  bullpen: { from: [492, 3.4, 857], to: [498, 2.85, 839], fov: 58 },
  crossing: { from: [386, 1.8, 817], to: [417, 3.15, 817], fov: 60 },
  service: { from: [349.2, 2, 605], to: [352, 2, 616], fov: 60 },
  bend: { from: [421.5, 3.8, 463.4], to: [448, 1.6, 463.4], fov: 58, portrait: true },
  court: { from: [421, 6.4, 436], to: [470, 5.4, 367], fov: 52 },
  sheds: { from: [370, 3, 417], to: [352, 2.6, 410], fov: 63 },
  stand: { from: [274, 4.63, 405.5], to: [320, 1.5, 364], fov: 56 },
  office: { from: [297, 1.8, 436.6], to: [291, 3.8, 422], fov: 54, portrait: true },
}
const routes = [],
  targets = []
function pair(id, points, mode = 'walk', y = 0) {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode, y })
}
for (const [id, path] of Object.entries(diamondDrives)) pair(id, path, 'drive')
pair(
  'west-tickets',
  [
    [412, 837],
    [420, 837],
    [423, 836],
    [430, 829],
    [436.92, 836.5],
    [466.8, 836.76],
  ],
  'walk',
  3.64,
)
pair(
  'baseball-south',
  [
    [418.91, 897.25],
    [418.91, 891.3],
    [419.5, 887.1],
    [421, 871.2],
    [421, 845],
    [421, 838],
    [429.9, 829.1],
    [422.5, 822.08],
    [422.36, 790],
  ],
  'walk',
  3.64,
)
pair('west-walk', [
  [395, 709.97],
  [396.14, 767.32],
  [396.66, 789.84],
  [397.64, 826.9],
  [399.12, 859.33],
])
pair('west-gate', [
  [381.62, 799.82],
  [378.55, 799.9],
  [378.4, 790.2],
  [396.66, 789.96],
  [396.14, 766.5],
  [418, 766.5],
  [418, 783],
])
pair('academy-west', [
  [341.46, 615],
  [341.46, 616],
  [341.9, 620],
  [341.9, 639],
])
pair('west-six', [
  [352, 612.5],
  [352, 615.86],
])
pair('west-six-row', [
  [368.47, 634.11],
  [365.14, 634.11],
  [365.14, 641.43],
  [356.49, 642.41],
  [354.8, 642.41],
])
pair('west-six-hatch', [
  [374.2, 667.72],
  [357.04, 667.43],
  [355.48, 667.43],
])
pair('north-spectators', [
  [412.3, 788.6],
  [412.3, 827],
  [415.53, 833.77],
])
pair('south-spectators', [
  [421, 845],
  [427, 845],
  [432, 846.8],
  [433.46, 846.82],
  [473.1, 846.8],
  [476.85, 848.62],
  [495, 848.62],
])
pair('soccer-baseball', [
  [440.1, 700.25],
  [440.1, 707.21],
  [412.1, 706.98],
  [412.3, 766.5],
])
pair('bullpen-store', [
  [493.7, 851.6],
  [494.7, 849.8],
  [495, 845.8],
  [495, 838],
  [509.65, 838],
  [509.65, 840.1],
])
pair('south-crossing', [
  [386.5, 874.66],
  [401.65, 875.51],
  [410.32, 881.99],
  [412.4, 885.9],
  [412.43, 890.97],
  [418.96, 891.37],
])
pair('lot10-stands', [
  [429.53, 469],
  [429.53, 463.4],
  [423, 463.4],
  [425, 452],
  [437.75, 439],
  [437.75, 436.5],
  [288.65, 436.5],
  [288.65, 411.25],
  [279.9, 411.25],
  [274.25, 405.6],
  [274.25, 396.6],
  [263.9, 396.6],
  [263.9, 404.5],
])
pair('lot10-tennis', [
  [406, 482.5],
  [376.7, 481],
  [376.7, 436.5],
  [363.17, 436.5],
  [358.46, 430.5],
  [356.35, 425],
  [356.35, 411],
  [358.1, 408.35],
  [360.75, 408.35],
])
pair('softball-east', [
  [356.35, 425],
  [356.35, 411.7],
  [368.15, 411.7],
  [368.15, 405.64],
])
pair('west-service', [
  [249.6, 344.62],
  [253.69, 347.33],
  [264.64, 352.85],
  [269.33, 359.44],
  [271.07, 365.36],
  [269.6, 370.85],
  [260.24, 383.21],
  [259.51, 388.1],
  [258.98, 394.4],
  [270, 394.4],
  [270, 373.53],
])
pair('east-net', [
  [437.75, 435],
  [437.75, 351.8],
])
pair('shelters', [
  [437.75, 372.24],
  [479, 372.24],
])
pair(
  'ramp',
  [
    [292.5, 436.55],
    [292.5, 425.7],
    [292.5, 429.15],
    [303.6, 429.15],
  ],
  'walk',
  0.42,
)
pair('under-deck', [
  [269.5, 416],
  [273.803, 411.697],
])
for (const d of [-0.55, 0, 0.55]) {
  pair('ticket-plaza' + d, [
    [391.8, 817 + d],
    [398, 817 + d],
    [399.83 + d, 825.63],
    [402.62 + d, 835.19],
    [402.62 + d, 837 + d],
    [415.3, 837 + d],
  ])
  pair('training' + d, [
    [396.14, 766.5 + d],
    [417.5, 766.5 + d],
  ])
  pair('west-cage' + d, [
    [328.6 + d, 436.55],
    [328.6 + d, 417],
  ])
  pair('south-cage' + d, [
    [355.8 + d, 436.5],
    [293.6 + d, 436.5],
  ])
  pair('third-base' + d, [
    [270, 395.5 + d],
    [279, 395.5 + d],
  ])
  pair('first-base' + d, [
    [290.92, 417.8],
    [290.92, 414.9],
    [290.5 + d, 411.6],
    [290.5 + d, 406.9],
  ])
  for (const [x, z] of [
    [412.3, 798],
    [401, 837],
    [421, 855],
    [413.5, 766.5],
    [495, 845.6],
    [418, 782],
    [440.1, 703.8],
    [365.14, 641.43],
    [360, 667.72],
    [270, 394.4],
    [356.35, 425],
    [328.6, 428],
    [292.5, 435.45],
    [437.75, 420],
    [447.14, 372.14],
  ])
    targets.push({
      id: 'overhead-' + [x, z, d].join('-'),
      ray: [
        [x + d, 0.62, z],
        [x + d, 2.42, z],
      ],
      ignoreFoliage: true,
    })
}
// Probe inside the perimeter. A measurement from the road must hit the
// fence first, with a clear strip between the siding and the fence.
targets.push(
  {
    id: 'south-fence',
    ray: [
      [509.65, 1, 848],
      [509.65, 1, 840],
    ],
  },
  {
    id: 'shed-siding',
    ray: [
      [509.65, 1, 845.1],
      [509.65, 1, 840],
    ],
  },
)
const spec = { center: [425, 650], span: 700, views, routes, targets }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/diamonds-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
const { 'south-fence': fence, 'shed-siding': siding, ...overhead } = run.rays
assert.ok(Math.abs(fence - 2.4) < 0.09, 'Fence at ' + fence)
assert.ok(Math.abs(siding - 0.725) < 0.06, 'Siding at ' + siding)
for (const group of [run.blocked, overhead])
  assert.deepEqual(
    Object.entries(group).filter(([, v]) => v !== null),
    [],
  )
console.log(
  routes.length,
  'routes and',
  Object.keys(overhead).length,
  'overhead checks and both fence and shed probes clear',
)

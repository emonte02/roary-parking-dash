import { fieldDrives } from './fields-drives.js'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'

const views = {
  north: { from: [776, 5.2, 903], to: [775, 9.3, 934], fov: 56 },
  south: { from: [770, 4.3, 1128], to: [770, 13, 1076], fov: 56 },
  student: { from: [883, 2.6, 946], to: [840, 10, 957], fov: 56, portrait: true },
  landon: { from: [636, 3.75, 975], to: [673, 5, 1011], fov: 53 },
  gate: { from: [398, 2.72, 639], to: [437, 4, 637], fov: 52 },
  storage: { from: [441, 1.7, 707], to: [434, 2, 699], fov: 54 },
  practice: { from: [700, 2.1, 661], to: [675, 5, 680], fov: 60, portrait: true },
  courts: { from: [459, 96, 474], to: [359, 0, 417], fov: 60 },
  clubhouse: { from: [410, 1.92, 482], to: [384, 4.2, 447], fov: 62, portrait: true },
  trail: { from: [540, 2.11, 284], to: [557, 3.3, 248], fov: 60 },
  shelter: { from: [564, 2.05, 272], to: [551, 3.47, 255], fov: 56, portrait: true },
}
const routes = [],
  targets = []
function pair(id, points, mode = 'walk') {
  routes.push({ id, points, mode }, { id: id + '-return', points: points.toReversed(), mode })
}
for (const [id, path] of Object.entries(fieldDrives)) pair(id, path, 'drive')
for (const d of [-0.53, 0, 0.53]) {
  pair('west-court' + d, [
    [376.7 + d, 436.5],
    [376.7 + d, 481.4],
  ])
  pair('courts' + d, [
    [376.7, 436.51 + d],
    [437.8, 436.51 + d],
  ])
  pair('middle' + d, [
    [379.8, 393.13 + d],
    [438.33, 393.13 + d],
  ])
  pair('grandstand' + d, [
    [393.3, 638.21 + d],
    [421, 637.32 + d],
    [431.7, 637.2 + d],
  ])
  pair('soccer' + d, [
    [491.3 + d, 564.21],
    [491.3 + d, 575.1],
  ])
  pair('store' + d, [
    [440.1 + d, 707.21],
    [440.1 + d, 700.25],
  ])
  pair('field-north' + d, [
    [686.5 + d, 659],
    [686.5 + d, 665.6],
  ])
  pair('field-south' + d, [
    [680.4 + d, 710.7],
    [680.4 + d, 703.9],
  ])
  pair('field-main' + d, [
    [695.55, 669.1 + d],
    [685.71, 669.1 + d],
  ])
  pair('trail' + d, [
    [558.7 + d, 283.4],
    [558.7 + d, 264.65],
  ])
  pair('turf' + d, [
    [569, 250.5 + d],
    [582, 250.5 + d],
  ])
  pair('steps' + d, [
    [558.4 + d, 237.9],
    [558.4 + d, 241.2],
  ])
  for (const [id, x, z] of [
    ['1', 725, 1090.5],
    ['2', 756, 1094],
    ['3', 789, 1093.5],
    ['4', 821, 1089],
    ['7', 820, 927],
    ['8', 786, 922.5],
    ['9', 754, 923],
    ['10', 720, 929],
  ]) {
    const dir = z > 1000 ? 1 : -1
    pair('gate-' + id + '-' + d, [
      [x + d, z + 5 * dir],
      [x + d, z - 1.3 * dir],
    ])
  }
}
for (const z of [668.43, 676.85, 682.92])
  pair('blue-' + z, [
    [664.21, z],
    [671.3, z],
  ])
pair('west-portal', [
  [444.26, 555.1],
  [438.53, 562.52],
  [432.86, 565.49],
  [433.9, 569.24],
  [433.9, 574.1],
])
pair('store-lot', [
  [369.27, 681.23],
  [410, 703],
  [420, 707.25],
  [440.1, 707.25],
  [440.1, 700.25],
])
pair('south-support', [
  [691, 687.5],
  [700.7, 697.1],
  [709, 706.9],
])
pair('support-track', [
  [670.34, 570.5],
  [670.34, 578.9],
  [674.2, 584.16],
  [675.85, 605.3],
  [681.46, 635.02],
  [686.52, 660.1],
])
pair('support-school', [
  [558.7, 268],
  [558.7, 283.43],
  [530.05, 283.4],
  [530.05, 295.4],
])
pair('student', [
  [876.38, 941.28],
  [863, 946],
  [854.5, 955.3],
])
pair('student-6a', [
  [863, 946],
  [855.5, 940.66],
  [847.4, 948.4],
])
pair('aux', [
  [888.4, 982.42],
  [879.61, 982.42],
  [879.6, 995],
  [867, 995],
])
pair('east', [
  [879.6, 995],
  [879.57, 1040],
  [868, 1040],
])
pair('east-park', [
  [884.28, 998.44],
  [879.6, 998.44],
  [879.6, 995],
  [867, 995],
])
pair('west', [
  [650.4, 951.25],
  [656.52, 951.3],
  [669, 961],
  [674.6, 964.8],
])
pair('landon', [
  [650.4, 979],
  [662.5, 979],
])
pair('south-park', [
  [770, 1118],
  [770, 1105],
  [787, 1104],
  [787, 1098],
  [789, 1094],
])
pair('north-walk', [
  [758.6, 906.3],
  [759.1, 917],
  [754, 920],
  [754, 924.1],
])
for (const [x, z] of [
  [759, 917],
  [786, 920],
  [862, 944],
  [879.6, 995],
  [669, 961],
  [789, 1096.4],
  [725, 1093],
  [440.1, 702],
  [433.9, 571],
  [421.4, 637.3],
  [491.3, 570],
  [376.7, 436.5],
  [376.7, 473],
  [394.4, 436.54],
  [407, 393.13],
  [558.7, 269.3],
  [576.67, 250.5],
  [668.34, 676.85],
  [693.88, 669.1],
  [686.51, 659.91],
]) {
  for (const d of [-0.39, 0, 0.39])
    targets.push({
      id: 'headroom-' + x + '-' + z + '-' + d,
      ray: [
        [x + d, 0.56, z],
        [x + d, 2.53, z],
      ],
      ignoreFoliage: true,
    })
}
const spec = { center: [771, 1007], span: 313, views, routes, targets }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/fields-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
for (const group of [run.blocked, run.rays])
  assert.deepEqual(
    Object.entries(group).filter(([, v]) => v !== null),
    [],
  )
console.log(routes.length, 'routes and', targets.length, 'overhead checks clear')

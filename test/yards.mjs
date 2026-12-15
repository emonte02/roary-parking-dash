import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'

import { ground, south, east } from '../src/sites/W10C-W10C/plan.js'
const views = {
  yard1: { from: [294, 2.4, 573], to: [300, 5, 600], fov: 56, portrait: false },
  yard3: { from: [289, 2, 648], to: [302, 3, 621], fov: 56, portrait: false },
  yard5: { from: [258, 2, 602], to: [254, 4, 624], fov: 56, portrait: true },
  yard8: { from: [274, 2, 629], to: [260, 2, 632], fov: 56, portrait: false },
  yard10: { from: [271, 1.7, 633], to: [269, 2, 615], fov: 56, portrait: false },
  yard15: { from: [295, 60, 657], to: [283, 1, 599], fov: 56, portrait: false },
  draw2: { from: [177, 2.2, 506], to: [166, 3, 520], fov: 56, portrait: true },
  draw3: { from: [168, 1.7, 555], to: [168, 3, 540], fov: 56, portrait: false },
  cadet1: { from: [191, 2, 509], to: [194, 4, 482], fov: 56, portrait: true },
  cadet5: { from: [213, 1.8, 492], to: [202, 2, 489], fov: 56, portrait: false },
  sys1: { from: [271, 2.1, 553], to: [264, 3, 524], fov: 56, portrait: false },
  sys2: { from: [264, 2, 540], to: [263, 3, 528], fov: 56, portrait: true },
  sys4: { from: [284, 1.76, 539], to: [271, 3, 524], fov: 56, portrait: false },
  sys8: { from: [293, 35, 553], to: [264, 1, 516], fov: 56, portrait: false },
}
const routes = []
function pair(id, points, mode = 'walk', end = 0) {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode, y: end })
}
for (const d of [-0.22, 0, 0.22]) {
  pair(
    'north-lot' + d,
    [
      [186.1 + d, 549],
      [186.1 + d, 494],
    ],
    'drive',
  )
  pair(
    'studio-aisle' + d,
    [
      [236, 548.5 + d],
      [282.1, 548.5 + d],
    ],
    'drive',
  )
  pair(
    'north-doors' + d,
    [
      [302 + d, 573],
      [302 + d, 591],
    ],
    'drive',
  )
  pair(
    'yard' + d,
    [
      [283 + d, 607],
      [283 + d, 636],
    ],
    'drive',
  )
  pair('saac' + d, [
    [318 + d, 578],
    [318 + d, 604],
  ])
  pair('west-porch' + d, [
    [186.1, 523.8 + d],
    [173.87, 523.8 + d],
    [174.63, 546.6],
    [176.2, 549.6],
    [176.5, 553],
  ])
  pair('blue-aisle' + d, [
    [185.7, 502],
    [185.7, 495],
    [184.4 + d, 492],
    [184.4 + d, 486.1],
    [188.6, 485.6],
    [188.6, 484.45],
  ])
  pair('trailer' + d, [
    [194.55, 500.63],
    [198.3, 500.63],
    [198.3, 491.6 + d],
    [202.58, 491.6 + d],
    [202.73 + d, 498.75],
    [203.95, 498.75],
  ])
  pair('studio' + d, [
    [280 + d, 502],
    [280 + d, 530],
    [278.44, 535 + d],
    [282.5, 534 + d],
  ])
  pair('cross-aisle' + d, [
    [270.52 + d, 548.5],
    [270.52 + d, 540.25],
    [262.8, 540.25],
  ])
  pair('shade' + d, [
    [256 + d, 613],
    [256 + d, 640],
  ])
  pair('posts' + d, [
    [263.44 + d, 620],
    [263.68 + d, 626],
    [263.86 + d, 631],
  ])
  for (const z of [622.4, 628.4, 634.4])
    pair('span' + z + '-' + d, [
      [248.6, z + d],
      [263.46, z + d],
    ])
  for (const x of [268, 274.6])
    pair('return' + x + '-' + d, [
      [x + d, 634],
      [x + d, 628],
    ])
}
pair('small-gable', [
  [247.51, 580.4],
  [251, 581.4],
  [260, 581.4],
])
pair('store', [
  [267.82, 599],
  [267.82, 612.5],
])
pair('west-store', [
  [248.8, 607],
  [248.8, 612.7],
])
pair('gap', [
  [247.2, 617.45],
  [251, 617.45],
])
pair('east-gap', [
  [265.9, 617.04],
  [269.55, 617.04],
])
pair('north-bays', [
  [302, 580],
  [302, 593.6],
  [298, 593.6],
])
pair('landing', [
  [177.7, 484.8],
  [177.7, 486],
  [188.6, 485.6],
  [194, 486],
  [194, 489.5],
  [199.55, 489.5],
])
pair('second-door', [
  [202.73, 498.75],
  [203.1, 509.27],
  [204.19, 509.66],
])
pair('shed', [
  [198, 486.6],
  [200.88, 486.6],
  [206, 486.6],
])
pair('canopy', [
  [180.16, 520.64],
  [175.5, 520.64],
  [175.5, 501.2],
])
pair('crossing', [
  [176.5, 549],
  [176.6, 555.6],
  [187, 555.6],
])
const southAt = (u, v) => ground(...south.at(u, v))
const eastAt = (u, v) => ground(...east.at(u, v))
pair(
  'south-stairs',
  [[262.8, 540.15], southAt(-3.84, 7.9), southAt(-3.84, 2.57), southAt(0, 2.57), southAt(0, 0.35)],
  'walk',
  0.94,
)
pair(
  'south-ramp',
  [[273.2, 540.15], southAt(6.6, 7.9), southAt(6.6, 0.92), southAt(0, 0.92), southAt(0, 0.35)],
  'walk',
  0.94,
)
pair(
  'east-stairs',
  [[280, 515], eastAt(-4, 3.5), eastAt(-4, 1.15), eastAt(0, 1.15), eastAt(0, 0.35)],
  'walk',
  0.94,
)
pair(
  'east-ramp',
  [[280, 502], eastAt(8.8, 3.5), eastAt(8.8, 1.15), eastAt(0, 1.15), eastAt(0, 0.35)],
  'walk',
  0.94,
)
const paving = [
  [177.7, 484.2],
  [185.3, 483.9],
  [188.6, 483.85],
  [174, 486],
  [190.9, 485],
  [192, 487],
  [196.5, 489.5],
  [199.5, 489.5],
  [198.98, 491.55],
  [202.65, 491.6],
  [202.82, 495.5],
  [203.82, 498.75],
  [203, 504],
  [204.05, 509.65],
  [203, 510.43],
  [175, 498],
  [175.12, 500.44],
  [175.65, 507],
  [176.55, 553],
  [176.55, 555.4],
  [262.8, 539.45],
  [273.2, 539.45],
  [270.52, 540],
  [280, 502],
  [280, 515],
  [278.4, 535],
  [282.5, 534],
  [302.4, 515.4],
  [247.5, 580.4],
  [267.82, 612.5],
  [248.7, 612.6],
  [249, 617.45],
  [267.86, 617.04],
  [256, 638.55],
  [263.6, 628.4],
  [270, 631.8],
  [302, 593.6],
]
const targets = paving.map(([x, z]) => ({
  id: 'surface-' + [x, z],
  ray: [
    [x, 0.46, z],
    [x, -0.025, z],
  ],
  ignoreFoliage: true,
}))
const spec = { center: [242, 554], span: 199, views, targets, routes }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/yards-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
const failures = Object.entries(run.blocked).filter(([, v]) => v !== null)
for (const { id } of targets) if (!Number.isFinite(run.rays[id])) failures.push([id, run.rays[id]])
assert.deepEqual(failures, [])
console.log(routes.length, 'west yard and porch directions and', targets.length, 'pavement connections pass')

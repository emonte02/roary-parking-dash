import { arenaDrives } from './arena-drives.js'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'

const views = {
  bankCats: { from: [679, 2.4, 504], to: [638, 8, 504], fov: 47, portrait: false },
  bankRow: { from: [557, 2.45, 441], to: [594, 6, 471], fov: 55, portrait: false },
  store10d: { from: [581, 2, 456], to: [588, 3, 464], fov: 54, portrait: true },
  saacFront: { from: [332, 2.1, 559], to: [331.5, 3.2, 588], fov: 52, portrait: false },
  saacPhone: { from: [346, 2.8, 565], to: [329, 3.8, 587], fov: 61, portrait: true },
  recAerial: { from: [825, 73, 734], to: [771, 0, 660], fov: 55, portrait: false },
  recNphone: { from: [715, 2, 595], to: [738, 4.8, 602], fov: 59, portrait: true },
  finEntry: { from: [374, 2, 231], to: [393, 5, 247], fov: 48, portrait: false },
  finEye: { from: [383, 2.6, 248], to: [392, 3.4, 246], fov: 58, portrait: true },
}
const routes = []
function pair(id, points, mode = 'walk', end = 0) {
  routes.push({ id, points, mode }, { id: id + '-back', y: end, points: points.toReversed(), mode })
}
for (const [id, path] of Object.entries(arenaDrives)) pair(id, path, 'drive')

for (const d of [-0.57, 0, 0.57]) {
  for (const z of [500.2, 508.3])
    pair('panther' + z + d, [
      [670, z + d],
      [653, z + d],
    ])
  pair('drive-door' + d, [
    [597, 464.9 + d],
    [590.24, 464.9 + d],
  ])
  pair('academic-stem' + d, [
    [331.3 + d, 570.94],
    [331.3 + d, 583.9],
  ])
  pair('row-gap' + d, [
    [352.5, 582.7 + d],
    [342.52, 582.7 + d],
  ])
  pair('rec-front' + d, [
    [734 + d, 594.86],
    [734 + d, 604.67],
  ])
  pair('rec-south' + d, [
    [765 + d, 712.35],
    [765 + d, 692],
  ])
  pair('rec-link' + d, [
    [805.84 + d, 712.23],
    [805.84 + d, 676.2],
  ])
}
// The two sides of the portal have separate clear lanes past a middle post.
pair('arch-left', [
  [381.36, 235.73],
  [390.48, 245.68],
  [393.97, 249.48],
])
pair('arch-right', [
  [380.11, 236.89],
  [389.22, 246.82],
  [392.7, 250.62],
])
pair('field', [
  [546.3, 557.9],
  [551, 558],
  [570, 558.6],
  [581.18, 565.05],
  [599, 565],
  [599, 557.85],
])
pair('arena-entry', [
  [669.86, 567.63],
  [669.86, 484.25],
  [658.85, 484.25],
])
pair('west-court', [
  [506, 524],
  [505.86, 484.54],
  [528.61, 483.41],
  [534.34, 471.88],
  [536.66, 467.15],
  [548.66, 467.15],
  [551, 470],
])
pair('lot-columns', [
  [538.22, 448.45],
  [541.15, 453.2],
  [551, 470],
])
pair('lot-to-dock', [
  [563, 450.5],
  [566.5, 448.3],
  [570, 456.5],
  [571, 466.23],
  [573.6, 461.13],
  [577.7, 459],
  [581, 457.8],
  [586.32, 455.19],
  [592.4, 456.91],
  [616.63, 466.56],
  [626.8, 470.51],
  [637, 470],
])
pair('court-line', [
  [826.4, 676.44],
  [805.9, 676.44],
  [778, 676.44],
  [778, 692],
])
pair('court-return', [
  [739.9, 702.2],
  [744, 695],
  [735.8, 690.7],
  [721.32, 674.44],
  [711, 655],
  [705.2, 627.84],
  [703.16, 590.23],
])
pair('law-to-rec', [
  [795.2, 585],
  [795.2, 595.12],
  [734, 595.12],
  [734, 605],
])
pair('labor-to-rec', [
  [853, 589.6],
  [827.83, 587.85],
  [827.83, 595.2],
  [795.2, 595.2],
])
pair('east-gym', [
  [807.1, 595],
  [807.1, 641.9],
  [837.12, 641.9],
  [837.12, 636.56],
])
pair('rec-hatch', [
  [845, 634],
  [845, 646],
  [827, 646],
  [827, 675.8],
])
pair('entrance-court', [
  [744, 695],
  [749.5, 703.1],
  [753.77, 703.1],
  [758.6, 702.75],
  [765, 702.75],
  [765, 699],
])
pair('west-court-entry', [
  [319.65, 558.76],
  [319.65, 571.45],
  [331.3, 571.45],
  [331.3, 583.9],
])
pair('academic-front-bay', [
  [346.4, 580.1],
  [343.65, 580.1],
  [343.65, 582.4],
  [331.3, 582.4],
  [331.3, 583.9],
])
pair('academic-park', [
  [346.4, 590.94],
  [352.8, 590.94],
  [352.8, 582.75],
  [342.36, 582.75],
])
pair('finlay-north', [
  [395, 205],
  [393.8, 220],
  [394.6, 232],
  [392.45, 240.23],
  [389.21, 244.3],
  [390.48, 245.68],
])
pair('finlay-south', [
  [349, 248],
  [357, 253.4],
  [365, 255],
  [377, 253],
  [383.49, 248.55],
  [385.75, 247.07],
  [387.4, 244.83],
  [389.22, 246.82],
])
const targets = []
for (const [x, z] of [
  [670, 484.25],
  [660, 500.2],
  [660, 508.3],
  [637, 470],
  [599, 557.85],
  [590.3, 464.9],
  [551, 470],
  [331.3, 577],
  [346.4, 582.75],
  [734, 595],
  [795.2, 594],
  [807, 625],
  [765, 701.4],
  [805.88, 689],
  [389, 245.1],
  [377, 253],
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
const spec = { center: [638, 514], span: 225, views, routes, targets }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/arena-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
for (const group of [run.blocked, run.rays])
  assert.deepEqual(
    Object.entries(group).filter(([, v]) => v !== null),
    [],
  )
console.log(routes.length, 'routes and', targets.length, 'overhead checks clear')

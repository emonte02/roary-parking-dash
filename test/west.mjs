import { westDrives } from './west-drives.js'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'

const views = {
  north: { from: [929, 2.25, 519.4], to: [913.9, 8.25, 539.9], fov: 53 },
  steps: { from: [915, 1.7, 530.3], to: [918, 3.4, 544], fov: 59, portrait: true },
  link: { from: [921.6, 2, 590.4], to: [922.3, 8, 581.8], fov: 62, portrait: true },
  lawn: { from: [861, 2.1, 506.4], to: [817, 6, 506.4], fov: 56 },
  south: { from: [850.2, 2.4, 593], to: [847.7, 4.65, 568], fov: 51, portrait: true },
  circle: { from: [875, 2.6, 659], to: [864, 4.8, 631], fov: 58 },
  tower: { from: [915.7, 2.6, 649], to: [916, 3.5, 614], fov: 54, portrait: true },
  auditorium: { from: [981.5, 5.8, 591], to: [948.5, 6.1, 567], fov: 54 },
}
const routes = []
function pair(id, points, mode = 'walk') {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode })
}
for (const d of [-1.12, 0, 1.12]) {
  pair('law-east' + d, [
    [818.7, 506.4 + d],
    [872, 506.4 + d],
    [886, 509.1 + d],
  ])
  pair('labor-south' + d, [
    [850.2 + d, 575],
    [850.2 + d, 590.1],
  ])
  pair('sipa-court' + d, [
    [917, 548 + d],
    [922.5, 548 + d],
  ])
  pair('clinic-north' + d, [
    [888.34 + d, 591],
    [888.34 + d, 593.45],
  ])
}
for (const d of [-0.64, 0, 0.64]) {
  pair('labor-north-landing' + d, [
    [863.54, 531.45 + d],
    [909, 535.3 + d],
    [922, 535.3 + d],
  ])
  pair('labor-west' + d, [
    [827.8 + d, 512],
    [827.8 + d, 586.5],
  ])
  pair('labor-east' + d, [
    [863.54 + d, 529],
    [863.54 + d, 589],
  ])
  pair('clinic-east' + d, [
    [907.35 + d, 591.2],
    [907.35 + d, 614],
  ])
  pair('south-gallery' + d, [
    [909, 614 + d],
    [904.15, 614 + d],
  ])
  pair('west-wing' + d, [
    [859.1 + d, 597.55],
    [859.1 + d, 614],
  ])
  pair('green-school' + d, [
    [866.5, 591.32 + d],
    [920.3, 591.32 + d],
    [941.5, 590.3 + d],
  ])
}
for (const x of [916, 917.45, 918.9, 920.4, 922.02])
  pair('entry' + x, [
    [x, 534.2],
    [x, 545.9],
  ])
pair('law-labor-shoulder', [
  [828.8, 529],
  [828.8, 576],
])
pair('law-rear', [
  [795.2, 585.5],
  [795.2, 581.25],
])
pair('law-lake', [
  [732.5, 483],
  [736.4, 486],
  [736.4, 509.5],
  [752, 509.5],
  [754, 506.4],
  [790, 506.4],
])
pair('law-arrival', [
  [752.56, 467.4],
  [755.9, 468.1],
  [759, 470.9],
  [790, 470.9],
  [795.45, 471.2],
])
pair('health-gallery', [
  [859.5, 614],
  [909.6, 614],
])
pair('east-hatch', [
  [909.1, 621.6],
  [905.6, 621.6],
])
pair('law-north', [
  [795.45, 460.3],
  [795.45, 472.6],
])
pair('west-arcade', [
  [827.8, 557.75],
  [830.6, 557.75],
])
pair('labor-arcade', [
  [827.8, 543.1],
  [863.54, 543.1],
])
for (const z of [554.25, 563.25, 574.5])
  pair('labor-' + z, [
    [861.1, z],
    [864.1, z],
  ])
pair('courtyard-bypass', [
  [919, 560],
  [922.37, 560],
])
pair('south-entry', [
  [919, 571.4],
  [922.37, 571.4],
])
pair('east-bypass', [
  [922.06, 546],
  [922.06, 590.4],
])
pair('tower-to-law', [
  [918.8, 619.2],
  [918.8, 614],
  [907.35, 614],
  [907.35, 591.3],
  [863.54, 591.3],
  [863.54, 531.75],
  [863.54, 506.4],
  [819, 506.4],
])
pair('law-to-labor', [
  [820, 506.4],
  [827.8, 506.4],
  [827.8, 587.6],
  [850.2, 587.6],
  [850.2, 575],
])
pair('labor-to-clinic', [
  [850.2, 582],
  [850.2, 588],
  [863.54, 591.3],
  [888.34, 591.3],
  [888.34, 594],
])
pair('clinic-aisle', [
  [909.47, 641.55],
  [915.5, 641.55],
  [915.5, 621],
  [918.8, 619],
  [918.8, 614],
  [905.8, 614],
])
pair('hatched', [
  [874.8, 653.73],
  [880.62, 650.18],
])
pair('circle-crossing', [
  [884.45, 678.12],
  [895, 670.1],
  [900.1, 665.75],
  [885, 648.3],
])
pair('lot-crossing', [
  [903.7, 661.85],
  [918, 657.4],
  [931.3, 652.96],
])
for (const [id, path] of Object.entries(westDrives)) pair(id, path, 'drive')

const targets = []
for (const [x, z] of [
  [916.8, 537.35],
  [919.57, 539.9],
  [915.7, 543],
  [919, 548],
  [921, 548],
  [922.4, 581.8],
  [922.1, 572],
  [827.8, 557.75],
  [863.54, 543.1],
  [888.34, 593],
  [907.35, 606],
  [909.47, 641.55],
  [859.1, 614],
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
const spec = { center: [863, 562], span: 385, views, routes, targets }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/west-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
for (const group of [run.blocked, run.rays])
  assert.deepEqual(
    Object.entries(group).filter(([, v]) => v !== null),
    [],
  )
console.log(routes.length, 'routes and', targets.length, 'overhead checks clear')

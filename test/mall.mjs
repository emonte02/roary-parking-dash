import { capture } from '../scripts/sites/capture.mjs'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

// Fixed public views at the three building boundaries, independent of
// changes to named destinations or any individual's private review.
const spec = {
  center: [1175, 597],
  span: 153,
  views: {
    arrival: { from: [1177.3, 2.6, 579.4], to: [1190.8, 1.8, 595], fov: 52, portrait: true },
    crossing: { from: [1215, 2, 631.64], to: [1245, 2.6, 631.64], fov: 53 },
    reference: { from: [1188, 6.5, 577], to: [1189, 2.65, 596], fov: 51 },
    library: { from: [1193, 6.5, 578], to: [1190, 2.2, 596], fov: 50 },
    stairs: { from: [1142, 4.5, 584], to: [1134, 1, 599], fov: 51 },
    arcade: { from: [1109, 2, 647], to: [1109, 2, 657], fov: 60 },
    tiers: { from: [1129, 2.6, 601], to: [1144, 2.5, 601], fov: 58 },
    east: { from: [1206, 2, 595], to: [1186, 1.8, 595], fov: 58, portrait: true },
    south: { from: [1186, 2.1, 619], to: [1191, 2.5, 593], fov: 61, portrait: true },
    mall: { from: [1149, 10, 627], to: [1178, 3, 595], fov: 55 },
  },
  routes: Object.entries({
    pg1: [
      [1213.5, 702],
      [1214.8, 703],
      [1305, 703],
    ],
    cw1: [
      [1109, 642],
      [1109, 657],
      [1139, 657],
      [1139, 670],
      [1142, 670],
    ],
    'cw1-inside': [
      [1109, 644],
      [1109, 653.6],
      [1112.4, 657],
      [1124, 657],
    ],
    'pc-underpass': [
      [1145, 646],
      [1221, 646],
    ],
    'pc-gc': [
      [1212, 631.64],
      [1230, 631.64],
      [1237, 631.64],
    ],
    'pc-gc-north': [
      [1212, 627.4],
      [1238, 627.4],
    ],
    'pc-gc-south': [
      [1212, 635.88],
      [1238, 635.88],
    ],
    'pc-pool': [
      [1186, 622],
      [1186, 605],
      [1182, 601],
      [1182, 592],
      [1180, 584],
      [1180, 564],
    ],
    'dm-pool': [
      [1128, 599],
      [1141.4, 599],
      [1136, 590.7],
      [1136, 584],
      [1180, 584],
      [1182, 592],
    ],
    'gc-pool': [
      [1227, 593],
      [1203, 593],
      [1200, 594],
    ],
    'dm-stairs': [
      [1136, 585],
      [1136, 618],
    ],
    'east-west': [
      [1136, 619],
      [1153, 619],
      [1153, 584],
      [1177, 584],
    ],
  }).flatMap(([id, points]) => [
    { id, points, mode: 'walk' },
    { id: id + '-back', points: points.slice().reverse(), mode: 'walk' },
  ]),
  targets: [],
}

const gallery = [
  [1186, 620],
  [1173, 623],
  [1173, 646.4],
]
spec.routes.push(
  { id: 'pc-gallery', mode: 'walk', points: gallery },
  { id: 'pc-gallery-back', mode: 'walk', points: gallery.slice().reverse(), y: 5.18 },
)
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/mall-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }, null, 2))
console.log('Game views and measurements saved in', dir)
console.table(run.cost)
assert.deepEqual(
  Object.entries(run.blocked).filter(([, at]) => at !== null),
  [],
  'Obstructions in combined mall',
)
console.log(spec.routes.length, 'mall routes clear')

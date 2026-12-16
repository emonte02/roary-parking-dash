import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'
import { supportDrives } from './support-drives.js'

import { cscPoint } from '../src/csc-site.js'
const views = {
  inv1: { from: [1560, 4, 197], to: [1627, 14, 106], fov: 55, portrait: false },
  inv2: { from: [1543, 2.4, 171], to: [1626, 12, 105], fov: 62, portrait: true },
  inv8: { from: [1562, 3, 48], to: [1624, 12, 101], fov: 55, portrait: false },
  dc3: { from: [940, 3, 630], to: [952, 2.4, 627], fov: 55, portrait: false },
  dc5: { from: [964, 2, 603], to: [958, 3, 615], fov: 55, portrait: false },
  admin1: { from: [339.895, 2.3, 830.74], to: [334.95, 8.1, 810], fov: 55, portrait: false },
  dancers: { from: [316.9, 1.72, 783.2], to: [309.83, 1.45, 781.6], fov: 69, portrait: true },
  shops2: { from: [279, 2.4, 797], to: [276, 3, 780], fov: 61, portrait: true },
  cover2: { from: [310, 2.2, 707], to: [326, 2.6, 704], fov: 59, portrait: true },
  stock3: { from: [361, 2, 726], to: [370, 2, 727], fov: 55, portrait: false },
}
const routes = []
function pair(id, points, mode = 'walk') {
  routes.push({ id, mode, points }, { id: id + '-back', mode, points: points.toReversed() })
}
for (const [name, path] of Object.entries(supportDrives)) pair(name, path, 'drive')

const path = (...points) => points.map(([u, v]) => cscPoint(u, v))
const promenade = [
  [1565.5, 200.3],
  [1631.9, 133.9],
]
pair('lot1', [
  [1541.31, 179.07],
  [1534.8, 179],
  [1532.85, 189.8],
  [1542.85, 188.22],
  [1549.45, 189.78],
  [1555.66, 194.89],
  ...promenade,
])
for (const offset of [-1.04, 1.04])
  pair(
    'avenue-' + offset,
    promenade.map(([x, z]) => [x + offset, z + offset]),
  )
pair('bank', [
  [1645, 74],
  [1640.6, 91.42],
  [1642.9, 103.8],
  [1652, 108],
])
// The fence at v = -15.66 closes the east loading yard. The public way
// goes around the short wing to the east arch, then out to the parking aisle.
pair('east-court', path([45.05, -18.5], [45.05, -2.6], [58.5, -2.6], [58.5, 1.5], [64, 1.5], [68, 1.5]))
pair('east-fence', path([58.95, -2.6], [58.95, -14.7]))
pair('north', [
  [1548.6, 56.8],
  [1580.11, 56.32],
  [1589.8, 63.5],
])
pair('dock', [
  [1565, 73.6],
  [1578, 70.5],
])
pair('tower', [
  [927.35, 619.9],
  [931.58, 632.72],
  [935.17, 640.85],
  [936.21, 650.7],
  [933.1, 652.42],
  [939.31, 651.28],
  [948.37, 650.41],
  [956.38, 651.2],
  [962.9, 653.31],
  [963, 648.5],
])
pair('south', [
  [963, 648.5],
  [962.9, 653.31],
  [968.85, 654.03],
  [982.65, 659.29],
  [991.06, 662.26],
  [1001.51, 667.76],
])
pair('lot15', [
  [989.16, 619.04],
  [983.1, 619],
  [986.83, 631.99],
  [981.72, 633.65],
  [977.89, 634.31],
  [977.6, 639.8],
])
pair('crossing', [
  [977.89, 634.31],
  [981.72, 633.65],
  [993.8, 629.91],
  [998.49, 627.54],
  [1005.64, 620.05],
])
pair('service-path', [
  [926.21, 609.7],
  [940.47, 609.51],
  [947.79, 612.38],
  [948.02, 638.63],
])
pair('east-path', [
  [968.4, 610.95],
  [971.77, 623.24],
  [974.29, 631.36],
  [977.89, 634.31],
])
for (const d of [2.49, 11]) {
  const a = 0.282
  pair(
    'hatch-' + d,
    [-4.34, 6.8].map((t) => [
      973.56 + d * Math.sin(a) + t * Math.cos(a),
      614.46 + d * Math.cos(a) - t * Math.sin(a),
    ]),
  )
}
pair('east-arch', path([58.5, 1.5], [58.5, -2.6], [45.05, -2.6], [32.7, -2.6]))
for (const u of [32.7, 45.05]) pair('court-' + u, path([u, -0.75], [u, -18.5]))
pair('gallery', path([32.7, -18.5], [45.05, -18.5]))
pair('fountain-lawn', path([11.4, -5.45], [18, -5.45]))
pair('fountain-approach', path([29, -10.6], [12, -10.6], [9.4, -10.6]))
pair(
  'fountain-paving',
  Array.from({ length: 25 }, (_, i) => {
    const a = (i * Math.PI) / 12
    return cscPoint(6.8 + 2.8 * Math.cos(a), -10.05 + 2.8 * Math.sin(a))
  }),
)
pair('flag', path([30.43, 38.85], [30.43, 27.99], [33.12, 27.42], [33.12, 19.3]))
pair('front', path([30.43, 27.99], [34.5, 27.32], [46.5, 27.32], [64, 26.98]))
pair('shop-west', path([-54.5, 2.44], [-54.5, -8], [-51, -8], [-41.87, -8]))
// Follow the street side of the screen to the door at the accessible bay.
pair(
  'shop-east',
  path(
    [-6, 7.3],
    [-8.6, 4.1],
    [-13, -0.25],
    [-14.6, -2.35],
    [-16.52, -4.84],
    [-18, -7.55],
    [-20.1, -7.55],
    [-20.1, -8.5],
  ),
)
pair(
  'lot-to-fountain',
  path([-13, 2.44], [-10.8, 0.9], [-9.23, -0.205], [-3.2, -4.45], [1.25, -7.4], [4.2, -8.45]),
)
pair('covered', path([12, -88], [25.4, -88], [36, -88]))
pair('long-cover', path([25.4, -115], [25.4, -61]))
pair('store', path([64.3, -86], [64.3, -60.4], [67.46, -60.4]))
const paving = [
  ...promenade,
  [1589.8, 63.5],
  [977.6, 639.8],
  [963, 648.5],
  [948, 628.51],
  [977.89, 634.31],
  ...path(
    [-20.1, -8.4],
    [-16.25, -8.16],
    [-9.23, -0.205],
    [-4.6, -3.38],
    [58.5, -2.6],
    [50, -2.6],
    [32.7, -0.75],
    [45.05, -0.75],
    [30.43, 27.99],
    [21.08, -86],
    [29.74, -74],
    [17.74, -100.3],
  ),
]
const targets = paving.map(([x, z]) => ({
  id: 'surface-' + [x, z],
  ray: [
    [x, 0.46, z],
    [x, -0.025, z],
  ],
  ignoreFoliage: true,
}))
const spec = { center: [968, 690], span: 1500, views, targets, routes }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/support-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
const failures = Object.entries(run.blocked).filter(([, v]) => v !== null)
for (const { id } of targets) if (!Number.isFinite(run.rays[id])) failures.push([id, run.rays[id]])
assert.deepEqual(failures, [])
console.log(routes.length, 'support directions and', targets.length, 'pavement connections pass')

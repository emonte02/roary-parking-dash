import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'
import { neighborDrives } from './neighbors-drives.js'

const views = {
  lot: { from: [1586.37, 2.8, 914.86], to: [1558.65, 4.9, 888.1], fov: 58 },
  court: { from: [1531.68, 2.1, 858], to: [1558.66, 5.32, 875.05], portrait: true, fov: 62 },
  lane: { from: [1615, 2.5, 876.3], to: [1607.36, 3.72, 851], fov: 56 },
  palms: { from: [1588.9, 2.3, 820.74], to: [1590, 4.96, 840], portrait: true, fov: 57 },
  drive: { from: [378, 2.62, 544.3], to: [369.74, 2.23, 531.83], fov: 62 },
  rear: { from: [339, 1.69, 529.8], to: [340, 2.82, 513.96], portrait: true, fov: 62 },
  yard: { from: [333.7, 2.05, 548.2], to: [324, 1.53, 548.2], fov: 56 },
}
const routes = []
function pair(id, points, mode = 'walk') {
  routes.push({ id, mode, points }, { id: id + '-back', mode, points: points.toReversed() })
}
for (const [name, path] of Object.entries(neighborDrives)) pair(name, path, 'drive')
pair('avenue', [
  [1582.38, 773.68],
  [1582.38, 777.3],
  [1586.35, 777.66],
  [1584.14, 783.12],
  [1584.14, 825.48],
  [1590.62, 825.66],
  [1590.4, 834.15],
])
pair('palms', [
  [1556.03, 830.12],
  [1564.97, 828.25],
  [1574.8, 825.06],
  [1590.48, 825.6],
  [1615.4, 826.94],
])
pair('service', [
  [1614.3, 864.2],
  [1613.4, 861],
])
pair('court', [
  [1556, 830.2],
  [1549.12, 844.91],
  [1537.39, 858.51],
  [1539.92, 861.15],
])
pair('lot-side', [
  [1563.17, 896.31],
  [1561.04, 894.74],
  [1560.19, 895.35],
  [1554.63, 892.29],
  [1546.23, 885.59],
  [1531.33, 872.05],
])
pair('ramp-foot', [
  [1542.78, 889.85],
  [1546.23, 885.59],
  [1546.82, 884.84],
])
pair('side-foot', [
  [1552.52, 895.35],
  [1554.63, 892.29],
  [1555.34, 891.49],
])
pair('visitor', [
  [378.1, 570.47],
  [378.1, 559.33],
  [379.39, 551.64],
  [374.37, 546.48],
  [373.41, 544.33],
  [373.05, 533],
  [372.35, 533],
])
pair('east', [
  [395.5, 527.91],
  [395.5, 531.25],
  [390.24, 532.1],
  [388.61, 534.71],
  [388.85, 551.6],
  [379.43, 551.6],
])
pair('north', [
  [373.06, 533],
  [372.65, 511.83],
  [373.03, 495.4],
  [304.61, 497],
])
pair('west', [
  [307.06, 555.84],
  [319.44, 555.43],
  [319.4, 548.2],
  [327.8, 548.2],
  [332.25, 548.2],
])
pair('northwest', [
  [304.52, 505.35],
  [316.91, 510.03],
  [322.98, 518.99],
  [336.4, 519.1],
  [347, 519.1],
])
pair('yard', [
  [319.65, 571.38],
  [319.5, 555],
  [319.4, 548.2],
  [332.25, 548.2],
  [333, 541],
  [338.6, 531],
  [345.9, 531],
])
pair('annex', [
  [345.9, 531],
  [338.6, 531],
  [337.23, 524.29],
  [336.4, 519.1],
])
pair('annex-east', [
  [347, 519.1],
  [346.97, 521.22],
  [345.05, 523.31],
  [345.06, 535.6],
])
for (const z of [545.51, 550.82])
  pair('pad-' + z, [
    [332.25, 548.2],
    [332.25, z],
    [326.72, z],
  ])
const paving = [
  [1586.35, 777.66],
  [1584.14, 805.3],
  [1590.4, 834.15],
  [1539.92, 861.15],
  [1546.82, 884.84],
  [1555.34, 891.49],
  [1560.19, 895.35],
  [373.05, 533],
  [319.4, 548.2],
  [328, 545.51],
  [328, 550.82],
  [345.9, 531],
  [336.4, 518.37],
  [347, 518.37],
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
const dir = mkdtempSync('plans/reviews/neighbors-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
const failures = Object.entries(run.blocked).filter(([, v]) => v !== null)
for (const { id } of targets) if (!Number.isFinite(run.rays[id])) failures.push([id, run.rays[id]])
assert.deepEqual(failures, [])
console.log(
  routes.length,
  'housing and childcare directions and',
  targets.length,
  'pavement connections pass',
)

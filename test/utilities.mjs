import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'
import { utilitiesDrives } from './utilities-drives.js'

const views = {
  central3: { from: [1020, 2.43, 392], to: [997, 3, 380], fov: 61, portrait: true },
  central6: { from: [972, 3.1, 364], to: [993, 4.5, 387], fov: 61, portrait: true },
  central9: { from: [1009, 47, 421], to: [998, 2.5, 384], fov: 56, portrait: false },
  sat3: { from: [1658, 2.1, 219], to: [1635, 5, 239], fov: 61, portrait: true },
  sat6: { from: [1599, 2, 252], to: [1618, 7, 238], fov: 61, portrait: true },
  sat10: { from: [1626, 48, 280], to: [1627, 5, 239], fov: 56, portrait: false },
  span2: { from: [1266, 3, 27], to: [1291, 9, 27], fov: 61, portrait: true },
  span3: { from: [1300, 1.7, 86], to: [1287, 6, 68], fov: 56, portrait: false },
  span11: { from: [1266, 66, 92], to: [1287, 2, 38], fov: 56, portrait: false },
  span13: { from: [1308, 3, 14], to: [1284, 8, 32], fov: 61, portrait: true },
}
const routes = []
function pair(id, points, mode = 'walk', returnHeight = 0) {
  routes.push({ id, mode, points }, { id: id + '-back', mode, points: points.toReversed(), y: returnHeight })
}
for (const [name, path] of Object.entries(utilitiesDrives)) pair(name, path, 'drive')

pair('building-ten', [
  [977.34, 353.14],
  [977.27, 363.67],
  [987.39, 363.7],
  [1001.6, 363.77],
  [1001.6, 364.4],
])
pair('plant-west', [
  [977.29, 363.65],
  [977.47, 370],
  [977.94, 389.43],
  [977.72, 410.74],
  [977.2, 413.8],
  [975.61, 415.29],
  [979.31, 421.38],
])
pair('north-link', [
  [1001.6, 363.74],
  [1023.44, 363.8],
  [1023.58, 365.55],
  [1023.56, 417.28],
])
pair('park-to-plant', [
  [1020.28, 393.64],
  [1012.15, 393.64],
  [1005.59, 396.5],
  [1005.2, 396.5],
])
// Round the hedge outside the CU2 enclosure before crossing to Ryder.
// The direct diagonal from the south bay now intersects the corner.
pair(
  'bay-to-ryder',
  [
    [1018.5, 414.34],
    [1014, 414.34],
    [1008, 420],
    [1006.75, 422.8],
    [1001, 425.3],
    [991, 426],
    [985.56, 423.7],
    [978.2, 415.45],
    [978, 411],
    [978, 419],
    [976.5, 427],
    [971, 432],
    [975, 436],
    [973.716, 435.747],
    [973.965, 446.344],
    [966.068, 446.53],
  ],
  'walk',
  0.62,
)
pair(
  'service-limit',
  [
    [1014, 377],
    [1014, 402],
  ],
  'drive',
)
pair('south-threshold', [
  [1020.55, 405.85],
  [1012.4, 405.85],
  [1007.3, 406.8],
  [1005.3, 406.8],
])
pair('ramp-to-roundabout', [
  [1565.5, 200.3],
  [1573.4, 204.13],
  [1580.84, 206.26],
  [1581.1, 215.1],
  [1581.34, 226.84],
  [1581.62, 230.8],
])
const chiller = [
  [1581.62, 230.8],
  [1592.3, 228.98],
  [1605.3, 224.12],
  [1614, 221.7],
  [1635.56, 221.7],
  [1648.52, 222.23],
  [1661.38, 224.18],
  [1662.55, 230.2],
  [1668.93, 230.26],
  [1678.55, 230.84],
  [1694.75, 230.5],
]
pair('plant-to-crossing', chiller)
pair('terrace-north', [
  [1573.4, 204.13],
  [1580.53, 206.1],
  [1585.68, 207.39],
  [1593.8, 207.19],
  [1607.1, 203.53],
  [1620.4, 201.11],
  [1637.48, 200.98],
  [1647.51, 201.89],
  [1660.32, 205.5],
  [1672.36, 208.51],
  [1680.28, 210.06],
])
pair('south-access', [
  [1668.93, 230.28],
  [1668.71, 250.35],
  [1667.27, 258.91],
  [1663.91, 264.16],
  [1658.24, 266.72],
  [1630.5, 266.7],
  [1630.5, 262.5],
])
pair('chiller-pads', [
  [1615.6, 222.54],
  [1615.6, 221.74],
  [1635.6, 221.74],
  [1635.6, 222.51],
])
pair('north-bank', [
  [1234.44, 21.88],
  [1272, 20.98],
  [1299.91, 20.28],
  [1308.62, 19.1],
  [1316.6, 17.66],
  [1327.16, 16.3],
  [1340.66, 16.19],
])
pair('east-crossing', [
  [1340.66, 16.19],
  [1341.02, 38.34],
  [1341.58, 58.35],
  [1334.6, 59.4],
  [1311.9, 60.2],
  [1307.2, 60.6],
  [1276.7, 61.5],
  [1251.25, 62.02],
])
pair('avenue-east', [
  [1341.58, 58.35],
  [1334.5, 60.97],
  [1335.77, 88.57],
  [1337.6, 101.01],
])
pair('landing-fence', [
  [1309.12, 60.59],
  [1310.5, 71.31],
  [1311.96, 92.32],
  [1306.1, 92.42],
  [1303.01, 91.19],
])
pair('pg4-corner', [
  [1298.72, 106.35],
  [1302.39, 101.35],
  [1306.14, 92.57],
])
pair('service-screen', [
  [1008, 381],
  [1005.2, 376],
  [1005, 363.6],
  [1001.6, 363.6],
  [1001.6, 364.46],
])
pair('east-tanks', [
  [1669, 229.8],
  [1661, 230],
  [1659.1, 230],
  [1659.1, 238],
  [1651.5, 240],
  [1650.4, 240],
])
const paving = [
  [977.29, 363.69],
  [977.45, 368.6],
  [1001.6, 364.4],
  [1005.37, 396.5],
  [1023.44, 364.13],
  [1012.4, 375.5],
  [1581.58, 230.74],
  [1615.49, 222.46],
  [1635.6, 222.46],
  [1635.56, 221.7],
  [1664.19, 230.26],
  [1674.03, 230.36],
  [1630.5, 262.51],
  [1671.26, 235.12],
  [1281.46, 61.4],
  [1280.25, 20.86],
  [1303.28, 91.4],
  [1335.73, 89.54],
  [1341.57, 58.53],
  [1341, 16.28],
]
const targets = paving.map(([x, z]) => ({
  id: 'surface-' + [x, z],
  ray: [
    [x, 0.46, z],
    [x, -0.025, z],
  ],
  ignoreFoliage: true,
}))
const spec = { center: [1319, 208], span: 1500, views, targets, routes }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/utilities-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
const failures = Object.entries(run.blocked).filter(([, v]) => v !== null)
for (const { id } of targets) if (!Number.isFinite(run.rays[id])) failures.push([id, run.rays[id]])
assert.deepEqual(failures, [])
console.log(routes.length, 'utilities directions and', targets.length, 'pavement connections pass')

import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { capture } from '../scripts/sites/capture.mjs'

import { garages } from '../src/garages.js'
import { walkRoute } from '../src/route.js'

const views = {
  panther1: { from: [647, 3.3, 296], to: [627, 4, 308], fov: 56, portrait: false },
  panther2: { from: [649, 2.3, 333], to: [624, 4, 329], fov: 56, portrait: false },
  panther9: { from: [639, 4, 335], to: [626, 3.6, 327], fov: 60, portrait: true },
  red1: { from: [1179, 3.7, 170], to: [1206, 4, 153], fov: 56, portrait: false },
  red2: { from: [1184, 2.2, 158], to: [1200, 4, 158], fov: 58, portrait: true },
  red6: { from: [1311, 2, 139], to: [1295, 4, 138], fov: 60, portrait: true },
  red10: { from: [1179, 2, 104], to: [1199, 7, 130], fov: 56, portrait: false },
  tech1: { from: [1030, 2.4, 122], to: [1048, 4.5, 127], fov: 56, portrait: false },
  tech3: { from: [1102, 2, 70], to: [1106, 7, 102], fov: 56, portrait: false },
  tech6: { from: [1179, 2.4, 141], to: [1160, 5, 140], fov: 62, portrait: true },
  tech10: { from: [1109, 3, 213], to: [1107, 6, 189], fov: 56, portrait: false },
  tech13: { from: [1057, 2, 41], to: [1093, 6, 117], fov: 56, portrait: false },
}
const routes = []
function pair(id, points, mode = 'walk', endHeight = 0) {
  routes.push({ id, points, mode }, { id: id + '-back', points: points.toReversed(), mode, y: endHeight })
}

// Both shoulders at each line of columns and all the way across the entries.
for (const offset of [-0.51, 0, 0.51]) {
  pair('panther-east' + offset, [
    [629.6 + offset, 291],
    [629.6 + offset, 378],
    [625.55 + offset, 384],
    [625.55 + offset, 387],
  ])
  pair('panther-north' + offset, [
    [522, 302],
    [522, 296 + offset],
    [629.6, 296 + offset],
  ])
  pair('tech-retail' + offset, [
    [1045.5, 194.85 + offset],
    [1163, 194.85 + offset],
  ])
  pair('red-south' + offset, [
    [1192, 197.4 + offset],
    [1297, 197.4 + offset],
  ])
  pair('red-east' + offset, [
    [1299.35 + offset, 106],
    [1299.35 + offset, 197.4],
  ])
  pair('red-west' + offset, [
    [1192.4 + offset, 114],
    [1192.4 + offset, 197.4],
  ])
}
pair('tech-bridge', [
  [1157, 194],
  [1157, 224.61],
])
pair(
  'tech-upper',
  [
    [1168.4, 250],
    [1168.4, 233.1],
    [1160, 233.1],
    [1160, 240.93],
    [1161.96, 240.93],
    [1161.96, 234.12],
    [1157, 234.12],
    [1157, 192.72],
  ],
  'walk',
  6.06,
)
pair('tech-lift', [
  [1157, 224.61],
  [1157, 235.4],
  [1155.72, 235.4],
])
for (const z of [219.1, 214.4])
  pair(
    'under-tech-' + z,
    [
      [1130, z + 3.06],
      [1157, z],
      [1177, z - 2.25],
    ],
    'drive',
  )
pair('case', [
  [1102, 194.85],
  [1102, 208],
  [1102, 218.35],
])
pair('circle', [
  [1057, 194.85],
  [1047.5, 204.22],
  [1046.8, 210.4],
])
pair('across-112th', [
  [1157, 194.85],
  [1163.68, 197.4],
  [1194.4, 197.4],
])
pair('to-case', [
  [1206, 197.4],
  [1192, 197.4],
  [1187.5, 205],
  [1187.5, 221.5],
])
pair('red-south-east', [
  [1299.35, 197.4],
  [1305, 197.4],
  [1312.8, 204.29],
])
pair('panther-park', [
  [625, 285.3],
  [625, 296],
  [629.6, 296],
  [629.6, 318.34],
  [646.6, 318.34],
])
pair('panther-field', [
  [558.7, 270],
  [558.7, 282.7],
  [522, 282.7],
  [522, 305.36],
])
pair('panther-west', [
  [522, 302],
  [521.81, 385.6],
  [528, 387],
  [625, 387],
])
for (const [x, z, end] of [
  [618, 307, 641],
  [618, 329, 652],
  [618, 370, 654],
  [1207, 158, 1182],
  [1286, 116, 1306],
  [1286, 138, 1304],
  [1286, 179, 1309],
  [1058, 108, 1035],
  [1150, 108, 1170],
])
  pair(
    'portal-' + x + '-' + z,
    [
      [x, z],
      [end, z],
    ],
    'drive',
  )
const panther = garages.find((g) => g.number === 3)
const guided = walkRoute(panther, panther)
const last = []
for (let i = 0; i <= 120; i++) {
  const { x, z } = guided.sample(guided.length - 47 + (i * 47) / 120)
  last.push([x, z])
}
pair('panther-class', last)
const paving = [
  [522, 296],
  [522, 288],
  [522, 298],
  [532, 296],
  [560, 296],
  [616, 296],
  [625, 295],
  [629.6, 296],
  [629.6, 303],
  [629.6, 311],
  [629.6, 318.34],
  [632.5, 318.34],
  [629.6, 344],
  [629.6, 366],
  [629.6, 377],
  [627.56, 381],
  [625.55, 386],
  [539, 387],
  [571, 387],
  [600, 387],
  [1046.9, 194.85],
  [1053, 198.85],
  [1065.5, 194.85],
  [1102, 196.2],
  [1102, 198.74],
  [1157, 196.5],
  [1157, 200],
  [1157, 206],
  [1157, 226],
  [1157, 232],
  [1160, 233.1],
  [1164.02, 233.1],
  [1164.08, 233.1],
  [1154.5, 241.4],
  [1162, 195.45],
  [1170, 197.4],
  [1192.4, 197.4],
  [1192.4, 120],
  [1192.4, 146],
  [1192.4, 170],
  [1192.4, 190],
  [1207, 197.4],
  [1246, 197.4],
  [1287, 197.4],
  [1299.35, 197.4],
  [1299.35, 107],
  [1299.35, 122],
  [1299.35, 151],
  [1299.35, 185],
]
const targets = paving.map(([x, z]) => ({
  id: 'surface-' + [x, z],
  ray: [
    [x, 0.46, z],
    [x, -0.025, z],
  ],
  ignoreFoliage: true,
}))
const spec = { center: [940, 236], span: 972, views, targets, routes }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/stations-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }))
const failures = Object.entries(run.blocked).filter(([, v]) => v !== null)
for (const { id } of targets) if (!Number.isFinite(run.rays[id])) failures.push([id, run.rays[id]])
assert.deepEqual(failures, [])
console.log(routes.length, 'garage directions and', targets.length, 'pavement connections pass')

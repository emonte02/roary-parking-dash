import { capture } from '../scripts/sites/capture.mjs'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { walks } from '../src/passages.js'

// Reproducible public approaches, independent of individual building reviews.
const views = {
  lake: { from: [1176, 2.3, 338], to: [1173, 13, 443], fov: 46 },
  wellness: { from: [1154, 1.7, 400], to: [1176, 4.8, 442], fov: 58, portrait: true },
  corner: { from: [1235.3, 2, 429.6], to: [1202, 3.5, 374], fov: 54 },
  reverse: { from: [1234.5, 2.4, 384], to: [1141, 4, 409], fov: 55 },
  south: { from: [1190, 1.8, 432], to: [1172.65, 5, 310], fov: 53 },
  west: { from: [1083, 2.2, 509.6], to: [1146, 9, 509.6], fov: 53 },
  east: { from: [1260, 2, 509.6], to: [1198, 10, 509.6], fov: 55, portrait: true },
  lawn: { from: [1274, 2, 493], to: [1270, 7, 436], fov: 49 },
  service: { from: [1061, 2.9, 418], to: [1050, 4, 399], fov: 54, portrait: true },
  boulevard: { from: [1102, 3.2, 465], to: [1091, 6, 434], fov: 59 },
}
const routes = []
function both(mode, record) {
  for (const [id, points] of Object.entries(record))
    routes.push({ id, points, mode }, { id: id + '-reverse', points: points.toReversed(), mode })
}
both('walk', {
  'north-walk': [
    [1101, 335.8],
    [1211.5, 335.8],
  ],
  'lake-west': [
    [1172.65, 335.8],
    [1165, 345.6],
    [1159.7, 354],
    [1156, 369],
    [1153.4, 386],
    [1153.5, 399],
    [1157.3, 410],
    [1163.9, 421.5],
    [1172, 432],
    [1172, 445],
  ],
  'lake-east': [
    [1211.5, 335.8],
    [1223, 346.6],
    [1231.7, 358.7],
    [1234, 371],
    [1235.6, 389.8],
    [1238, 411],
    [1238.1, 421],
    [1235, 427.3],
    [1229, 431.12],
    [1217, 432],
    [1172, 432],
  ],
  'vh-gl': [
    [1113, 440.43],
    [1118, 440.43],
    [1122.4, 440.43],
    [1125, 450],
  ],
  'vh-terrace': [
    [1116, 440.43],
    [1146, 440.43],
  ],
  'oe-terrace': [
    [1232, 431.12],
    [1229, 431.12],
    [1225, 432],
    [1225, 440],
  ],
  'oe-lawn': [
    [1255, 444],
    [1254, 459],
    [1257, 472],
    [1264, 489],
    [1268, 500],
    [1271.4, 509.6],
  ],
  // The canopy extends inside both buildings. Stop outside the solid doors.
  'oe-cp': [
    [1295.2, 359],
    [1298, 359],
    [1301.1, 359],
  ],
  arcade: [
    [1084, 509.6],
    [1262, 509.6],
  ],
  cw2: walks[1],
  cw4: walks[3],
  'cu1-return': [
    [1050.62, 417.5],
    [1050.62, 384.36],
    [1057.72, 384.36],
    [1057.72, 373.5],
  ],
  'cu1-west': [
    [1023.52, 412],
    [1023.52, 370],
  ],
})
// Test both shoulders through the junction, including the narrower span
// between the bases of the OE–CP canopy piers.
for (const side of [-1, 1]) {
  const z = 440.43 + side * 1.24
  const east = 431.12 + side * 1.64
  const cp = 359 + side * 0.87
  both('walk', {
    ['vh-edge' + side]: [
      [1116.5, z],
      [1120, z],
    ],
    ['oe-edge' + side]: [
      [1227.8, east],
      [1230.25, east],
    ],
    ['cp-edge' + side]: [
      [1295.2, cp],
      [1301.1, cp],
    ],
  })
}
both('drive', {
  'plant-court': [
    [1050.2, 450],
    [1050.6, 439],
    [1053, 424],
    [1060.5, 416],
    [1060.5, 370],
  ],
  // The paired plants share a screened compound across the north end.
  // Stop with the front bumper clear of the closed gate.
  'west-aisle': [
    [1012, 377],
    [1012, 417],
    [1007, 424],
    [1007, 440],
  ],
  'library-approach': [
    [1058, 464.5],
    [1116, 464.5],
  ],
})
const spec = { center: [1167, 429], span: 334, views, routes, targets: [] }
process.umask(0o077)
mkdirSync('plans/reviews', { recursive: true })
const dir = mkdtempSync('plans/reviews/north-')
const run = await capture(spec, dir)
writeFileSync(dir + '/run.json', JSON.stringify({ spec, ...run }, null, 2))
console.log('Local game views and probes saved in', dir)
console.table(run.cost)
assert.deepEqual(
  Object.entries(run.blocked).filter(([, p]) => p !== null),
  [],
  'North campus obstructions',
)
console.log(routes.length, 'routes clear')

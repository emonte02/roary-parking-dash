import { rect } from './plan-ring.js'
import { PC, view as viewPC } from './sites/001-PC/plan.js'
export { casaColumns } from './sites/001-PC/plan.js'
import { DM, view as viewDM } from './sites/002-DM/plan.js'
export { maisonColumns } from './sites/002-DM/plan.js'
import { GC, view as viewGC } from './sites/003-GC/plan.js'
export { rotunda } from './sites/003-GC/plan.js'
import { sciencePlans, scienceViews } from './science-plans.js'

// Public-facing perimeters traced from the four first-floor drawings.
// North is -Z. The campus plan in buildings.json remains the roof survey.
// A ring here bounds a solid mass, never a colonnade or an overhead span.

// Ground-floor limits of the north block, fan-shaped auditorium and
// detached lift cores along the south edge of the library breezeway.
const GL = [
  [
    [1129, 442],
    [1129, 493.8],
    [1142.6, 493.8],
    [1142.6, 495.2],
    [1143, 495.2],
    [1143, 500.2],
    [1201, 500.2],
    [1201, 495.3],
    [1223.4, 495.3],
    [1223.4, 442],
    [1191, 442],
    [1191, 452],
    [1181, 452],
    [1181, 454],
    [1162, 454],
    [1162, 452],
    [1157.5, 452],
    [1157.5, 446.7],
    [1152.7, 446.7],
    [1152.7, 442],
  ],
  [
    [1157.3, 518.7],
    [1157.3, 521.2],
    [1153.5, 525.5],
    [1156.5, 531.2],
    [1156.1, 533.8],
    [1160.3, 538.1],
    [1160.3, 545.3],
    [1164.4, 548.3],
    [1167.2, 548.3],
    [1167.2, 551],
    [1178, 551],
    [1184.5, 545.1],
    [1184.5, 537],
    [1188, 533.2],
    [1187.4, 530.6],
    [1190, 525.5],
    [1186.8, 522],
    [1186.8, 518.7],
  ],
  rect(1143, 518.7, 1148.6, 524.4),
  rect(1195.2, 518.7, 1200.8, 524.4),
]
export const mallColumns = [
  1138.1, 1143, 1147.8, 1152.6, 1157.4, 1162.2, 1167.1, 1176.7, 1181.6, 1186.4, 1191.2, 1196, 1200.8, 1205.7,
].flatMap((x) => [504.8, 514.4].map((z) => [x, z]))

export const groundPlans = { GL, GC, PC, DM, ...sciencePlans }

// Named Free Drive stops show the architecture before returning to a
// normal street spawn. Raw taps on the map keep their immediate arrival.
export const coreViews = {
  ...scienceViews,
  GL: [1094, 5, 509.6, 1138, 16, 509.6],
  GC: viewGC,
  PC: viewPC,
  DM: viewDM,
}

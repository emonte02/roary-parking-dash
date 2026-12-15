import { sciencePlans, scienceViews } from './science-plans.js'

// Public-facing perimeters traced from the four first-floor drawings.
// North is -Z. The campus plan in buildings.json remains the roof survey.
// A ring here bounds a solid mass, never a colonnade or an overhead span.
const rect = (x, z, u, v) => [
  [x, z],
  [x, v],
  [u, v],
  [u, z],
]
const reflect = (ring, axis, center) =>
  ring
    .map((p) => {
      const q = [...p]
      q[axis] = 2 * center - p[axis]
      return q
    })
    .reverse()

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

// PC is drawn with north to the left. Its two detached stairs flank
// the north forecourt. The first continuous wall is behind both.
const PC = [
  [
    [1144.4, 649],
    [1144.4, 677.2],
    [1150.7, 677.2],
    [1150.7, 679.9],
    [1215.6, 679.9],
    [1215.6, 677.2],
    [1222.4, 677.2],
    [1222.4, 649],
  ],
  rect(1161.3, 632.8, 1167.6, 643.5),
  rect(1199.5, 633, 1205.9, 643.6),
  rect(1160, 682.8, 1206.1, 691.3),
  rect(1148.3, 685.2, 1154.6, 695.1),
  rect(1211.3, 685.2, 1217.5, 695.5),
  rect(1203.5, 693.6, 1209.1, 702.6),
]
export const casaColumns = [1143, 1152, 1161.2, 1170.2, 1179.3, 1188.4, 1197.5, 1206.6, 1215.7, 1223.5]

// DM has a mirrored pair of classroom blocks and two lower lecture wings.
// The setback changes at each chamfer. The middle stays open under a skylight.
const north = [
  [1074, 569.8],
  [1074, 581.5],
  [1081.5, 589.3],
  [1086.4, 589.3],
  [1086.4, 585.6],
  [1088.5, 585.6],
  [1088.5, 592],
  [1097.5, 592],
  [1097.5, 585.6],
  [1099.7, 585.6],
  [1099.7, 589.3],
  [1104.5, 589.3],
  [1112, 581.5],
  [1112, 569.8],
  [1108.4, 569.8],
  [1108.4, 566.3],
  [1077.6, 566.3],
  [1077.6, 569.8],
]
const east = [
  [1103.3, 593],
  [1103.3, 604.6],
  [1112, 605.8],
  [1117.6, 608.4],
  [1126.5, 602.9],
  [1126.5, 594.6],
  [1119.8, 587.3],
  [1112, 591.8],
]
const DM = [north, reflect(north, 1, 598.85), east, reflect(east, 0, 1093)]
export const maisonColumns = [1072, 1080.3, 1088.7, 1097.3, 1105.7, 1114].flatMap((x, j) =>
  (j === 0 || j === 5 ? [560.3, 568.5, 577, 585.6] : [560.3]).flatMap((z) => [
    [x, z],
    [x, 1197.7 - z],
  ]),
)

// The glass rotunda terminates the diagonal wing on the mall. Keep the
// south bookstore and clock portal independent of the central food court.
export const rotunda = [1259.4, 521.6, 6.95]
const [cx, cz, r] = rotunda
const GC = [
  [
    [1203.1, 562.9],
    [1211, 574.1],
    [1222.5, 580.4],
    [1250, 580.4],
    [1250, 586],
    [1248.2, 586],
    [1248.2, 604.4],
    [1260, 604.4],
    [1260, 609],
    [1268, 609],
    [1268, 626.6],
    [1291.7, 627.6],
    [1291.7, 613.5],
    [1299, 613.5],
    [1309.6, 621],
    [1315.6, 615.2],
    [1310.7, 608.3],
    [1317, 612],
    [1333, 612],
    [1337.5, 610.8],
    [1340, 605],
    [1337, 596],
    [1337, 590],
    [1339.4, 585.2],
    [1344.5, 578.8],
    [1344.5, 576.5],
    [1312.5, 576.5],
    [1312.5, 552.5],
    [1366, 552.5],
    [1366, 522],
    [1323, 522],
    [1323, 519.8],
    [1299, 519.8],
    [1299, 522],
    [1295, 522],
    [1295, 526.7],
    [1275.3, 526.7],
    [1275.3, 535],
    [1266.3, 535],
    [1262, 527],
    [1253, 521.6],
    [1246, 521.6],
  ],
  [
    [1242.6, 639.2],
    [1242.6, 661.3],
    [1251.5, 661.3],
    [1251.5, 668.6],
    [1268.2, 668.6],
    [1268.2, 660.4],
    [1277.1, 660.4],
    [1277.1, 668.6],
    [1317.6, 668.6],
    [1317.6, 643.9],
    [1310, 643.9],
    [1310, 634],
    [1308, 634],
    [1307.6, 630.2],
    [1293, 629.5],
    [1291.7, 627.6],
    [1268, 626.6],
    [1252, 626.6],
    [1252, 630.5],
    [1247.4, 630.5],
    [1247.4, 639.2],
  ],
  rect(1317.6, 644, 1346.7, 668),
  Array.from({ length: 24 }, (_, i) => [
    cx + r * Math.cos((i * Math.PI) / 12),
    cz - r * Math.sin((i * Math.PI) / 12),
  ]),
]
export const groundPlans = { GL, GC, PC, DM, ...sciencePlans }

// Named Free Drive stops show the architecture before returning to a
// normal street spawn. Raw taps on the map keep their immediate arrival.
export const coreViews = {
  ...scienceViews,
  GL: [1094, 5, 509.6, 1138, 16, 509.6],
  GC: [1275, 4, 699, 1272.5, 7.5, 669],
  PC: [1187, 3, 605, 1183.4, 9, 641],
  DM: [1128, 2.2, 653, 1101, 7.2, 631],
}

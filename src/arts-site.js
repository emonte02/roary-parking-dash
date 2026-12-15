import { rect } from './plan-ring.js'
import { ribbon, roundBends } from './north-site.js'

// Model-space metres. Keep the same reservations for verge props and
// roadside planting. The local builders place the actual entrances.
export const artsReserves = [
  [1186, 742, 91, 67], // MARC
  [1192, 809, 85, 103], // Frost
  [1277, 742, 36.5, 159], // Avenue of the Arts
  [1365, 585, 104, 111], // SASC
  [1470, 531, 99, 77], // chapel
  [907, 587, 37, 30], // control tower
]
export const promenade = { x: 1272.25, z: 809, width: 3.6 }
export const museumJet = [1216.1, 837.6, 5.6]
export const isMuseumLake = ([ring]) =>
  ring.every(([x, z]) => x > 1174 && x < 1247 && z > 774 && z < 895) && ring.some(([, z]) => z > 883)
export const isChapelLake = ([ring]) =>
  ring.every(([x, z]) => x > 1490 && z < 625) && ring.some(([x, z]) => x < 1510 && z > 530)

// Retain the dry strip below the projecting gallery. The angular
// terrace itself stays straight. Round the exposed banks only.
export function museumShore([shore]) {
  const grove = [
    [1199.4, 883.5],
    [1205, 886],
    [1210.4, 887.65],
    [1223, 879],
    [1235, 866.4],
    [1240.3, 863.5],
  ]
  const start = shore.findIndex(([, z]) => z > 880)
  const end = shore.findIndex(([x, z]) => x > 1245 && z < 864)
  return [roundBends([...shore.slice(0, start), ...grove, ...shore.slice(end)], true)]
}

// The south bank at the chapel bends around the new terrace. Keep the
// rest of the lake and its islands where they were in the campus survey.
export function chapelShore([shore, ...holes]) {
  const arc = roundBends([
    [1504.3, 531.1],
    [1504.3, 540.4],
    [1506.5, 544.3],
    [1513.7, 548.4],
    [1518.3, 548.85],
    [1528, 547.95],
    [1540.6, 549.15],
    [1552.05, 553.22],
    [1563.1, 560.05],
    [1569.15, 566.84],
    [1574.8, 570.4],
  ])
  return [
    [
      ...shore.slice(
        0,
        shore.findIndex(([, z]) => z > 530),
      ),
      ...arc,
      ...shore.slice(shore.findIndex(([x, z]) => x > 1576 && z > 580)),
    ],
    ...holes,
  ]
}

// Extend the through walk over small cuts in Navigate's paved polygons.
export const artsPaths = [
  rect(promenade.x - promenade.width / 2, 749.4, promenade.x + promenade.width / 2, promenade.z),
  // The museum supplies the inner arc of this circular landing.
  Array.from({ length: 13 }, (_, i) => {
    const a = (i / 6 - 1) * Math.acos(5 / 5.65)
    return [1272 + 5.65 * Math.cos(a), 871 + 5.65 * Math.sin(a)]
  }),
  ribbon(2.7, [
    [1272, 758.95],
    [1305.9, 776.96],
  ]),
  ribbon(2.8, [
    [1272, 798.9],
    [1305.9, 777.72],
  ]),
  rect(1272, 798.84, 1314.12, 801.63),
  ribbon(2.52, [
    [1272, 800],
    [1306.5, 822.4],
  ]),
  ribbon(2.66, [
    [1272.25, 870],
    [1274.5, 868],
    [1305.5, 825],
    [1306.5, 823.3],
  ]),
  ribbon(2.78, [
    [1272, 870.9],
    [1306, 891.6],
  ]),
  rect(1304.93, 755.79, 1307.18, 899.3),
  // Straight curb cuts at the two garage portals and the flared south
  // ends of the promenade. Walk from either side of the road island.
  rect(1306, 787.4, 1314.35, 790.6),
  rect(1306, 809.4, 1314.35, 812.6),
  ribbon(3.5, [
    [1271.85, 897.8],
    [1272.7, 903.84],
    [1278.74, 913.25],
    [1282.26, 919.1],
  ]),
  ribbon(3.4, [
    [1306.3, 898.4],
    [1306.1, 902.6],
    [1305.07, 912.17],
    [1302.41, 917.43],
  ]),
  // Tower forecourt and curb cuts. Keep the bay strip to the west clear.
  rect(928.65, 615.86, 931.35, 616.98),
  rect(928.65, 625.44, 931.35, 630.1),
  rect(918, 615.86, 919.6, 617.14),
  // Student Success and its north service court.
  ribbon(5.2, [
    [1398.7, 604.4],
    [1407.8, 597.8],
  ]),
  rect(1353.25, 652.6, 1365.2, 656.2),
  rect(1353.25, 661.8, 1365.2, 665.4),
  ribbon(4, [
    [1457, 695.8],
    [1454.1, 701.9],
    [1447.1, 712.3],
  ]),
  ribbon(3.1, [
    [1455.3, 583.62],
    [1463, 596],
    [1472.64, 615.65],
    [1473.19, 621],
    [1469.84, 639],
    [1468.9, 661],
    [1468.58, 675],
    [1465, 681.4],
    [1457, 696],
  ]),
  rect(1467.38, 640.97, 1471.54, 655.05),
  rect(1467.6, 669.5, 1471.6, 673.1),
  ribbon(3.4, [
    [1470.46, 627.64],
    [1483.35, 629.3],
    [1507.57, 647.57],
  ]),
  rect(1455, 534.04, 1472.3, 537.64),
  ribbon(3.6, [
    [1454, 584.4],
    [1462.4, 581.9],
    [1471.8, 579.72],
  ]),
  // Bell Chapel west walk and the two landings by the access lane.
  ribbon(2.2, [
    [1471.84, 535],
    [1470.9, 544],
    [1470.1, 558],
    [1470.74, 575],
    [1471.6, 580],
    [1475.2, 588],
    [1478.6, 593],
  ]),
  rect(1552.5, 594.92, 1555.5, 598.2),
  rect(1502.15, 598.7, 1505.85, 602.2),
  rect(1503.6, 597.35, 1518.5, 600.4),
  ribbon(3, [
    [1517, 599],
    [1528.4, 601],
    [1539, 598.65],
    [1554, 595.45],
  ]),
]

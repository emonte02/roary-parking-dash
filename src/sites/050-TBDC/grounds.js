import { box } from '../../art.js'
import { mix, pier, portal, cedar, tail, curve } from './plan.js'
import { at, offset, shift } from './faces.js'

const sand = 0xe4ddd2,
  rim = 0xcac2b3,
  joint = 0xb1a99c

// Each end is an actual three-metre cross section, including the one
// connecting to the existing parking walk southeast of the lake.
export const contacts = {
  west: [
    [1471, 578.5],
    [1471, 581.5],
  ],
  south: [
    [1502.5, 599],
    [1505.5, 599],
  ],
  east: [
    [1552.5, 595],
    [1555.5, 595],
  ],
}

const edge = [
  [1490, 553.25],
  [1499, 557.8],
  [1508, 559.7],
  [1511, 555.1],
  [1517, 552.6],
  [1526, 551.6],
  [1537, 552.6],
  [1545, 554.9],
  [1553, 558.6],
  [1559, 564.4],
  [1563, 570.4],
  [1565, 581.6],
]

function path(f, line, width, y, color) {
  const pairs = line.map((a, i) => {
    const d = offset(line[Math.max(i - 1, 0)], line[Math.min(i + 1, line.length - 1)], width / 2)
    return [shift(a, d), shift(a, [-d[0], -d[1]])]
  })
  for (let i = 1; i < pairs.length; i++) {
    const [l, r] = pairs[i - 1],
      [a, b] = pairs[i]
    f.quad(at(l, y), at(a, y), at(b, y), at(r, y), color)
  }
}

function railing(root, f) {
  for (let i = 1; i < edge.length; i++) {
    const a = edge[i - 1],
      b = edge[i],
      len = Math.hypot(a[0] - b[0], a[1] - b[1])
    const [x, z] = mix(a, b, 0.5)
    // Top rail remains an indexed box, including after campus instancing.
    box(root, 0x6d7069, x, 1.09, z, len + 0.04, 0.073, 0.074).rotation.y = Math.atan2(
      a[1] - b[1],
      b[0] - a[0],
    )
    for (const y of [0.32, 0.56, 0.83]) f.wall(a, b, y, y + 0.024, 0x9b998d)
    const n = Math.ceil(len / 2.6)
    for (let j = 0; j < n; j++) f.wall(mix(a, b, j / n), mix(a, b, j / n + 0.08 / len), 0.04, 1.09, 0x535553)
  }
}

// Keep the visible walks flush with ground-level travel. No raised slab
// across the drop-off, through the porch or on the terrace turn.
export function approaches(root, f, plant) {
  const { west, south, east } = contacts
  const drive = [
    ...west,
    [1474, 585],
    [1480.5, 590.7],
    [1493, 595.6],
    ...south,
    [1519.5, 599],
    [1520, 594],
    [1515.5, 593.6],
    [1517.85, 583.95],
    [1511, 581.8],
    [1508.7, 591.2],
    [1504, 596.8],
    [1493.5, 592.5],
    [1482, 587.6],
    [1476.8, 582.6],
    [1473.2, 578.5],
  ]
  f.deck(drive, 0.04, sand)
  path(
    f,
    [
      [1471, 581.26],
      [1474.4, 584.7],
      [1480.7, 590.3],
      [1493, 595.2],
      [1502.7, 598.66],
    ],
    0.22,
    0.049,
    rim,
  )
  const apron = [pier, cedar[0], portal[1], portal[0]]
  f.deck(apron, 0.052, 0xbeb4a5)
  f.deck([pier, portal[0], [1510.12, 585.3]], 0.051, 0xbeb4a5)
  for (let i = 1; i < 6; i++) {
    const t = i / 6
    path(f, [mix(pier, portal[0], t), mix(cedar[0], portal[1], t)], 0.028, 0.058, joint)
    path(f, [mix(...portal, t), mix(pier, cedar[0], t)], 0.027, 0.059, joint)
  }
  path(
    f,
    [mix(...portal, 0.26), mix(...portal, 0.74)].map((a) => shift(a, [-0.22, 0.64])),
    0.91,
    0.061,
    0x665f57,
  )
  for (const [x, z] of [
    [1498, 597.05],
    [1518.95, 598.14],
    [1478.7, 590.3],
  ]) {
    box(root, 0x353b3c, x, 0.46, z, 0.17, 0.87, 0.17)
    f.wall([x - 0.086, z + 0.087], [x + 0.086, z + 0.087], 0.82, 0.88, 0xaaa993)
  }

  const returnWalk = [
    [1472.58, 580],
    [1473.6, 573],
    [1474.3, 565],
    [1476.8, 562.2],
    [1484, 556.3],
    [1490, 555.4],
    [1498, 561],
  ]
  path(f, returnWalk, 3.12, 0.045, sand)
  const patio = [
    ...edge,
    [1562.25, 590.5],
    [1560.4, 593.05],
    [1557, 594.5],
    east[1],
    east[0],
    [1557.2, 588],
    [1550.7, 585],
    [1543.6, 580.6],
    [1542.9, 573],
    [1530, 566],
    [1515.2, 567.5],
    tail[0],
    [1502, 569.1],
    [1500.7, 571.9],
    [1488.4, 559.1],
    [1483.4, 557.4],
  ]
  f.deck(patio, 0.047, sand)
  path(f, edge, 0.5, 0.054, rim)
  path(
    f,
    [
      [1491, 556.8],
      [1499.2, 560.8],
      [1509, 562.3],
      [1513.2, 557.2],
      [1524, 554.6],
      [1536, 555.5],
      [1546, 558.3],
      [1556, 565.3],
      [1561, 574.1],
      [1561, 584.5],
    ],
    0.16,
    0.055,
    0xc1b7a8,
  )
  for (let i = 4; i < edge.length - 1; i++) {
    const a = edge[i]
    path(f, [a, mix(a, [1529, 571], 0.4)], 0.036, 0.055, joint)
  }
  railing(root, f)

  // September 2026 street elevation. Keep the fan palms on the lawn, clear
  // of the canopy approach. Low shrubs follow the outer bend of the terrace.
  for (const [x, z, h] of [
    [1492, 587.4, 10.55],
    [1504, 589.1, 10.2],
    [1495, 553.8, 6.7],
    [1500.4, 555, 6.3],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [1483, 575, 1.1],
    [1484.2, 576, 1.25],
    [1485.4, 577.1, 1.1],
    [1495.1, 565.4, 0.83],
    [1496.4, 566.7, 0.84],
  ])
    plant(3, x, z, h)
  const bed = curve([1520.8, 596], [1536, 599.4], [1550.6, 593], 12)
  for (const [i, [x, z]] of bed.entries()) plant(2, x, z, 1.42 + 0.15 * Math.cos(i * 4))
  for (let i = 4; i < edge.length - 1; i++) {
    const a = edge[i - 1],
      b = edge[i]
    const normal = offset(a, b, -0.92)
    for (let j = 0; j < 3; j++) {
      const [x, z] = shift(mix(a, b, j / 3), normal)
      plant(2, x, z, 0.99 + 0.31 * Math.sin(i * 3 + j * 2))
    }
  }
}

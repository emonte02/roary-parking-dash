import { box } from '../../art.js'
import { mass } from '../../core-art.js'
import { rect } from '../../plan-ring.js'
import { panel } from './entrance.js'
import { panther } from './sculpture.js'

const paving = 0xe6e3dd,
  line = 0xbdbbb7,
  mulch = 0x97543b
// The palm border runs at an angle to the glass. Gaps lead out to the
// eastern through walk. Two paths diverge toward the playing fields.
export const forecourt = [
  [632, 470],
  [642, 470],
  [650.4, 482.25],
  [660, 482.25],
  [660, 486.25],
  [651.5, 486.25],
  [654.2, 498.75],
  [660, 498.75],
  [660, 509.75],
  [656.1, 509.75],
  [661, 536],
  [661, 558],
  [651, 558],
  [639.9, 544.2],
  [633.6, 541.2],
  [628, 547.2],
  [638.5, 558],
  [631.5, 558],
  [624.8, 548.2],
  [624, 543],
  [637.2, 530.7],
  [637.2, 492.7],
  [625, 480.5],
  [626.8, 475],
]
const walks = [
  // Northwest arrival from the gates and parking. Leave a green pocket
  // between the loop and the two west buildings.
  [
    [549.5, 470],
    [552.5, 470],
    [552.5, 471.7],
    [537.3, 471.7],
    [533.3, 479],
    [532.9, 484.9],
    [533.6, 491],
    [534.6, 495.6],
    [558.6, 495.6],
    [558.6, 500.3],
    [528.6, 500.3],
    [528.6, 488],
    [527.4, 485.2],
    [527.4, 483.3],
    [529.6, 482.2],
    [530.2, 477.6],
    [535, 470],
  ],
  [
    [569.6, 470],
    [572.4, 470],
    [570.2, 478.9],
    [563.6, 486.8],
    [560.3, 485.2],
    [555.8, 481.7],
    [557.8, 479.3],
    [561, 481.7],
    [564.1, 481.7],
    [567.6, 477.5],
  ],
  [
    [551, 487],
    [559, 494.7],
    [559, 497],
    [556.2, 497],
    [549.4, 489.4],
    [535.2, 489.4],
    [533, 487],
  ],
  [
    [552.8, 538.7],
    [558.9, 529.6],
    [570, 540.7],
    [567.5, 544.1],
    [573.3, 550.8],
    [570, 558],
    [567.5, 558],
    [570.1, 551.5],
    [564.5, 545.8],
    [560, 548],
    [555.3, 546.4],
  ],
  rect(544.6, 471.7, 548, 473.95),
  rect(544.6, 552.55, 548, 558),
  rect(587.5, 471.68, 609, 477.6),
  rect(587.5, 552.4, 609, 555.5),
  rect(597.1, 555.5, 600.9, 558),
  [
    [546.3, 526.1],
    [553.4, 526.1],
    [558.5, 531.4],
    [556, 534.2],
    [550, 530.6],
    [546.3, 530.6],
  ],
]
export const palms = [
  [652.9, 489.1, 9.6],
  [654.1, 495.6, 10.55],
  [657.6, 515.7, 11.1],
  [658.55, 521.3, 10.5],
  [659.8, 526.8, 9.8],
  [659.65, 533.1, 10.25],
  [659.8, 539.5, 9.75],
]

function seat(root, x, z) {
  box(root, 0xdad9d2, x, 0.49, z, 0.65, 0.145, 2.45)
  for (const side of [-1, 1]) box(root, 0x8e8f89, x, 0.26, z + 0.83 * side, 0.5, 0.41, 0.14)
}
function lamp(root, x, z) {
  box(root, 0x535c62, x, 2.05, z, 0.115, 4.1, 0.115)
  box(root, 0xe4e4d5, x, 4.13, z, 0.36, 0.26, 0.36)
  box(root, 0x687178, x, 4.31, z, 0.57, 0.105, 0.57)
}

export function plaza(root, plant) {
  mass(root, forecourt, -0.02, 0.046, paving)
  for (const ring of walks) mass(root, ring, -0.025, 0.036, 0xd6d0c5)
  // Saw cuts stop at the slanted edge. A darker strip lies in the shade
  // of the metal awning.
  const joint = (x, z, w, d) => {
    panel(root, line, x, 0.053, z, w, d).rotation.x = -Math.PI / 2
  }
  for (let i = 0; i < 24; i++) {
    const z = 484.5 + i * 2.35
    const far = Math.min(660.9, 651 + (z - 484) * 0.194)
    joint((640 + far) / 2, z, far - 640, 0.025)
  }
  for (let i = 0; i < 8; i++) {
    const from = Math.max(484, 484 + (641 + i * 2.4 - 651) / 0.194)
    joint(641 + i * 2.4, (from + 538) / 2, 0.026, 538 - from)
  }
  panel(root, 0xbcb8b2, 640.06, 0.056, 511.5, 2.54, 34).rotation.x = -Math.PI / 2
  for (const z of [511.6, 525.5]) seat(root, 641.68, z)
  for (const [x, z] of [
    [652.2, 489.5],
    [653.1, 498.5],
    [655, 510.4],
    [657.7, 526.7],
    [654, 545.5],
  ])
    lamp(root, x, z)
  for (const [x, z, h] of palms) {
    const end = 660
    mass(root, rect(x - 0.58, z - 0.89, end, z + 0.89), 0.005, 0.066, mulch)
    plant(0, x, z, h)
    for (let u = x + 0.67; u < end; u += 0.83) plant(2, u, z, 0.6)
  }
  mass(
    root,
    [
      [641.3, 544.6],
      [644, 545.7],
      [650, 554],
      [647.2, 553.1],
    ],
    0.005,
    0.06,
    mulch,
  )
  for (const [x, z, h] of [
    [642.6, 545.7, 9],
    [644.35, 547.7, 8.85],
    [646.2, 549.85, 8.6],
    [630, 477, 7.8],
    [632.3, 549.5, 8.4],
    [563.8, 478, 6.8],
    [570, 481.1, 7.3],
    [540.8, 483.6, 7.5],
    [538.1, 492.5, 7.6],
    [545.2, 492.6, 7],
    [514, 503.7, 8.4],
    [516.2, 516, 8.55],
    [535.3, 530.5, 9.1],
    [562.4, 548, 7.8],
    [555.8, 551, 7.45],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [583, 557.6, 7.5],
    [575, 555.5, 7.5],
    [540, 534, 6.9],
    [516, 529, 6.75],
  ])
    plant(1, x, z, h)
  for (const [x, z] of [
    [630, 477],
    [632.3, 549.45],
    [541, 484],
    [539, 491.8],
    [567, 480],
    [646, 549.3],
  ])
    for (let i = -2; i <= 2; i++)
      plant(2, x + 0.72 * i, z + 0.46 * Math.cos(i * 3), 0.73 + 0.09 * Math.sin(i))
  panther(root)
}

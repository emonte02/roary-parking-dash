import { ExtrudeGeometry, Shape } from 'three'
import { box, cyl, mesh } from './art.js'
import { mass } from './core-art.js'
import { lotSpaces } from './route.js'
import { reservedBay } from './reserved-bays.js'
import { porch } from './west-site.js'

const rail = 0x858e91
const edge = 0xe5ded1
const stone = 0xd0bdae

// The straight leading edge and receding west side follow the angle of
// the new wing. Columns stand behind the nose, leaving a level east walk.
function greenSchoolPorch(root) {
  const rim = [
    [916.2, 536],
    [908.42, 544.4],
    [908.42, 546.94],
    [905.8, 551.5],
    [923.4, 551.5],
    [923.4, 536],
  ]
  mass(root, rim, 4.4, 4.84, 0xe1d5c8)
  mass(root, rim, 4.84, 4.93, 0xbac0be)
  box(root, 0x8d908f, 919.8, 4.89, 535.98, 7.25, 0.048, 0.08)
  for (let x = 916.85; x < 923.4; x += 1.58) box(root, 0x938c85, x, 4.62, 535.988, 0.021, 0.43, 0.03)
  for (let x = 908.05; x < 923.4; x += 1.55) {
    const start =
      x < 908.42 ? 546.94 + ((908.42 - x) * 4.56) / 2.62 : Math.max(536.03, 536 + ((916.2 - x) * 8.4) / 7.78)
    box(root, 0x9a9083, x, 4.39, (start + 551.5) / 2, 0.021, 0.02, 551.5 - start)
  }
  for (const [x, z, r] of [
    [914, 542.1, 0.4],
    [910.32, 548.84, 0.34],
  ]) {
    cyl(root, edge, x, 2.2, z, r, 4.4)
    cyl(root, 0xc7baaa, x, 0.09, z, r + 0.04, 0.18)
    cyl(root, 0x94877a, x, 4.36, z, r + 0.03, 0.08)
  }
  for (const [x, z, w] of [
    [919, 538.28, 6.48],
    [917.47, 546.5, 9.5],
  ]) {
    box(root, 0x9c9383, x, 4.38, z, w + 0.08, 0.052, 0.18)
    box(root, 0xffedbc, x, 4.346, z, w, 0.03, 0.112)
  }
  const { west, east, front, run, rise, landing, end } = porch
  const mid = (east + west) / 2,
    width = east - west
  for (let i = 0; i < 3; i++) {
    const z = front + i * run,
      height = (i + 1) * rise
    const depth = i === 2 ? landing - z : run
    box(root, stone, mid, height / 2 - 0.02, z + depth / 2, width, height + 0.04, depth)
    box(root, edge, mid, height - 0.018, z, width, 0.036, 0.045)
  }
  // Use a single pitched top over the grade change. The corresponding
  // continuous walking surface is sampled in porchHeight.
  const section = new Shape()
  section.moveTo(0, -0.04)
  section.lineTo(0, 3 * rise)
  section.lineTo(landing - end, 0)
  section.lineTo(landing - end, -0.04)
  section.closePath()
  const ramp = new ExtrudeGeometry(section, { depth: width, bevelEnabled: false })
  mesh(root, ramp, stone, west, 0, landing).rotation.y = Math.PI / 2
  for (const x of [west + 0.09, mid, east - 0.09]) {
    for (const [z, h] of [
      [front - 0.19, 1],
      [front + 2 * run, 1.41],
      [landing - 0.38, 1.41],
    ])
      cyl(root, rail, x, h / 2, z, 0.028, h)
    box(
      root,
      rail,
      x,
      1.205,
      front + run - 0.095,
      0.057,
      0.056,
      Math.hypot(run * 2 + 0.19, 0.41),
    ).rotation.x = -Math.atan2(0.41, 2 * run + 0.19)
    const a = front + 2 * run,
      b = landing - 0.38
    box(root, rail, x, 1.41, (a + b) / 2, 0.057, 0.056, b - a)
  }
}

function dropOff(root, plant) {
  // The line of low bollards turns the corner toward the auditorium.
  for (const [x, z] of [
    [946.43, 586.1],
    [945.71, 584.3],
    [945.31, 582.4],
    [945.27, 580.5],
    [945.69, 578.6],
    [947.74, 575.43],
    [949.41, 574.29],
    [953, 572.9],
    [954.82, 572.65],
  ]) {
    cyl(root, 0xded7c5, x, 0.43, z, 0.119, 0.86)
    cyl(root, 0x606965, x, 0.74, z, 0.122, 0.06)
  }
  plant(1, 962.2, 583.45, 9.15)
  plant(2, 958.5, 582.9, 0.93)
  plant(2, 964.1, 585.5, 1.05)
  // Low marker lights at the two noses of the island.
  for (const [x, z] of [
    [955.6, 581.29],
    [968.56, 585.14],
  ]) {
    cyl(root, 0x39454b, x, 0.36, z, 0.13, 0.72)
    cyl(root, 0xf7ebcb, x, 0.67, z, 0.14, 0.09)
  }
}

function healthParking(root, plant) {
  for (const bay of lotSpaces) {
    if (bay.use !== 'accessible' || bay.x < 870 || bay.x > 910 || bay.z < 617 || bay.z > 655) continue
    // The angled row faces southwest. The north-south row faces east.
    // The clinic stalls have a flush edge along the walk. Keep the approach
    // open instead of importing the stops from the Medicine parking lot.
    if (bay.x < 890) reservedBay(root, bay, bay.angle - Math.PI, bay.x < 878 ? 1 : 0, false)
    else reservedBay(root, bay, bay.angle, bay.z < 620 || (bay.z > 627 && bay.z < 629) ? -1 : 0, false)
  }
  // Three palms share the small circular island by the clinic.
  cyl(root, 0x886b50, 859.01, 0.008, 642.31, 2.86, 0.051)
  plant(0, 858.23, 642.13, 10.65)
  plant(0, 859.66, 641.41, 8.77)
  plant(0, 859.62, 643.34, 7.52)
  for (const [x, z, h] of [
    [871.8, 645.07, 6.8],
    [905.2, 655.36, 9.2],
    [910.87, 656.46, 7.6],
    [928.35, 661.34, 8.75],
  ])
    plant(1, x, z, h)
  for (const [x, z] of [
    [884.51, 652.48],
    [887.15, 654.75],
    [891.7, 659.11],
    [894.25, 664.67],
  ])
    plant(0, x, z, 8.61)
}

export function westGrounds(root, plant) {
  greenSchoolPorch(root)
  dropOff(root, plant)
  healthParking(root, plant)
  // Paired rows lead east from the law courts. A broadleaf grove takes
  // over where the diagonal walks meet in front of the Green School.
  for (let i = 0; i < 8; i++) {
    const x = 837.3 + i * 4.95
    if (i > 0) plant(0, x, 502.3, 9.76 + Math.sin(i))
    plant(0, x + 0.84, 510.5, 8.94 + Math.sin(i + 1))
  }
  for (const [x, z, h] of [
    [889, 523, 10.3],
    [898, 525.3, 8.43],
    [904, 519.62, 9.1],
    [894.66, 511.55, 11.86],
    [906.01, 511.86, 10.2],
    [941.55, 526.4, 8.1],
  ])
    plant(1, x, z, h)
}

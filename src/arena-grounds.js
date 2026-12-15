import { CircleGeometry, PlaneGeometry, RingGeometry, TorusGeometry } from 'three'
import { box, combine, combinePanels, cyl, group, mesh, navy, white } from './art.js'

// Court paint, rims and backboards share one static mesh per pair.
// Keep the uprights separate for the pedestrian collision index.
const flat = new PlaneGeometry()
const rim = new TorusGeometry(0.233, 0.026, 4, 12)
function panel(root, ink, x, y, z, w, d) {
  mesh(root, flat, ink, x, y, z, w, d, 1).rotation.x = -Math.PI / 2
}
function centerMark(root, turn) {
  const mark = group(root)
  mark.rotation.y = turn
  const bar = (x, z, w, d) => panel(mark, white, x, 0.088, z, w, d)
  // The white block letters face opposite sidelines on the paired courts.
  for (const x of [-1.05, -0.21, 0.34, 1.1]) bar(x, 0, 0.25, 1.18)
  for (const z of [-0.52, 0.52]) {
    bar(-0.21, z, 0.43, 0.15)
    bar(-1.05, z, 0.42, 0.15)
  }
  bar(-0.85, -0.49, 0.7, 0.2)
  bar(-0.78, -0.03, 0.48, 0.18)
  bar(-0.56, -0.41, 0.15, 0.31)
  bar(0.72, 0.48, 0.84, 0.22)
  for (const x of [0.34, 1.1]) bar(x, -0.54, 0.44, 0.14)
}

export function basketball(parent, x, z, single = false) {
  const apron = group(parent, x, 0, z)
  const pair = group(apron)
  const depth = single ? 12.28 : 12.65,
    width = 7.5,
    offset = single ? 0 : 9.15
  const ink = white
  const center = new RingGeometry(1.72, 1.82, 24)
  const arc = new RingGeometry(5.87, 5.97, 24, 1, Math.PI, Math.PI)
  box(pair, 0xc8bfae, 0, 0.031, 0, width * 2 + offset * 2 + 1.45, 0.045, depth * 2 + 2.99)
  for (const side of single ? [-1] : [-1, 1]) {
    const X = side * offset
    const court = group(pair, X, 0, 0)
    panel(court, single ? 0x294e74 : 0x34618a, 0, 0.06, 0, width * 2, depth * 2)
    panel(court, ink, 0, 0.078, 0, width * 2, 0.1)
    mesh(court, center, ink, 0, 0.08, 0).rotation.x = -Math.PI / 2
    centerMark(court, (side * Math.PI) / 2)
    for (const s of [-1, 1]) {
      const end = group(court, 0, 0, -s * depth)
      if (s < 0) end.rotation.y = Math.PI
      panel(end, ink, 0, 0.08, 0.06, width * 2, 0.1)
      panel(end, ink, width - 0.06, 0.08, depth, 0.1, depth * 2)
      mesh(end, arc, ink, 0, 0.08, 1.26).rotation.x = -Math.PI / 2
      for (const d of [-1, 1]) panel(end, ink, 1.82 * d, 0.08, 2.64, 0.09, 5.28)
      panel(end, ink, 0, 0.08, 5.24, 3.74, 0.1)
      mesh(end, center, ink, 0, 0.08, 5.24).rotation.x = -Math.PI / 2
      const height = 3.05
      box(apron, navy, X, 1.56, -s * (depth + 0.69), 0.19, 3.12, 0.19)
      box(end, navy, 0, height + 0.03, 0.1, 0.14, 0.15, 1.68)
      if (single) {
        // Round fan boards on the housing court, clear rectangles at WRC.
        box(end, ink, 0, height + 0.06, 0.88, 1.74, 0.26, 0.08)
        const fan = new CircleGeometry(0.87, 18, 0, Math.PI)
        for (const face of [-1, 1])
          mesh(end, fan, ink, 0, height + 0.18, 0.88 + face * 0.038).rotation.y = face < 0 ? Math.PI : 0
        mesh(end, rim, 0xd64629, 0, height, 1.19).rotation.x = -Math.PI / 2
        for (let i = 0; i < 8; i++) {
          const net = group(end, 0, height, 1.19)
          net.rotation.y = (i * Math.PI) / 4
          mesh(net, flat, ink, 0, -0.17, 0.176, 0.019, 0.36).rotation.x = 0.3
        }
        continue
      }
      box(end, ink, 0, height + 0.34, 0.88, 1.81, 1.05, 0.082)
      box(end, 0x445963, 0, height + 0.33, 0.931, 1.63, 0.86, 0.024)
      box(end, ink, 0, height + 0.16, 0.945, 0.61, 0.44, 0.028)
      box(end, 0x445963, 0, height + 0.16, 0.963, 0.52, 0.35, 0.017)
      mesh(end, rim, 0xf16a24, 0, height, 1.19).rotation.x = -Math.PI / 2
    }
  }
  if (single) combinePanels(pair)
  else combine(pair)
  return apron
}

function recreation(root, plant) {
  basketball(root, 805.88, 692.73)
  // Sand court just below the eastern palm row.
  box(root, 0xe4cc9b, 837.76, 0.022, 689.87, 15.33, 0.062, 22.55)
  for (const x of [832.3, 843.2]) cyl(root, navy, x, 1.26, 689.87, 0.086, 2.52)
  for (const y of [1.64, 1.91, 2.18, 2.45])
    box(root, y === 2.45 ? white : navy, 837.75, y, 689.87, 10.84, 0.04, 0.035)
  for (const x of [758.25, 770.55])
    for (const z of [700.06, 705.36, 710.72]) plant(0, x, z, 10.4 + 0.82 * Math.sin(x + z))
  for (const x of [783.63, 825.14])
    for (let j = 0; j < 6; j++) plant(0, x, 678.14 + 5.08 * j, 10.22 + 0.77 * Math.sin(j))
  for (const x of [787, 793, 799, 812, 818, 824]) plant(0, x, 709.55, 9.45)
  for (const x of [788.6, 807.74]) {
    box(root, 0x526c38, x + 6.64, 0.51, 708.42, 13.3, 1.02, 1.13)
    for (let j = 0; j < 11; j++) plant(2, x + j * 1.29, 708.42, 1.16 + 0.1 * Math.cos(j))
  }
  for (const x of [830.66, 836.36, 841.18]) {
    plant(0, x, 649.64, 9.2)
    plant(0, x, 673.6, 9.92)
  }
  // The shade trees sit in the strip between the west walk and the road.
  for (const [x, z] of [
    [697, 593],
    [700, 604],
    [700.55, 615],
    [702.6, 627],
    [705.2, 641],
    [707, 651.8],
    [713, 666.92],
    [726.22, 686.72],
  ])
    plant(1, x, z, 8.86 + 0.95 * Math.cos(z))
  for (const [x, z] of [
    [828, 623.21],
    [832.85, 629.76],
    [839.7, 629.56],
    [822.93, 611.3],
    [818.92, 605.19],
  ])
    plant(0, x, z, 10.56)
}

function approaches(root, plant) {
  for (const [x, z, h] of [
    [535.25, 461.51, 10.28],
    [537, 475.6, 8.58],
    [554.7, 442.31, 9.55],
    [566.18, 459.14, 7.56],
    [578.69, 464.41, 5.68],
    [612.8, 435.79, 10.53],
    [621.72, 449.39, 11.45],
    [625.1, 460.37, 8.72],
    [653.8, 450.61, 9.66],
    [650.62, 461.7, 10.45],
    [660.27, 469, 10.63],
    [532.05, 549.94, 10.33],
    [541.2, 555.1, 9.67],
    [560.57, 555.8, 9.06],
    [593.34, 560.32, 10.55],
    [611.42, 559.85, 9.88],
    [626.2, 569.74, 10.71],
    [640.34, 556.37, 8.82],
  ])
    plant(1, x, z, h)
  for (const [a, b] of [
    [487.42, 497.2],
    [511.9, 525.4],
    [528.91, 541.03],
  ]) {
    box(root, 0x895840, 665.16, 0.035, (a + b) / 2, 3.62, 0.055, b - a)
    for (let z = a + 0.53; z < b - 0.3; z += 0.91)
      for (const x of [663.97, 665.07, 666.24])
        plant(x < 664 && Math.sin(z) > 0 ? 3 : 2, x, z, 0.83 + 0.1 * Math.sin(z * 3))
  }
  for (const x of [329.84, 332.76]) for (let i = 0; i < 7; i++) plant(2, x, 572.8 + i * 0.65, 0.63)
  for (const [x, z] of [
    [319.11, 575.7],
    [337.6, 574.38],
    [373.26, 574.12],
    [376.63, 578.92],
    [360.81, 683.7],
  ])
    plant(1, x, z, 8.9)
  // Leave the gabled north door, both hoods and the shared hatch open.
  for (const [x, z, h] of [
    [361.5, 615, 7.65],
    [362, 624.5, 7.28],
    [362.4, 632.5, 8.1],
    [362.7, 651.6, 7.72],
    [363.1, 657.6, 6.85],
    [363.5, 674.6, 7.83],
    [363.6, 681, 7.12],
  ])
    plant(0, x, z, h)
  for (const [x, z] of [
    [361.35, 581.14],
    [361.88, 608.32],
    [378.9, 592.61],
    [378.78, 601.86],
  ])
    plant(0, x, z, 8.33)
}

function finlay(root, plant) {
  for (const [x, z] of [
    [346.9, 222.9],
    [353.39, 216.52],
    [361.48, 209.85],
    [368.1, 211.52],
    [373.94, 213.57],
    [383.23, 225.48],
    [382.8, 233.6],
    [357.55, 238.42],
    [361.18, 241.4],
    [364.87, 243.3],
    [344.64, 232.2],
  ])
    plant(0, x, z, 10.4 + 0.47 * Math.sin(z))
  for (const [x, z] of [
    [380.49, 199.96],
    [358.37, 258.43],
    [342.74, 247.21],
    [339.88, 327.94],
    [359.89, 317.29],
  ])
    plant(1, x, z, 9.42)
  for (const [x, z] of [
    [372.25, 251.53],
    [375.68, 250.81],
    [378.74, 249.89],
    [381.77, 248.07],
    [392.11, 237.21],
    [392.93, 234.26],
    [393.24, 230.45],
  ]) {
    cyl(root, 0x4f5c63, x, 0.37, z, 0.074, 0.74)
    cyl(root, white, x, 0.66, z, 0.08, 0.08)
  }
}

export function arenaGrounds(root, plant) {
  approaches(root, plant)
  recreation(root, plant)
  finlay(root, plant)
}

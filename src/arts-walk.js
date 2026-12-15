// Small outdoor landmarks along the Avenue of the Arts. Positions refer
// to FIU's public art map. The foundations stay in the walking index,
// while each garden's fine metalwork shares one draw.
import { CatmullRomCurve3, TorusGeometry, TubeGeometry, Vector3 } from 'three'
import { box, cyl, group, mesh, oval, combine } from './art.js'

const base = 0xe1dccf
const steel = 0xb1bdc7
const rust = 0x733f2c
const up = new Vector3(0, 1, 0)
function member(root, color, a, b, width, depth = width) {
  const v = new Vector3(...b).sub(new Vector3(...a))
  const p = v
    .clone()
    .multiplyScalar(0.5)
    .add(new Vector3(...a))
  const bar = box(root, color, p.x, p.y, p.z, width, v.length(), depth)
  bar.quaternion.setFromUnitVectors(up, v.normalize())
}
function curve(p, color, radius, points, segments = 8) {
  const line = new CatmullRomCurve3(points.map((v) => new Vector3(...v)))
  mesh(p, new TubeGeometry(line, segments, radius, 5), color, 0, 0, 0)
}

function steelGarden(root, garden) {
  // I Lean. An open diagonal passes between the two tall red plates.
  const red = group(garden, 1298.84, 0, 790.63)
  red.rotation.y = 1.06
  box(root, base, 1298.84, 0.145, 790.63, 2.63, 0.29, 2.28).rotation.y = 1.06
  member(red, 0xc21a1b, [-0.51, 0.25, 0.35], [-1.6, 8.54, 0.35], 0.62, 0.38)
  member(red, 0xac1518, [0.57, 0.25, -0.21], [-0.45, 6.62, -0.21], 0.96, 0.41)
  member(red, 0xe22e23, [1.05, 0.26, 0.25], [-0.39, 6.18, 0.25], 0.46, 0.27)
  member(red, 0xdb211a, [0.41, 0.26, -0.69], [0.03, 12.3, -0.69], 0.17, 0.26)
  member(red, 0xc31215, [-4.74, 2.43, 0.03], [3.34, 5.77, 0.03], 0.22, 0.25)
  member(red, 0xa91916, [-3.36, 2.07, -0.6], [2.86, 5.09, -0.6], 0.19, 0.17)

  // Dislocated Vertical. Keep the separate planes of the folded beam.
  const violet = group(garden, 1283.46, 0.34, 816.38)
  violet.rotation.y = 1.48
  box(root, base, 1283.46, 0.17, 816.38, 1.94, 0.34, 1.94).rotation.y = 1.48
  const line = [
    [0, 0, 0],
    [-0.36, 2.48, 0.02],
    [0.48, 1.63, 0.15],
    [0.87, 3.94, 0.27],
    [-1.47, 4.81, 0.49],
    [-0.76, 5.14, -0.5],
    [1.74, 4.52, -0.57],
  ]
  for (let i = 1; i < line.length; i++)
    member(violet, i % 2 ? 0x5029bc : 0x3f22a2, line[i - 1], line[i], 0.52, 0.59)

  // Composition in Diamond. A thin open crown above two hoops.
  const diamond = group(garden, 1291.39, 0.45, 837.56)
  diamond.rotation.y = 1.33
  box(root, 0xb8b5a9, 1291.39, 0.23, 837.56, 1.31, 0.46, 1.31)
  for (const s of [-1, 1]) {
    member(diamond, steel, [0.46 * s, 0, 0], [0.15 * s, 4.67, 0], 0.073)
    member(diamond, steel, [0.11 * s, 3.9, 0], [1.08 * s, 5.61, 0], 0.064)
    mesh(diamond, new TorusGeometry(0.52, 0.034, 4, 16), steel, 0.31 * s, 3.84, 0.03 * s)
  }
  const crown = [
    [0, 5.24, 0.9],
    [1.1, 5.61, 0],
    [0.05, 5.96, -0.96],
    [-1.1, 5.61, 0],
  ]
  for (const [i, a] of crown.entries()) member(diamond, steel, a, crown[(i + 1) % 4], 0.072)

  // Forth Bridge and Universal Grid. The openings are visible from
  // the museum door and from the return towards the garages.
  const crossing = group(garden, 1291.97, 0.08, 869.9)
  crossing.rotation.y = 1.34
  for (const [x, y, d] of [
    [-2.75, 0, 1],
    [-0.65, 1.23, 1],
    [1.45, 0, -1],
  ]) {
    const a = [x, y, 0],
      b = [x + 2.1, y, 0],
      c = [x + 2.1 + 1.08 * d, y + 1.23, 0],
      e = [x + 1.08 * d, y + 1.23, 0]
    for (const [u, v] of [
      [a, b],
      [b, c],
      [c, e],
      [e, a],
    ])
      member(crossing, 0x58352c, u, v, 0.2, 0.33)
  }
  box(root, 0x705448, 1291.97, 0.12, 869.9, 6.65, 0.24, 0.48).rotation.y = 1.34
  const grate = group(garden, 1276.81, 0.16, 858.73)
  grate.rotation.y = 0.78
  box(root, 0x776b5c, 1276.81, 0.088, 858.73, 2.56, 0.176, 2.56).rotation.y = 0.78
  for (const t of [-0.88, -0.44, 0, 0.44, 0.88]) {
    member(grate, rust, [-1.17, 0.05, t], [1.14, 0.58, t], 0.12)
    member(grate, rust, [t, 0.05, -1.17], [t, 0.58, 1.14], 0.12)
  }
}

function ceramics(root, garden) {
  // The ceramic group sits on three separate round footings.
  for (const [i, z] of [752.4, 756.77, 761.48].entries()) {
    const x = 1285.1
    cyl(root, base, x, 0.1, z, 1.05, 0.2)
    const p = group(garden, x, 0.19, z)
    p.rotation.y = 1.2 + i
    const clay = [0xbf7947, 0xd39960, 0xe5b572][i]
    cyl(p, clay, 0, 0.93, 0, 0.39, 1.86)
    for (let j = 0; j < 5; j++) {
      const hoop = mesh(
        p,
        new TorusGeometry(0.346, 0.114, 4, 8),
        j % 2 ? 0xeeb573 : clay,
        0,
        0.4 + j * 0.33,
        0.2,
      )
      hoop.rotation.y = j * 0.83
      hoop.rotation.z = 0.51 * j
    }
    curve(p, clay, 0.14, [
      [0.22, 0.49, 0],
      [-0.24, 1.29, -0.17],
      [0.32, 1.94, 0.21],
      [-0.32, 2.35, 0.09],
    ])
    oval(p, 0x6e9183, -0.18, 2.11, 0.13, 0.13, 0.12, 0.13)
  }
  // Fire Tree, seen against the covered arcade of the Gold garage.
  const tree = group(garden, 1289.08, 0.15, 776.61)
  tree.rotation.y = 1.24
  cyl(root, 0x817970, 1289.08, 0.083, 776.61, 1.96, 0.166)
  const patina = 0x79544a
  curve(tree, patina, 0.21, [
    [-0.64, 0, 0],
    [0.18, 1.48, 0],
    [-0.85, 3.04, 0],
    [-0.52, 4.32, 0],
  ])
  for (const s of [-1, 1]) {
    curve(tree, patina, 0.15, [
      [0, 1.41, 0],
      [s * 1.06, 2.13, 0.41],
      [s * 1.34, 3.12, 0.35],
      [s * 1.67, 3.58, 0.42],
    ])
    curve(tree, patina, 0.13, [
      [-0.71, 2.92, 0],
      [s * 0.54, 3.57, -0.64],
      [s * 0.67, 4.16, -0.58],
      [s * 0.81, 4.55, -0.25],
    ])
  }
}
// Keep the opposite bank and the ceramic row out of the view looking
// south from the museum. Neither shares the lawn's bounding sphere.
function blueStorm(root) {
  const storm = group(root, 1177.29, 1.18, 837.14)
  cyl(root, 0x4e5961, 1177.29, 0.6, 837.14, 0.13, 1.2)
  for (let j = 0; j < 12; j++) {
    const a = j * 2.4,
      r = 1.4 + 0.61 * Math.sin(j)
    member(
      storm,
      j % 3 ? 0x146697 : 0x3599b6,
      [0, 0, 0],
      [r * Math.cos(a), 0.33 + j * 0.24, r * Math.sin(a)],
      0.09,
      0.14,
    )
  }
}

// Four rounded bronzes on white bases, receding along the east-west
// walk behind Student Academic Success. Heights and poses are estimates.
function bronzes(root) {
  const row = group(root)
  const bronze = 0x362e2a
  for (const [i, x] of [1374.34, 1391.52, 1409.03, 1426.34].entries()) {
    const z = [689.12, 689.02, 689.45, 689.15][i]
    box(root, base, x, 0.29, z, 1.71, 0.58, 1.55)
    const p = group(row, x, 0.57, z)
    p.rotation.y = i * 1.43
    oval(p, bronze, 0, 0.46, 0.04, 0.72, 0.49, 0.49)
    const h = [0.81, 0.65, 1.09, 0.91][i]
    oval(p, bronze, -0.22, h, -0.16, 0.45, 0.44, 0.44).rotation.z = 0.44
    oval(p, bronze, -0.19, h + 0.38, 0.04, 0.19, 0.24, 0.21)
    curve(p, bronze, 0.175, [
      [-0.44, h, 0.01],
      [-0.56, 0.34, 0.38],
      [0.29, 0.18, 0.46],
      [0.48, h * 0.72, 0.18],
      [0.14, 0.7, 0.03],
    ])
  }
  combine(row)
}

export function artsWalk(root, plant) {
  const garden = group(root)
  steelGarden(root, garden)
  combine(garden)
  const grove = group(root)
  ceramics(root, grove)
  combine(grove)
  blueStorm(root)
  bronzes(root)
  // The museum projects out over a narrow planted bank.
  plant(1, 1213, 888, 12.3)
  for (const [x, z] of [
    [1226, 880],
    [1230, 876],
    [1234, 872],
  ])
    plant(0, x, z, 6.1)
  // The arcade edge is planted in interrupted runs. Gaps at each
  // intersection frame the portals and keep the diagonals clear.
  for (const z of [
    745, 752, 759, 766, 771, 784, 794, 807, 814, 835, 841, 847, 853, 859, 865, 871, 877, 883,
  ]) {
    const x = 1301.7 + 0.24 * Math.cos(z)
    plant(0, x, z, 9.8 + 1.7 * Math.sin(z * 1.3))
  }
  for (const [x, z, h] of [
    [1186, 807.5, 12.3],
    [1187.3, 819.5, 11],
    [1184.2, 824.1, 12.8],
    [1184, 844, 12.4],
    [1187.8, 855.8, 12.6],
    [1179.8, 870.7, 10.3],
    [1190, 886.5, 11.2],
    [1288, 748.7, 9.1],
  ])
    plant(1, x, z, h)
}

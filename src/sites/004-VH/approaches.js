import { box, cyl, label, navy } from '../../art.js'
import { concrete, face, mass, steps } from '../../core-art.js'

// Infill only to the edges of the campus sidewalks. In particular the
// east-west pavement at the GL section is already in the shared mesh.
const pads = [
  // West service walk and the return from the north sidewalk.
  [
    [1067.3, 378.2],
    [1067.3, 384.3],
    [1077.5, 384.3],
    [1077.5, 378.2],
    [1071.5, 378.2],
    [1071.5, 375.15],
    [1071.23, 375.5],
    [1069.6, 375.73],
    [1069.2, 375.17],
    [1069.2, 378.2],
  ],
  // North forecourt and the gap beside the angled screen.
  [
    [1094.4, 353.8],
    [1094.4, 372.1],
    [1105, 372.1],
    [1105, 360.35],
    [1102, 357.4],
    [1102, 362.52],
    [1101.76, 362.95],
    [1100.54, 363.59],
    [1096.53, 363.17],
    [1096.41, 353.8],
  ],
  [
    [1102, 354.6],
    [1102, 356.94],
    [1105, 359.9],
    [1118.5, 359.9],
    [1118.5, 353.8],
    [1102.59, 353.8],
  ],
  // Under the east bridge, then along the edge of the teaching wing.
  [
    [1097.9, 372.1],
    [1097.9, 382.1],
    [1094.4, 382.1],
    [1094.4, 402.6],
    [1109.6, 402.6],
    [1109.6, 439.3],
    [1113.8, 439.3],
    [1113.8, 401.21],
    [1112.63, 401.08],
    [1112.21, 385.31],
    [1112.71, 384.8],
    [1113.8, 384.83],
    [1113.8, 378.2],
    [1105, 378.2],
    [1105, 372.1],
  ],
  // At the south end the GL path meets the stair landing on the bias.
  [
    [1094.4, 427.1],
    [1094.4, 445.4],
    [1095.48, 445.4],
    [1095.6, 445.2],
    [1095.75, 440.95],
    [1112.6, 440.8],
    [1113.77, 440.2],
    [1113.8, 439.3],
    [1102.7, 439.3],
    [1102.7, 427.1],
  ],
  // Flush access from the head of the accessible parking aisle.
  [
    [1077.95, 455.65],
    [1079.29, 455.76],
    [1080.2, 455.7],
    [1080.28, 455.57],
    [1086, 455.31],
    [1086.37, 455.4],
    [1086.93, 455.84],
    [1087.7, 455.84],
    [1087.7, 453.65],
    [1077.84, 453.65],
    [1079.03, 454.85],
    [1078.95, 455.28],
  ],
  [
    [1075.9, 449.1],
    [1076.05, 448.75],
    [1077.1, 448.6],
    [1077.6, 449.1],
    [1077.6, 447.22],
    [1091.7, 447.22],
    [1091.31, 446.94],
    [1091.81, 446.4],
    [1094.02, 446.4],
    [1095.26, 445.8],
    [1095.48, 445.4],
    [1077.05, 445.4],
    [1076.99, 446.45],
    [1076.88, 446.83],
    [1076.59, 447.07],
    [1075.9, 447.33],
  ],
  // Close the curb return between the parking bay and the continuation east.
  [
    [1087.72, 461.1],
    [1087.72, 461.76],
    [1087.54, 461.97],
    [1088.35, 462.67],
    [1089.01, 462.81],
    [1089.19, 462.81],
    [1088.56, 462.3],
    [1088.41, 461.49],
    [1088.74, 461.1],
  ],
]
const metal = 0x575e5f

function bench(root, x, z, angle, base = 0) {
  const g = face(root, x, z, angle)
  g.position.y = base
  for (const side of [-1, 1]) box(g, metal, side * 0.8, 0.23, 0, 0.09, 0.46, 0.56)
  for (const dz of [-0.2, 0, 0.2]) box(g, 0x765449, 0, 0.47, dz, 2.16, 0.09, 0.18)
}

function entryGarden(root, plant) {
  box(root, concrete, 1106.3, 0.31, 352.41, 7.8, 0.62, 2.67)
  box(root, 0x574937, 1106.3, 0.63, 352.41, 7.45, 0.04, 2.37)
  for (const [x, h] of [
    [1103.7, 6.8],
    [1104.6, 7.7],
    [1105.9, 6.4],
    [1108.8, 7.55],
  ])
    plant(0, x, 352.84, h, 0.61)
  for (let i = 0; i < 10; i++) plant(i % 4 === 1 ? 3 : 2, 1102.95 + 0.74 * i, 352.26, 0.73, 0.62)
  box(root, navy, 1105, 1.52, 351.28, 3.2, 1.83, 0.32)
  box(root, 0xe3b748, 1105, 2.35, 351.25, 3.28, 0.28, 0.39)
  label(root, 'FIU', 1105, 2.35, 351.04, 0.59, 0.25, Math.PI, null, '#142d50', 'Georgia')
  label(root, 'Viertes Haus', 1105, 1.62, 351.09, 3.05, 0.52, Math.PI)
  plant(1, 1093.85, 351.65, 6.75)
  plant(0, 1102.65, 361.07, 5.6)
  for (let i = 0; i < 6; i++) plant(2, 1103.5, 359.2 + 0.64 * i, 0.73)
  cyl(root, metal, 1089.9, 2.25, 349.6, 0.074, 4.5)
  cyl(root, concrete, 1089.9, 4.46, 349.6, 0.19, 0.31)
  cyl(root, metal, 1089.9, 4.69, 349.6, 0.55, 0.09)
  for (const x of [1089, 1092.2, 1096.4, 1098.7]) {
    cyl(root, 0xf0b223, x, 0.51, 338.3, 0.114, 1.02)
    cyl(root, metal, x, 0.81, 338.3, 0.119, 0.107)
  }
}

// Steps serve the raised seating bay. The direct door approach passes
// around the south end at grade and connects all the way to the lake path.
function terrace(root, plant) {
  const g = face(root, 1107.7, 388.3, Math.PI / 2)
  box(g, 0xccc6b8, 0, 0.24, -2.3, 10.6, 0.48, 4.6)
  steps(face(root, 1107.7, 390.35, Math.PI / 2), 5.6, 3, [-2.67, 2.67], metal)
  box(g, concrete, 3.04, 0.72, 0.01, 4.44, 1.02, 0.24)
  box(g, concrete, -5.05, 0.69, 0.01, 0.4, 0.98, 0.24)
  bench(root, 1105.65, 386.1, Math.PI / 2, 0.48)
  for (let i = 0; i < 6; i++) plant(2, 1108.28, 383.45 + 0.69 * i, 0.83)
  for (let k = 0; k < 4; k++) {
    const x = 1113.85 + k * 0.88
    for (const s of [-1, 1]) cyl(root, metal, x, 0.38, 389.1 + 0.29 * s, 0.04, 0.76)
    box(root, metal, x, 0.76, 389.1, 0.08, 0.08, 0.66)
  }
}

export function approaches(root, plant) {
  for (const pad of pads) mass(root, pad, -0.049, 0.012, 0xd9d3c6)
  entryGarden(root, plant)
  terrace(root, plant)
  bench(root, 1095.05, 434.7, Math.PI / 2)
  bench(root, 1095.04, 369.6, Math.PI / 2)
  for (const [x, z, h] of [
    [1123.8, 366, 7.1],
    [1123.75, 374, 8.1],
    [1118, 382, 6.5],
    [1118.95, 397.5, 7.2],
    [1116.3, 405.6, 7.9],
    [1116.4, 414.4, 8.8],
    [1116.7, 421.2, 7.7],
    [1117.6, 426, 6.8],
    [1116.1, 434.4, 7.9],
    [1105.8, 446.6, 6.7],
    [1098.3, 454.4, 7.2],
  ]) {
    plant(0, x, z, h)
    for (const dz of [-0.75, 0.65]) plant(2, x, z + dz, 0.89)
  }
  plant(1, 1081.7, 349.9, 7.1)
  plant(0, 1075.3, 354.4, 7.5)
  plant(1, 1117.4, 410.3, 8.1)
}

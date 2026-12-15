import { BufferGeometry, Color, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three'
import { box, label, mesh } from '../../art.js'
import { courtStone } from '../../materials.js'
import { rect } from '../../plan-ring.js'
import edges from './edges.json' with { type: 'json' }

// Aprons stop at the west side of the shared walk. Its two round
// junctions and the walk past Frost are part of the campus path mesh.
const [frost] = edges
const edge = frost.point[0] - frost.width / 2
const sand = 0xe3d8c6,
  paving = 0xded6c7,
  border = 0xc4ad90

function surfaces(root) {
  const positions = [],
    colors = [],
    indices = []
  function pad(ring, color = paving, y = 0.026) {
    const base = positions.length / 3,
      tint = new Color(color)
    const outline = ring.map(([x, z]) => new Vector2(x, -z))
    for (const [x, z] of ring) {
      positions.push(x, y, z)
      colors.push(tint.r, tint.g, tint.b)
    }
    for (const [a, b, c] of ShapeUtils.triangulateShape(outline, []))
      indices.push(base + a, base + b, base + c)
  }

  // Narrow strip between the service bay and wall, wrapping around to
  // the terrace. Leave the curved SW 14th Street pavement untouched.
  pad([
    [1195.35, 761.6],
    [1198.6, 755.65],
    [1217.9, 755.65],
    [1219.8, 756.25],
    [1243.3, 756.25],
    [1243.3, 758.4],
    [1199.2, 758.4],
    [1199.2, 779.8],
    [1195.35, 779.8],
  ])
  pad(
    [
      [1242.3, 755.9],
      [1244.3, 752.5],
      [1244.3, 750.8],
      [1248.1, 750.8],
      [1248.1, 752.5],
      [1251.8, 755.1],
      [edge, 757.65],
      [edge, 760.8],
      [1265.4, 760.8],
      [1265.4, 779.25],
      [1261.45, 779.25],
      [1261.45, 791],
      [1265.2, 795.4],
      [edge, 796.8],
      [edge, 803.3],
      [1264.4, 804.4],
      [1260.6, 808.8],
      [1246, 808.8],
      [1246, 804.6],
      [1253.7, 799.8],
      [1253.7, 758.4],
      [1251.1, 758.4],
      [1251.1, 762.8],
      [1242.3, 762.8],
    ],
    sand,
    0.032,
  )
  pad(
    [
      [1254, 793.65],
      [1260.4, 793.65],
      [1267.9, 797.12],
      [1267.9, 803.1],
      [1264.3, 802.8],
      [1260, 799.73],
      [1254, 799.73],
    ],
    border,
    0.043,
  )
  pad(
    [
      [1254, 794.08],
      [1260.25, 794.08],
      [1267.4, 797.48],
      [1267.4, 802.62],
      [1264.5, 802.36],
      [1260.2, 799.3],
      [1254, 799.3],
    ],
    0xdfd3c5,
    0.049,
  )
  pad(
    [
      [1195.35, 779],
      [1199, 777.6],
      [1241.6, 777.9],
      [1241.6, 789.8],
      [1236.7, 793.7],
      [1232.5, 791],
      [1208.5, 791],
      [1200.1, 788],
      [1197.35, 785.25],
    ],
    0xe1cdb5,
    0.034,
  )
  pad(rect(1200, 779, 1240.8, 780.1), border, 0.044)
  for (let i = 0; i < 4; i++) {
    const x = 1203.2 + i * 8.4
    pad(
      [
        [x, 780],
        [x + 0.31, 780],
        [x + 3.41, 789.7],
        [x + 3.1, 789.7],
      ],
      border,
      0.047,
    )
  }

  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const stone = mesh(root, geo, courtStone, 0, 0, 0)
  stone.userData.ground = true
  stone.receiveShadow = true
}

export function approaches(root, plant) {
  surfaces(root)
  // Lake palms are below the terrace sight line from the north walk.
  for (const [x, z, h] of [
    [1204.3, 790.8, 7.5],
    [1211, 792.3, 8.7],
    [1219.5, 792.6, 8],
    [1227.4, 792.3, 7.3],
  ]) {
    plant(0, x, z, h)
    for (const dx of [-1.3, 0, 1.3]) plant(2, x + dx, z + 0.43, 0.86)
  }
  for (const [x, z, h] of [
    [1208.6, 785.6, 5.35],
    [1214.1, 786, 5.9],
    [1220.9, 785.8, 5.5],
    [1229.8, 785.9, 5.8],
  ]) {
    box(root, 0xbfa888, x, 0.06, z, 2.68, 0.04, 2.68)
    box(root, 0x705340, x, 0.09, z, 2.25, 0.035, 2.25)
    plant(0, x, z, h)
  }
  for (const [x, z, h] of [
    [1231, 743.6, 10],
    [1235.8, 750.1, 7.6],
    [1219.4, 747.3, 6.5],
    [1267.45, 767.9, 8.3],
  ])
    plant(1, x, z, h)
  // Low marker on the lawn beside the north approach.
  box(root, 0xd0c5b2, 1252.7, 0.25, 750.2, 2.52, 0.5, 0.55)
  box(root, 0x203656, 1252.7, 1.06, 750.2, 2.36, 1.17, 0.34)
  box(root, 0xd3ae5e, 1252.7, 1.61, 750.2, 2.38, 0.09, 0.36)
  label(root, 'MARC', 1252.7, 1.06, 750, 1.88, 0.62, Math.PI, null, '#f2ede2')
  for (const dx of [-1.5, 1.5]) plant(2, 1252.7 + dx, 750.3, 0.86)
  for (const z of [744.3, 749.1, 753.9]) plant(0, 1218.1, z, 7.8)
  for (const [x, z] of [
    [1241.3, 753.8],
    [1252.4, 753.6],
    [1266, 793.6],
    [1265.7, 805.6],
  ]) {
    box(root, 0x343c41, x, 2.04, z, 0.11, 4.08, 0.11)
    box(root, 0xf3e7c8, x, 4.09, z, 0.37, 0.28, 0.37)
    box(root, 0x4b5255, x, 4.29, z, 0.64, 0.11, 0.64)
  }
}

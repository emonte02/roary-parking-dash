import {
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  MeshLambertMaterial,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { box, group, mesh } from './art.js'
import { shedA } from './sites/017A-17A/model.js'
import { shedB } from './sites/017B-17B/model.js'

// Use a repeating panel for the chain link. The breaks in the boundary
// coincide with the path from the northwest and the two southwest walks.
function yardFence(root) {
  const sheet = document.createElement('canvas')
  sheet.width = 256
  sheet.height = 128
  const ctx = sheet.getContext('2d')
  ctx.strokeStyle = '#415253'
  ctx.lineWidth = 1.25
  ctx.beginPath()
  for (let x = -128; x < 384; x += 8) {
    ctx.moveTo(x, 0)
    ctx.lineTo(x + 128, 128)
    ctx.moveTo(x, 0)
    ctx.lineTo(x - 128, 128)
  }
  ctx.stroke()
  ctx.fillStyle = '#36494a'
  ctx.fillRect(0, 0, 256, 5)
  ctx.fillRect(0, 125, 256, 3)
  ctx.fillRect(0, 0, 6, 128)
  const map = new CanvasTexture(sheet)
  map.wrapS = RepeatWrapping
  map.colorSpace = SRGBColorSpace
  const xyz = [],
    uv = [],
    indices = [],
    barriers = []
  function run(x, z, u, v) {
    const w = Math.hypot(u - x, v - z),
      i = xyz.length / 3,
      count = Math.max(1, Math.round(w / 3.1))
    xyz.push(x, 0, z, u, 0, v, u, 1.6, v, x, 1.6, z)
    uv.push(0, 0, count, 0, count, 1, 0, 1)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
    barriers.push([(x + u) / 2, (z + v) / 2, w, Math.atan2(z - v, u - x), 0, 1.6])
  }
  run(316.96, 508.39, 332.7, 508.01)
  run(350.25, 507.61, 370.78, 507.23)
  run(370.78, 507.23, 370.91, 518.21)
  run(317.04, 512.22, 317.83, 546.39)
  run(318.02, 550.05, 318.09, 553.84)
  run(321.11, 555.53, 371.99, 554.59)
  run(371.99, 554.59, 371.79, 543.22)
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const fence = mesh(root, geo, new MeshLambertMaterial({ map, side: DoubleSide, alphaTest: 0.42 }), 0, 0, 0)
  fence.userData.barriers = barriers
}

// The two adjacent metal sheds have one finish and separate ground
// outlines. Share one draw and cull their panels in the normal scene pass.
function yardStores(root, plant) {
  const pair = group(root)
  shedA(pair, plant)
  shedB(pair, plant)
  const parts = pair.children.map((part) => {
    part.updateMatrix()
    return part.geometry.applyMatrix4(part.matrix)
  })
  if (!parts.length) return
  const joined = mesh(root, mergeGeometries(parts), pair.children[0].material, 0, 0, 0)
  joined.userData.staticPanels = true
  root.remove(pair)
}

function learningYard(root, plant) {
  yardStores(root, plant)
  yardFence(root)
  // Paved equipment pad with a small sand bed between the shed approaches.
  box(root, 0xc8ae85, 329.61, 0.006, 547.26, 3.61, 0.058, 1.38)
  for (const z of [546.55, 547.97]) box(root, 0x9a8062, 329.61, 0.035, z, 3.72, 0.12, 0.08)
  for (const [x, z, h] of [
    [312.16, 503.13, 7.9],
    [322.69, 512.49, 7.3],
    [325.89, 515.47, 10.4],
    [332.39, 501.21, 11.7],
    [344.24, 516.78, 8.42],
    [352.65, 502.45, 8.53],
    [359.43, 511.14, 8.53],
    [369.12, 501.55, 10.94],
    [368.24, 513.38, 8.67],
    [325.14, 525.97, 9.91],
    [330.84, 527.42, 8.57],
    [327.49, 536.22, 6.42],
    [338.91, 545.12, 12.7],
    [350.57, 549.97, 7.81],
    [362.46, 550.7, 8.33],
    [390.78, 509.86, 10.73],
    [390.22, 523.26, 11.23],
    [390.43, 544.12, 9.16],
  ])
    plant(1, x, z, h)
  for (const x of [312.1, 324.52, 337.26, 349.3, 361.14])
    plant(0, x, 493.75 - (x - 312) * 0.023, 8.2 + Math.sin(x))
  // Low sitting rails face the play lawn from under the two shade trees.
  for (const [x, z] of [
    [324.63, 527.34],
    [337.81, 542.52],
  ]) {
    box(root, 0x977355, x, 0.45, z, 2.25, 0.12, 0.47)
    for (const d of [-0.8, 0.8]) box(root, 0x546361, x + d, 0.21, z, 0.11, 0.42, 0.41)
  }
}

export function neighborGrounds(root, plant) {
  learningYard(root, plant)
  for (const [x, z, h] of [
    [1562.11, 833.14, 10.8],
    [1563.33, 845.44, 9.67],
    [1555.61, 850.06, 8.63],
    [1572.56, 862.89, 8.2],
    [1578.31, 866.69, 11.44],
    [1586.56, 864.9, 10.19],
    [1595.19, 866.58, 12.17],
    [1604.42, 869.45, 10.42],
    [1557.69, 899.68, 7.33],
    [1563.44, 904.14, 8.62],
    [1571.6, 910.99, 9.06],
  ])
    plant(1, x, z, h)
  for (const x of [1572.06, 1579.42, 1586.74, 1594.18, 1601.63, 1608.89, 1616.19]) {
    const z = 825.47 + (x - 1586.74) * 0.052
    plant(0, x, z - 3.02, 10.48 + Math.sin(x))
    plant(0, x - 0.22, z + 3.34, 9.74 + Math.cos(x))
  }
  for (const [x, z] of [
    [1557.56, 833.23],
    [1552.93, 839.4],
    [1548.68, 846.67],
    [1544.29, 853.57],
    [1534.23, 866.79],
    [1621.35, 857.15],
    [1622.52, 864.48],
  ])
    plant(0, x, z, 9.9 + Math.sin(z))
}

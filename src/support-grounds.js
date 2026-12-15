import { BufferGeometry, Float32BufferAttribute } from 'three'
import { mesh, box } from './art.js'
import { lotSpaces } from './route.js'
import { printHatch } from './support-site.js'

// Each sapling has three wooden braces angled inward to the trunk.
// Narrow triangular faces share one set of indices for the avenue.
function promenade(root, plant) {
  const positions = [],
    indices = []
  for (let i = 0; i < 9; i++) {
    const k = 1571.93 + i * 6.42
    for (const side of [-1, 1]) {
      const x = k + side * 3.21
      const z = 1765.8 - k + side * 3.21
      plant(1, x, z, 4.45 + 0.41 * Math.cos(i * 1.13 + side))
      for (let j = 0; j < 3; j++) {
        const a = (j * 2 * Math.PI) / 3 + i * 0.44
        const u = Math.cos(a),
          v = Math.sin(a)
        const first = positions.length / 3
        for (const [r, y] of [
          [1.13, 0],
          [0.075, 1.83],
        ]) {
          for (const [w, d] of [
            [-0.039, 0],
            [0.039, 0],
            [0, 0.061],
          ]) {
            positions.push(x + (r + d) * u - v * w, y, z + (r + d) * v + u * w)
          }
        }
        for (let m = 0; m < 3; m++) {
          const n = first + m,
            next = first + ((m + 1) % 3)
          indices.push(n, n + 3, next, next, n + 3, next + 3)
        }
      }
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const braces = mesh(root, geo, 0x78593c, 0, 0, 0)
  braces.userData.staticPanels = true
  braces.userData.range = 50
}

function innovation(root, plant) {
  promenade(root, plant)
  // SW 8th Street and the return along SW 107th Avenue.
  for (let i = 0; i < 13; i++) plant(0, 1551.7 + i * 8.78, 53.97 - i * 0.191, 9.3 + Math.sin(i * 2))
  for (let i = 0; i < 13; i++) plant(0, 1689.64 + 0.022 * i * 8.3, 89.72 + i * 8.3, 9.7 + Math.cos(i * 1.54))
  for (const [x, z, h] of [
    [1674.03, 60.07, 9.7],
    [1679.72, 64.03, 10.6],
    [1685.3, 73.95, 10.16],
    [1689.12, 79.1, 10.29],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [1558.93, 87.65, 6.45],
    [1546.6, 68.01, 7.4],
    [1544.16, 153.91, 6.9],
    [1550.45, 174.08, 6.5],
    [1556.25, 183.47, 5.65],
    [1494.6, 96.55, 9.63],
    [1508.01, 105.77, 8.6],
    [1493.14, 100.26, 12.3],
  ])
    plant(1, x, z, h)
}

function duplicating(root, plant) {
  // Keep the palms behind the marked access aisles and away from both
  // corners of the service turn. The northern two palms flank the tower.
  for (const [x, z, h] of [
    [936.37, 610.75, 8.8],
    [932.59, 627.97, 8.75],
    [938.63, 634.15, 9.71],
    [941.1, 641.8, 8.77],
    [946.61, 644.58, 7.81],
    [967.04, 616.81, 8.78],
    [967.43, 620.83, 9.35],
    [968.85, 626.2, 9.67],
    [971.04, 631.39, 8.96],
    [978.91, 648.39, 9.51],
    [982.26, 652.71, 9.06],
  ])
    plant(0, x, z, h)
  for (const [x, z, h] of [
    [930.2, 642.54, 7.91],
    [945.24, 656.28, 9.25],
    [955.96, 659.44, 9.81],
    [968.22, 663.72, 10.1],
    [980.34, 649.88, 8.94],
  ])
    plant(1, x, z, h)
  for (const bay of lotSpaces) {
    if (printHatch(bay) === undefined) continue
    const { x, z, angle } = bay
    box(
      root,
      0x3b74a4,
      x - 2.26 * Math.sin(angle),
      0.118,
      z - 2.26 * Math.cos(angle),
      1.77,
      0.16,
      0.17,
    ).rotation.y = angle
  }
}
export function supportGrounds(root, plant) {
  innovation(root, plant)
  duplicating(root, plant)
}

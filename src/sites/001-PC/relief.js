import {
  BufferGeometry,
  Float32BufferAttribute,
  Color,
  MeshLambertMaterial,
  ShapeUtils,
  Vector2,
} from 'three'
import { mesh } from '../../art.js'

// Original low-poly interpretation of Las Cuatro Razas. Layered dark
// plaques carry lighter, branching figures. One mesh keeps the silhouette,
// raking shadows and copper edges without a billboard or a draw per piece.
function bronzeFrieze() {
  const positions = [],
    colors = []
  function triangle(a, b, c, tint) {
    positions.push(...a, ...b, ...c)
    for (let i = 0; i < 3; i++) colors.push(tint.r, tint.g, tint.b)
  }
  function plaque(points, back, depth, finish) {
    const loop = points.map(([x, y]) => new Vector2(x, y))
    if (ShapeUtils.isClockWise(loop)) loop.reverse()
    const tint = new Color(finish)
    const front = loop.map((p) => [p.x, p.y, back + depth])
    const base = loop.map((p) => [p.x, p.y, back])
    for (const [i, j, k] of ShapeUtils.triangulateShape(loop, [])) {
      triangle(front[i], front[j], front[k], tint)
      triangle(base[k], base[j], base[i], tint)
    }
    const rim = tint.clone().multiplyScalar(1.36)
    for (let i = 0; i < loop.length; i++) {
      const j = (i + 1) % loop.length
      triangle(base[i], base[j], front[j], rim)
      triangle(front[j], front[i], base[i], rim)
    }
  }
  const tops = [
    2.3, 1.1, 2.7, 2.2, 3.7, 2.1, 3.25, 2.15, 3.1, 4, 2.9, 3.55, 2.65, 3.85, 2.45, 3.1, 1.95, 3.35, 2.05, 1.6,
    2.45,
  ]
  for (const [i, h] of tops.entries()) {
    const x = (i - 10) * 1.47,
      sign = i % 2 ? 1 : -1
    const lean = sign * (i === 0 || i === 20 ? 0.12 : 0.55 + 0.46 * Math.sin(i * 1.8))
    const low = -h * 0.78 - 0.5 + Math.sin(i * 3.8) * 0.73
    const front = 0.42 + (i % 3) * 0.09
    plaque(
      [
        [x - 0.88 + lean, h - 0.38],
        [x + 0.8 + lean, h],
        [x + 0.76, 0.42],
        [x + 0.54 - lean, low + 0.33],
        [x - 0.69 - lean, low],
        [x - 0.84, -0.96],
        [x - 0.5, 0.13],
      ],
      0,
      front,
      [0x473534, 0x3b2f31, 0x50403a, 0x392d2b][i % 4],
    )
    const y = 0.62 * Math.sin(i * 2.38) - 0.25
    const a = x + lean * 0.12
    const color = [0x906954, 0x735144, 0x815b46, 0x936f53][i % 4]
    const shape = (pts, d, tint = color) =>
      plaque(
        pts.map(([u, v]) => [a + u * sign, y + v]),
        front - 0.03,
        d,
        tint,
      )
    shape(
      [
        [-0.13, 1],
        [0.22, 0.77],
        [0.26, 0.02],
        [0.63, -0.48],
        [0.28, -0.55],
        [0.14, -1.53],
        [0, -1.6],
        [-0.08, -0.65],
        [-0.47, -1.08],
        [-0.7, -0.87],
        [-0.28, -0.05],
      ],
      0.38,
    )
    shape(
      [
        [-0.16, 0.89],
        [0.16, 1.43],
        [0.43, 1.32],
        [0.3, 0.91],
        [0.04, 0.76],
      ],
      0.47,
    )
    shape(
      [
        [-0.12, 0.2],
        [-0.83, 0.59],
        [-1.16, 1.32],
        [-0.92, 1.05],
        [-0.65, 0.81],
        [0.06, 0.59],
        [0.87, 1.14 + Math.cos(i) * 0.65],
        [0.64, 0.48],
        [0.1, 0.11],
      ],
      0.29,
    )
    shape(
      [
        [-0.11, 0.78],
        [0.12, 0.15],
        [-0.18, -0.35],
      ],
      0.51,
      0x624537,
    )
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  geo.computeBoundingBox()
  return geo
}
const casting = bronzeFrieze()
const patina = new MeshLambertMaterial({ vertexColors: true })
export function relief(g) {
  const art = mesh(g, casting, patina, 0, 13.07, 0.12)
  art.name = 'PC bronze relief'
}

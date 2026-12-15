import { BufferGeometry, Color, Float32BufferAttribute, MeshLambertMaterial, Vector3 } from 'three'
import { mesh } from '../../art.js'
import { lecture } from './plan.js'
import { elevations } from './elevations.js'

// One opaque sheet of small, individually coloured stone faces. The solid
// walls behind them carry the collision and the thickness at the reveals.
export function cladding(g) {
  const points = [],
    colors = []
  const stone = [0x89a3ab, 0x9fb5bb, 0x819ba5, 0x91aab3, 0x96b2b6, 0x93a9ad].map((c) => new Color(c))
  function course([x, z], [u, v], low, topA, topB, cols, rows) {
    function vertex(i, j, c) {
      const t = i / cols,
        high = topA + (topB - topA) * t
      points.push(x + (u - x) * t, low + ((high - low) * j) / rows, z + (v - z) * t)
      colors.push(c.r, c.g, c.b)
    }
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const c = stone[Math.floor((1 + Math.sin(i * 13.52 + j * 5.24 + x)) * 48) % stone.length]
        vertex(i, j, c)
        vertex(i + 1, j, c)
        vertex(i, j + 1, c)
        vertex(i, j + 1, c)
        vertex(i + 1, j, c)
        vertex(i + 1, j + 1, c)
      }
  }
  course([9.41, 28.778], [69.8, 28.778], 3.83, 4.75, 4.75, 137, 2)
  course([69.8, 23.464], [55.72, 23.464], 3.83, 4.75, 4.75, 32, 2)
  course([28.1, 25.918], [33.4, 25.918], 0.04, 4.4, 4.4, 11, 9)
  course([33.4, 25.918], [41.6, 25.918], 0.04, 4.4, 1.02, 17, 6)
  const skirt = lecture.map(([u, v]) => [u, v - 0.026])
  for (let i = 1; i < skirt.length; i++) {
    // Facing the former drive, the blue tile falls toward the east exit.
    course(skirt[i], skirt[i - 1], 0.04, 2.24 - i * 0.114, 2.24 - (i - 1) * 0.114, 5, 4)
  }
  // Three outward faces per slender picket. Share the tile buffer to
  // avoid hundreds of extra box transforms for the two railings.
  const enamel = new Color(0xe2e4e1)
  function rail(u, v, du, dv, n) {
    for (let i = 0; i < n; i++) {
      const x = u + (i * du) / n,
        z = v + (i * dv) / n
      const corners = [
        [x - 0.026, z - 0.02],
        [x, z + 0.027],
        [x + 0.026, z - 0.02],
      ]
      for (let j = 0; j < 3; j++) {
        const [a, b] = corners[j],
          [c, d] = corners[(j + 1) % 3]
        points.push(a, 4.73, b, c, 4.73, d, a, 5.76, b, a, 5.76, b, c, 4.73, d, c, 5.76, d)
        for (let k = 0; k < 6; k++) colors.push(enamel.r, enamel.g, enamel.b)
      }
    }
  }
  rail(9.53, 28.68, 60.26, 0, 281)
  rail(55.55, 23.6, 14.23, 0, 67)
  rail(4.15, 26.61, 5.05, 0, 24)
  rail(9.17, 26.64, 0, 1.92, 9)
  // The window frames and narrow mullions are flush with the facade.
  // Bake their fronts in the same buffer as the tile and railing.
  const point = new Vector3()
  const finish = new Color()
  function panel(wall, color, x, y, z, w, h) {
    wall.updateMatrix()
    finish.set(color)
    for (const i of [0, 1, 2, 2, 1, 3]) {
      point.set(x + (i & 1 ? w : -w) / 2, y + (i & 2 ? h : -h) / 2, z).applyMatrix4(wall.matrix)
      points.push(point.x, point.y, point.z)
      colors.push(finish.r, finish.g, finish.b)
    }
  }
  elevations(g, panel)
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(points, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  mesh(g, geo, new MeshLambertMaterial({ vertexColors: true }), 0, 0, 0)
}

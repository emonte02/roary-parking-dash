import { BufferGeometry, Float32BufferAttribute, MeshLambertMaterial, DoubleSide } from 'three'
import { box, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { pearl } from '../../health-art.js'

// Punched precast on three sides of the building. Keep the webs continuous
// so the cells remain legible even when the angled returns are subpixel.
const rows = 14
const bottom = 5.22
const height = 17.34

function grid(wall, width, count) {
  const dx = width / count
  const dy = height / rows
  for (let i = 0; i <= count; i++)
    box(wall, pearl, dx * i - width / 2, bottom + height / 2, 0.19, 0.34, height, 0.52)
  for (let i = 0; i <= rows; i++) box(wall, pearl, 0, bottom + i * dy, 0.2, width + 0.34, 0.35, 0.53)
}

// The concrete hoods pitch down and turn across the south elevation.
// Group the seven approximate orientations into one static mesh. Only
// the raised cells need extra faces in front of the common precast grid.
function shades(wall, width) {
  const vertices = [],
    indices = []
  function quad(a, b, c, d) {
    const i = vertices.length / 3
    vertices.push(...a, ...b, ...c, ...d)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  const w = width / 60,
    h = height / rows
  for (let i = 0; i < 60; i++) {
    const x = w * (i - 29.5)
    const side = i < 30 ? 1 : -1
    const band = Math.floor(Math.abs(i - 29.5) / 5)
    for (let j = 0; j < rows; j++) {
      const n = Math.min(3, Math.floor((j - band * 1.6 - 1) / 2))
      if (n <= 0) continue
      const y = bottom + j * h
      const depth = (w - 0.28) * Math.tan((n * 5 * Math.PI) / 180)
      const u = x - side * (w / 2 - 0.14),
        v = x + side * (w / 2 - 0.14)
      const base = 0.47,
        tip = base + depth
      const a = [u, y + 0.15, base],
        b = [u, y + h - 0.15, base]
      const c = [v, y + h - 0.15, base],
        d = [v, y + 0.15, base]
      const e = [u, y + h - 0.24, tip],
        f = [v, y + h - 0.24, base + 0.09]
      const g = [u, y + 0.15, tip - 0.09]
      quad(a, b, e, g)
      quad(b, c, f, e)
      const outer = [u - side * 0.25, y + h - 0.02, tip]
      quad(g, e, outer, [outer[0], y + 0.06, g[2]])
      quad(e, f, [v, outer[1], f[2]], outer)
      quad(g, d, [v, y + 0.04, base], [u, y + 0.04, g[2]])
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  mesh(wall, geo, new MeshLambertMaterial({ color: pearl, side: DoubleSide }), 0, 0, 0)
}

export function precast(root) {
  const back = face(root, 1334.4, 264.68)
  grid(back, 99.1, 60)
  shades(back, 99.1)
  grid(face(root, 1284.92, 261.06, -Math.PI / 2), 6.94, 4)
  grid(face(root, 1302.08, 239.1, Math.PI), 19.38, 12)
}

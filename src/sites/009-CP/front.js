import { Color, ConeGeometry, MeshLambertMaterial } from 'three'
import { box, label, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { center } from './plan.js'

// The south-facing stone is in shade for the whole game. Keep a little
// reflected light from the pale plaza on the front of the portico.
function reflected(rgb, gain) {
  return new MeshLambertMaterial({ color: new Color(rgb).multiplyScalar(gain) })
}
const cream = reflected(0xfff8e3, 1.8),
  sand = reflected(0xf8dbac, 1.54),
  tile = 0xe21c2a,
  joint = 0xeb977e,
  trim = 0xf4f2eb,
  bronze = 0x534942

function portal(root) {
  const g = face(root, center, 372.13)
  box(g, cream, 0, 4.58, -1.98, 12.05, 1.46, 3.96)
  label(g, 'CHEMISTRY & PHYSICS', 0, 4.86, 0.018, 4.35, 0.43, 0, null, '#504a47')
  for (const s of [-1, 1]) {
    box(g, cream, s * 5.38, 2.65, -2.94, 1.24, 5.3, 5.88)
    box(g, bronze, s * 5.55, 4.52, 0.04, 0.12, 0.24, 0.1)
  }
  // Four lintel joints continue the pier faces. Separate red jambs leave
  // a real clear opening behind each row of tiles.
  for (const x of [-4.8, -1.6, 1.6, 4.8]) {
    box(g, sand, x, 2.19, -0.55, 0.78, 4.38, 1.42)
  }
  for (const x of [-3.2, 0, 3.2]) {
    box(g, sand, x, 4.01, 0, 2.39, 0.74, 0.32)
    box(g, tile, x, 3.48, -0.085, 2.44, 0.32, 0.36)
    box(g, 0x5b493d, x, 3.59, -1.53, 2.42, 0.54, 2.54)
    box(g, 0x473b34, x, 3.55, -3.41, 2.41, 0.7, 1.25)
    for (const side of [-1, 1]) {
      const a = x + side * 1.07
      box(g, tile, a, 1.66, -0.085, 0.3, 3.32, 0.36)
      box(g, 0x6c5648, a, 1.8, -1.53, 0.32, 3.6, 2.54)
      box(g, 0x534339, a, 1.95, -3.41, 0.37, 3.9, 1.25)
      for (let i = 1; i <= 11; i++) {
        box(g, joint, a, (3.32 * i) / 11, 0.096, 0.299, 0.015, 0.009)
      }
    }
    for (let i = -3; i <= 3; i++) box(g, joint, x + 0.3 * i, 3.48, 0.097, 0.014, 0.316, 0.008)
  }
}

function drum(root) {
  const ring = (a, b) =>
    Array.from({ length: 48 }, (_, i) => {
      const angle = (i * Math.PI) / 24
      return [center + a * Math.sin(angle), 359 + b * Math.cos(angle)]
    })
  mass(root, ring(7.75, 9.68), 4.65, 17.67, reflected(0xffd59d, 1.61))
  mass(root, ring(7.84, 9.77), 17.67, 17.96, trim)
  mass(root, ring(6.94, 8.65), 17.96, 18.04, 0x928c85)

  // Shallow fan on the northern half of the crown.
  const fan = new ConeGeometry(1, 1, 36)
  const vertices = fan.attributes.position
  for (let i = 0; i < vertices.count; i++) if (vertices.getZ(i) > 0) vertices.setZ(i, 0)
  fan.computeVertexNormals()
  mesh(root, fan, 0xdadbd7, center, 18.64, 359, 5.52, 1.24, 6.58)
  for (let i = -6; i <= 6; i++) {
    const a = (i * Math.PI) / 12
    const g = face(root, center, 359, Math.PI + a)
    const r = 1 / Math.hypot(Math.sin(a) / 5.52, Math.cos(a) / 6.58)
    box(g, trim, 0, 18.65, r / 2, 0.064, 0.082, r).rotation.x = Math.atan(1.24 / r)
  }

  // Six lights follow the elliptical wall. Each pair of endpoints sets
  // the local chord and its heading, including the two short returns.
  const point = (i) => [center + 7.75 * Math.sin(i * 0.128), 359 + 9.68 * Math.cos(i * 0.128)]
  for (let i = -3; i < 3; i++) {
    const [x, z] = point(i),
      [u, v] = point(i + 1)
    const w = Math.hypot(u - x, v - z)
    const g = face(root, (x + u) / 2, (z + v) / 2, Math.atan2(z - v, u - x))
    for (const top of [8.25, 12.97]) {
      const h = 3.93
      box(g, bronze, 0, top - h / 2, 0.035, w + 0.015, h + 0.14, 0.09)
      box(
        g,
        [0x647a8e, 0x8897a5, 0x5c7286, 0x506377, 0x6e8190, 0x84939d][i + 3],
        0,
        top - h / 2,
        0.093,
        w,
        h,
        0.04,
      )
      for (let row = 0; row <= 3; row++) box(g, trim, 0, top - (row * h) / 3, 0.146, w + 0.02, 0.055, 0.09)
      box(g, trim, -w / 2, top - h / 2, 0.143, 0.055, h, 0.102)
      if (i === 2) box(g, trim, w / 2, top - h / 2, 0.143, 0.055, h, 0.102)
    }
  }
  box(root, trim, center, 8.29, 369.08, 2.2, 0.46, 0.56)
  for (const x of [-1, 0, 1]) box(root, trim, center + x, 6.71, 368.91, 0.12, 2.85, 0.14)
  box(root, trim, center, 7.08, 368.92, 2.06, 0.14, 0.16)
  for (const side of [-1, 1]) {
    const g = face(root, center + side * 4.3, 366.98, side * 0.64)
    box(g, bronze, 0, 15.13, 0.08, 0.35, 0.55, 0.16)
    for (const z of [368.45, 370.38]) {
      const x = center + side * (z < 369 ? 5.13 : 5.68)
      box(root, cream, x, 9.81, z, 1.65, 9.22, 2.14)
      for (const y of [6.1, 10.8]) box(root, 0xb2afa7, x, y, z, 1.69, 1.38, 2.18)
    }
    box(root, bronze, center + side * 5.15, 7.21, 371.61, 0.49, 0.48, 0.37).rotation.x = 0.24
  }
}

export function southEntrance(root) {
  drum(root)
  portal(root)
}

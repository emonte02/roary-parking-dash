import { CatmullRomCurve3, SphereGeometry, TubeGeometry, Vector3 } from 'three'
import { cyl, group, mesh } from '../../art.js'

// The bronze crouches along the rising edge of a rough outcrop. The cat faces
// southeast on a collidable circular stone seat.
export function panther(root) {
  const base = group(root, 660, 0, 504.25)
  cyl(base, 0xb8b2a7, 0, 0.206, 0, 2.71, 0.345)
  cyl(base, 0xe5e2da, 0, 0.406, 0, 2.8, 0.105)
  const cat = group(base, 0, 0.45, 0)
  cat.rotation.y = -1.02
  const form = new SphereGeometry(1, 7, 4)
  const bronze = 0x615049,
    glow = 0x7e6e5b,
    dark = 0x352a25
  function shape(color, x, y, z, w, h, d, slope = 0) {
    mesh(cat, form, color, x, y, z, w, h, d).rotation.z = slope
  }
  shape(0x393536, 0, 0.23, 0, 1.92, 0.44, 0.86)
  shape(0x443e40, 0.48, 0.43, 0.05, 1.19, 0.435, 0.685, 0.17)
  shape(0x3b3735, -0.72, 0.26, -0.09, 0.8, 0.36, 0.63, -0.14)
  shape(0x514947, 1.08, 0.28, -0.26, 0.56, 0.35, 0.48, 0.22)
  shape(bronze, 0.02, 1.43, 0, 1.16, 0.34, 0.35, -0.045)
  shape(bronze, 0.77, 1.43, 0, 0.61, 0.43, 0.36, -0.24)
  shape(bronze, 1.27, 1.24, 0, 0.39, 0.34, 0.34, -0.27)
  shape(glow, 1.55, 1.09, 0, 0.225, 0.154, 0.219, -0.31)
  shape(dark, 1.72, 1.14, 0, 0.088, 0.064, 0.115)
  for (const s of [-1, 1]) {
    shape(bronze, 1.16, 1.51, s * 0.209, 0.096, 0.148, 0.07)
    shape(dark, 1.52, 1.29, s * 0.209, 0.061, 0.025, 0.034, -0.22)
    shape(glow, 0.78, 1.37, s * 0.215, 0.28, 0.44, 0.21, -0.21)
    const step = s > 0 ? 0.08 : -0.18
    shape(bronze, 0.88 + step, 1.04, s * 0.28, 0.14, 0.39, 0.142, 0.45)
    shape(glow, 1.17 + step, 0.73, s * 0.3, 0.195, 0.107, 0.141)
    shape(bronze, -0.82, 1.32, s * 0.18, 0.39, 0.48, 0.24, 0.69)
    shape(bronze, -1, 0.93, s * 0.24, 0.27, 0.119, 0.149, 0.43)
    shape(bronze, -1.17, 0.68, s * 0.23, 0.091, 0.26, 0.099, -0.24)
    shape(glow, -1.07, 0.51, s * 0.24, 0.18, 0.087, 0.13)
  }
  const tail = new CatmullRomCurve3(
    [
      [-0.95, 1.54, 0],
      [-1.46, 1.45, 0.18],
      [-2.03, 1.07, 0.32],
      [-2.3, 1.02, 0.42],
      [-2.4, 1.19, 0.5],
    ].map((p) => new Vector3(...p)),
  )
  mesh(cat, new TubeGeometry(tail, 12, 0.059, 5), bronze, 0, 0, 0)
}

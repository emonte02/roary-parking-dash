import { box, group } from '../../art.js'
import { mass } from '../../core-art.js'

const enamel = 0xf0f1eb
const roof = 0xe2e9e9
const joint = 0x999b96

export function grahamArcade(root, path) {
  const [, , [x, z], [u, v]] = path
  const g = group(root, x, 0, z)
  g.rotation.y = -Math.atan2(v - z, u - x)
  const length = Math.hypot(u - x, v - z)
  const stations = [5.85, 11.48, 16.73, length - 0.25]
  const halfRoof = 2.06

  // The auditorium wall runs north-south across a 45 degree span.
  // Cut the GL end on that line. The other end is square under GC.
  function strip(color, bottom, top, half) {
    box(g, color, (length + half) / 2, (bottom + top) / 2, 0, length - half, top - bottom, 2 * half)
    mass(
      g,
      [
        [-half, -half],
        [half, half],
        [half, -half],
      ],
      bottom,
      top,
      color,
    )
  }
  strip(0xded6c6, 0, 0.05, 1.85)
  strip(roof, 2.54, 2.69, halfRoof)
  box(root, enamel, x + 0.06, 2.46, z, 0.18, 0.25, 2 * Math.SQRT2 * halfRoof)
  box(g, enamel, length - 0.03, 2.59, 0, 0.075, 0.23, 2 * halfRoof)

  // Box sections are also the camera stops. Run each soffit panel back
  // to the skewed header so the camera stays below the triangular return.
  for (let i = 0; i < 12; i++) {
    const offset = (i - 5.5) * 0.34
    const start = offset + 0.16
    box(g, 0xd9dad4, (length + start) / 2, 2.514, offset, length - start, 0.064, 0.327)
  }

  for (const side of [-1, 1]) {
    const offset = side * 1.58
    const edge = side * (halfRoof - 0.032)
    box(g, enamel, (length + edge) / 2, 2.618, edge, length - edge, 0.22, 0.078)
    box(g, joint, (length + edge) / 2, 2.492, edge, length - edge, 0.032, 0.065)
    const start = offset + 0.12
    box(g, enamel, (length + start) / 2, 2.42, offset, length - start, 0.19, 0.24)
    for (const station of stations) {
      box(g, enamel, station, 1.2, offset, 0.27, 2.4, 0.27)
      box(g, 0xc6c1b6, station, 0.125, offset, 0.31, 0.15, 0.31)
    }
  }
  for (const station of stations) {
    box(g, enamel, station, 2.424, 0, 0.21, 0.13, 2.92)
  }
  for (let i = 1; i < 11; i++) {
    box(g, 0xafa798, (length * i) / 11, 0.051, 0, 0.025, 0.006, 3.7)
  }
}

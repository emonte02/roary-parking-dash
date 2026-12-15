import { ink, panels, at } from './panels.js'
import { porch, side, upper, wings } from './plan.js'
import { approaches } from './approaches.js'

const stucco = 0xf9fcff,
  shade = 0xc7c1b7,
  cement = 0xe8e7df
const white = 0xffffff

// A hip with a ridge along the long axis. Keep the clay courses level
// across the hips, with a shadow line just below the projecting lip.
function hip(f, l, n, r, s, y, peak) {
  const rim = [
    [l, s],
    [r, s],
    [r, n],
    [l, n],
  ]
  const inset = Math.min(s - n, r - l) / 2
  const high = [
    [l + inset, s - inset],
    [r - inset, s - inset],
    [r - inset, n + inset],
    [l + inset, n + inset],
  ]
  for (const [i, b] of rim.entries()) {
    const a = rim.at(i - 1),
      p = high.at(i - 1),
      q = high[i]
    const w = Math.hypot(a[0] - b[0], a[1] - b[1])
    const crop = (410 * inset) / w
    f.wall(a, b, y - 0.18, y - 0.055, cement)
    f.wall(a, b, y - 0.055, y, 0x6f5a51)
    const vertices = [at(a, y), at(b, y), at(q, peak)]
    if (p[0] !== q[0] || p[1] !== q[1]) vertices.push(at(p, peak))
    f.polygon(vertices, white, [
      [604, 506],
      [1020, 506],
      [1020 - crop, 153],
      [604 + crop, 153],
    ])
  }
}

function roof(f) {
  // MDC 300502 separates the low wing, high cross hips and 13.56 m peak.
  hip(f, -5.78, -37, 5.78, -13.3, 3.66, 5.64)
  hip(f, -7.99, -18.02, 7.99, -2.95, 8.18, 10.97)
  hip(f, -9.38, -12.17, 9.38, 0.5, 8.16, 10.54)
  const rim = (i, r) => {
    const angle = ((i - 0.5) * Math.PI) / 4
    return [Math.sin(angle) * r, Math.cos(angle) * r - 6.36]
  }
  for (let i = 0; i < 8; i++) {
    const a = rim(i, 3.02),
      b = rim(i + 1, 3.02)
    const slot = (t) => [
      a[0] + t * (b[0] - a[0]) + 0.012 * Math.sin((i * Math.PI) / 4),
      a[1] + t * (b[1] - a[1]) + 0.012 * Math.cos((i * Math.PI) / 4),
    ]
    f.wall(a, b, 9.1, 12.51, stucco)
    f.wall(slot(0.37), slot(0.63), 11.13, 12.02, 0x242326)
    const p = rim(i, 3.16),
      q = rim(i + 1, 3.16)
    f.wall(p, q, 12.43, 12.56, 0xf4e7d6)
    f.polygon([at(p, 12.56), at(q, 12.56), [0, 13.56, -6.36]], i % 2 ? 0xe4ae7a : 0xf7c895)
  }
}

// Signed normals point out from the walls. Separate the dark panes from
// the pale sill and the deep shadow of the masonry head.
function windowBay(f, x, z, nx, nz, y, w, h, pair = false) {
  const point = (u, d) => [x + nz * u + nx * d, z - nx * u + nz * d]
  const l = -w / 2,
    r = w / 2
  f.wall(point(l, 0.01), point(r, 0.01), y, y + h, white, pair ? ink.pair : ink.pane)
  if (f.distant) return
  f.quad(
    at(point(l, 0.08), y - 0.06),
    at(point(r, 0.08), y - 0.06),
    at(point(r, 0), y + 0.015),
    at(point(l, 0), y + 0.015),
    white,
  )
}
function redDoor(f, y) {
  const a = [-1.03, 0.125],
    b = [1.03, 0.125]
  f.wall(a, b, y, y + 2.32, white, ink.door)
  f.wall([-1.11, 0.25], a, y, y + 2.34, shade)
  f.wall(b, [1.11, 0.25], y, y + 2.34, shade)
  f.wall([-1.12, 0.24], [1.12, 0.24], y + 2.32, y + 2.42, cement)
  f.wall([1.21, 0.03], [1.33, 0.03], y + 1.1, y + 1.34, 0x393c41)
}

function walls(f) {
  for (const [i, [l, n, r, s]] of wings.entries()) {
    const eave = i === 2 ? 3.7 : 8.21
    // The continuous rear face of each section closes the joint.
    // Leave out the hidden caps and the next section's facing wall.
    f.wall([l, n], [l, s], 0, eave, stucco)
    f.wall([r, s], [r, n], 0, eave, stucco)
    f.wall([r, n], [l, n], 0, eave, stucco)
    if (i === 0) f.wall([l, s], [r, s], 0, eave, stucco)
    if (f.distant) continue
    for (const sign of [-1, 1]) {
      const x = r * sign
      f.wall(
        [x + sign * 0.01, sign > 0 ? s : n],
        [x + sign * 0.01, sign > 0 ? n : s],
        eave - 0.26,
        eave - 0.07,
        cement,
      )
    }
  }
  for (const sign of [-1, 1]) {
    for (const d of [2.08, 5.84, 9.6]) {
      windowBay(f, 8.9 * sign, -d, sign, 0, 5, 1.18, 1.68, true)
      if (sign < 0 || d !== 5.84) windowBay(f, 8.9 * sign, -d, sign, 0, 1.42, 1.2, 1.3)
    }
    if (sign < 0) for (const d of [3.96, 7.72]) windowBay(f, -8.9, -d, -1, 0, 1.42, 1.2, 1.3)
    for (const d of [19.48, 23.21, 27, 30.81, 34.6])
      windowBay(f, 5.39 * sign, -d, sign, 0, 1.4, 1.18, 1.36, true)
    windowBay(f, 7.52 * sign, -14.6, sign, 0, 5, 1.2, 1.66, true)
    windowBay(f, 7.52 * sign, -15.9, sign, 0, 1.44, 1.12, 1.3)
    windowBay(f, 6.22 * sign, 0, 0, 1, 4.92, 1.47, 1.6, true)
    windowBay(f, 3.28 * sign, 0, 0, 1, 5.02, 0.61, 1.58)
    windowBay(f, 5.92 * sign, 0, 0, 1, 1.62, 0.85, 1.12)
    windowBay(f, 3.15 * sign, -36.58, 0, -1, 1.44, 1.17, 1.32)
  }
  f.wall([8.92, side.center + 0.52], [8.92, side.center - 0.52], porch, 2.86, 0xbbb9b0)
  f.wall([8.94, side.center + 0.38], [8.94, side.center - 0.38], 1.6, 2.56, 0x223143)
  // Bake the shade of the two deep soffits into the rear walls.
  f.wall([-5.03, 0.006], [5.03, 0.006], porch, 3.46, white, ink.shade)
  f.wall([-4.7, 0.006], [4.7, 0.006], upper, 7.73, white, ink.shade)
  for (const y of [porch, upper]) redDoor(f, y)
  f.wall([-0.14, 0.95], [0.14, 0.95], 3.29, 3.46, 0xfff5d9)
  f.wall([-0.14, 1.42], [0.14, 1.42], 7.5, 7.73, 0x393634)
}

function balcony(f) {
  f.block(-5.06, 0, 5.06, 4.16, 3.46, upper, stucco, cement)
  f.quad([-5.06, 3.46, 0], [5.06, 3.46, 0], [5.06, 3.46, 4.16], [-5.06, 3.46, 4.16], shade)
  f.wall([-0.64, 4.172], [0.64, 4.172], 3.57, 3.88, stucco, ink.number)
  for (const sign of [-1, 1]) {
    for (const x of [sign * 1.5, sign * 4.48])
      f.block(x - 0.21, 2.49, x + 0.21, 2.91, upper, 7.76, white, null)
    const [l, r] = sign > 0 ? [1.55, 5.04] : [-5.04, -1.55]
    f.block(l, 2.55, r, 4.16, 0, 3.46, stucco, null)
    f.rail([sign * 5.04, 0.03], [sign * 5.04, 4.16], upper)
    f.rail([sign * 5.04, 4.16], [sign * 3.16, 4.16], upper)
  }
  f.rail([-1.55, 4.16], [1.55, 4.16], upper)
  f.block(-5.06, -3.46, 5.06, 3.02, 7.73, 9.45, stucco, cement)
  f.quad([-5.06, 7.73, 0], [5.06, 7.73, 0], [5.06, 7.73, 3.02], [-5.06, 7.73, 3.02], cement)
  f.wall([-5.06, 3.035], [5.06, 3.035], 9.14, 9.18, 0xdad5ca)
  f.wall([-3.24, 3.045], [3.24, 3.045], 8.05, 8.71, stucco, ink.name)
}

export function jelke(root, plant, rings, mainFaces) {
  panels(root, (f) => {
    walls(f)
    roof(f)
    balcony(f)
    approaches(f, plant)
  })
}

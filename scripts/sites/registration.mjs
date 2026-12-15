import { vector } from './checks.mjs'

// A uniform scale and rotation preserve right angles and bay proportions.
// Source V must increase down the page. Campus +Z increases south.
export function register({ fit, test, tolerance }) {
  if (
    !Array.isArray(fit) ||
    fit.length < 3 ||
    !Array.isArray(test) ||
    test.length < 1 ||
    ![...fit, ...test].every((p) => vector(p, 4)) ||
    !Number.isFinite(tolerance) ||
    tolerance <= 0
  )
    throw Error('Supply 3+ control pairs, independent test pairs and a positive tolerance in metres')
  for (const offset of [0, 2]) {
    const points = [...fit, ...test].map((p) => p.slice(offset, offset + 2).join(','))
    if (new Set(points).size !== points.length) throw Error('Repeated registration point')
  }
  const [u, v, x, z] = fit[0].map((_, i) => fit.reduce((sum, p) => sum + p[i], 0) / fit.length)
  let uu = 0,
    vv = 0,
    uv = 0,
    ux = 0,
    uz = 0,
    vx = 0,
    vz = 0
  for (const [U, V, X, Z] of fit) {
    const du = U - u,
      dv = V - v
    uu += du * du
    vv += dv * dv
    uv += du * dv
    ux += du * (X - x)
    uz += du * (Z - z)
    vx += dv * (X - x)
    vz += dv * (Z - z)
  }
  const norm = uu + vv
  if (uu * vv - uv * uv <= 1e-6 * norm * norm || ux * vz - uz * vx <= 0)
    throw Error('Collinear or reflected controls. Verify north and the page axes.')
  const a = (ux + vz) / norm,
    b = (uz - vx) / norm
  const e = x - a * u + b * v,
    s = z - b * u - a * v
  const residual = ([U, V, X, Z]) => Math.hypot(a * U - b * V + e - X, b * U + a * V + s - Z)
  const training = fit.map(residual),
    independent = test.map(residual)
  const worst = Math.max(...training, ...independent)
  return {
    transform: [
      [a, -b, e],
      [b, a, s],
    ],
    scale: Math.hypot(a, b),
    clockwise: (Math.atan2(b, a) * 180) / Math.PI,
    training,
    independent,
    worst,
    passed: worst <= tolerance,
  }
}

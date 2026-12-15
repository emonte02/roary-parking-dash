import { picnicMaterial } from '../../picnic-material.js'
import { surfaces } from '../../picnic-surfaces.js'

const east = 507.36,
  south = 333.25,
  bearing = 0.0053
const halfWidth = 2.59,
  halfLength = 3.81,
  ridge = halfLength - halfWidth
const eave = 2.72,
  peak = 3.54,
  lip = eave - 0.14
const navy = 0x25435b

export function gazeboTen(root, adjacent) {
  const { panel, block, finish, append } = surfaces()
  const barriers = []
  const c = Math.cos(bearing),
    s = Math.sin(bearing)
  function barrier(x, z, width, low, top, angle = 0) {
    barriers.push([east + c * x - s * z, south + s * x + c * z, width, angle - bearing, low, top])
  }
  // WalkingMap expands each strip by the player's shoulder or the camera
  // radius. Include both outer faces and fill any gap between them.
  function solid(tint, x, y, z, w, h, d) {
    block(tint, x, y, z, w, h, d)
    const depth = d - 0.072,
      steps = Math.ceil(depth / 0.45)
    for (let k = 0; k <= steps; k++) barrier(x, z + depth * (k / steps - 0.5), w, y - h / 2, y + h / 2)
  }

  const corners = [
    [-halfWidth, eave, -halfLength],
    [-halfWidth, eave, halfLength],
    [halfWidth, eave, halfLength],
    [halfWidth, eave, -halfLength],
  ]
  const under = ([x, , z]) => [x, lip, z]
  const high = ([, , z]) => [0, peak, Math.sign(z) * ridge]
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 4]
    const slope = [a, b, high(b)]
    if (i % 2 === 0) slope.push(high(a))
    panel(0x8ea9b9, slope)
    panel(0xc2cdd0, slope.map(([x, y, z]) => [x, y - 0.14, z]).reverse())
    panel(navy, [a, under(a), under(b), b])
  }
  for (let i = -10; i <= 10; i++) {
    const z = i * 0.36
    const top = peak - ((peak - eave) * Math.max(0, Math.abs(z) - ridge)) / halfWidth
    barrier(0, z, 2 * halfWidth, lip, top)
  }

  block(0xc6bfb1, 0, -0.035, 0, 2 * halfWidth, 0.1, 2 * halfLength)
  for (const sign of [-1, 1]) {
    const x = sign * 2.13
    for (const z of [-3.35, 3.35]) solid(navy, x, 1.38, z, 0.19, 2.76, 0.19)
    solid(navy, 0, 2.62, sign * 3.35, 4.08, 0.22, 0.16)
    block(navy, x, 2.62, 0, 0.16, 0.22, 6.88)
    for (const edge of [-0.044, 0.044]) barrier(x + edge, 0, 6.88, 2.51, 2.73, Math.PI / 2)
  }

  // Crosswise tables leave two continuous side aisles and a clear
  // east-west passage between the backless seats.
  for (const z of [-1.7, 1.7]) {
    solid(0x547383, 0, 0.745, z, 1.8, 0.085, 0.76)
    for (const sign of [-1, 1]) {
      solid(0x44647b, 0, 0.455, z + sign * 0.78, 1.8, 0.075, 0.31)
      block(navy, sign * 0.62, 0.36, z, 0.105, 0.69, 0.14)
      block(navy, sign * 0.62, 0.38, z, 0.1, 0.085, 1.47)
    }
  }
  // Both hips have the same span and metal finish. Keep the independent
  // registrations and collision strips while submitting the pair together.
  if (adjacent) {
    append(adjacent, east, south, bearing)
    barriers.push(...adjacent.barriers)
  }
  const shelter = finish(
    picnicMaterial(halfWidth, halfLength, eave, peak, lip, ridge),
    halfWidth,
    halfLength,
    lip,
    peak,
  )
  shelter.position.set(east, 0, south)
  shelter.rotation.y = -bearing
  shelter.userData.barriers = barriers
  root.add(shelter)
}

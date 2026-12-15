import { back, deck, east, guards, porch, ramp, rise, tread, west } from './plan.js'

const slab = 0xb6b9af,
  edge = 0x7a827f,
  steel = 0x586267

// Build a sloping walk or a level tread. Elevations are at the north
// and south ends. The exposed return runs down to grade.
function paving(face, left, right, north, south, h, end, sides) {
  const top = [
    [left, h, north],
    [left, end, south],
    [right, end, south],
    [right, h, north],
  ]
  face(slab, top)
  for (const i of sides) {
    const a = top[i],
      b = top[(i + 1) % 4]
    face(edge, [[a[0], -0.055, a[2]], [b[0], -0.055, b[2]], b, a])
  }
}

// Use the very same segments for camera barriers and the two rails.
// No collision boxes span the stair openings or the landing turn.
function guard(face, [x, z, y, u, v, h], close, posts) {
  const run = Math.hypot(u - x, v - z)
  const nx = (v - z) / run,
    nz = (x - u) / run
  const at = (t, d, above) => [x + (u - x) * t + nx * d, y + (h - y) * t + above, z + (v - z) * t + nz * d]
  const count = Math.ceil(run / (close ? 2.1 : 3.5))
  for (let i = 0; i <= count; i++) {
    const t = i / count
    const key = i === 0 ? x + ',' + z : i === count ? u + ',' + v : null
    if (key && posts.has(key)) continue
    if (key) posts.add(key)
    const a = t - 0.03 / run,
      b = t + 0.03 / run
    const points = [
      [a, -0.03],
      [b, -0.03],
      [b, 0.03],
      [a, 0.03],
    ]
    if (close && key)
      face(
        0x909b9f,
        points.map((p) => at(...p, 1.03)),
      )
    const cap = key ? 1.03 : 1
    for (let j = 0; j < 4; j++) {
      const p = points[j],
        q = points[(j + 1) % 4]
      face(steel, [at(...p, -0.05), at(...q, -0.05), at(...q, cap), at(...p, cap)])
    }
  }
  for (const height of close ? [0.47, 1] : [1]) {
    const top = height + 0.028,
      bottom = height - 0.028
    for (const sign of [-1, 1]) {
      const a = sign > 0 ? 0 : 1,
        b = 1 - a,
        d = 0.03 * sign
      face(steel, [at(a, d, bottom), at(b, d, bottom), at(b, d, top), at(a, d, top)])
    }
    face(0x909b9f, [at(0, -0.03, top), at(1, -0.03, top), at(1, 0.03, top), at(0, 0.03, top)])
  }
  return [(x + u) / 2, (z + v) / 2, run, Math.atan2(z - v, u - x), 0, Math.max(y, h) + 1.03]
}

export function approaches(face, close) {
  // Side indices follow the top face from the west edge clockwise on screen.
  // Leave out the faces buried under the next step or inside the wall.
  paving(face, ramp.left, ramp.right, ramp.toe, ramp.head, 0, deck, [0, 2])
  paving(face, east, porch.edge, ramp.head, porch.end, deck, deck, [1, 2, 3])
  paving(face, back.edge, west, back.start, back.end, deck, deck, [0, 1, 3])

  // Five risers each. The rear steps run parallel to the wall, while
  // the garage-side stairs turn out across the narrow lawn.
  for (let i = 0; i < 4; i++) {
    const x = porch.edge + i * tread,
      z = back.start - i * tread
    const y = deck - rise * (i + 1)
    paving(face, x, x + tread, porch.gap, porch.end, y, y, [1, 2, 3])
    paving(face, back.edge, west, z - tread, z, y, y, [0, 3])
    if (close) {
      const a = x + tread - 0.04,
        b = z - tread + 0.04
      face(steel, [
        [a, y + 0.003, porch.gap],
        [a, y + 0.003, porch.end],
        [a + 0.027, y + 0.003, porch.end],
        [a + 0.027, y + 0.003, porch.gap],
      ])
      face(steel, [
        [back.edge, y + 0.003, b],
        [west, y + 0.003, b],
        [west, y + 0.003, b - 0.027],
        [back.edge, y + 0.003, b - 0.027],
      ])
    }
  }
  const posts = new Set()
  return guards.map((segment) => guard(face, segment, close, posts))
}

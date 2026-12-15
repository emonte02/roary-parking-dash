import { elevations } from './elevations.js'
import { box, group } from '../../art.js'
import { face } from '../../core-art.js'
import { origin, yaw, wings, lowWing, porches, stair, roof, point, local } from './plan.js'

const sand = 0xe9d1a3,
  concrete = 0xd9d2c4,
  membrane = 0xd9d9cf,
  shade = 0xac9576

function block(g, [x, z, u, v], y, h, paint) {
  box(g, paint, (x + u) / 2, y, (z + v) / 2, u - x, h, v - z)
}

function shell(g, bounds, height) {
  block(g, bounds, (height - 0.12) / 2, height - 0.12, sand)
  block(g, bounds, height - 0.06, 0.12, membrane)
}

function porch(g) {
  const { top, run, half, steps, span, depth } = stair
  for (const y of [top, roof]) {
    box(g, y === roof ? membrane : concrete, 0, y - 0.11, -depth / 2, 2 * span, 0.22, depth)
  }
  for (let i = 0; i < steps; i++) {
    const h = (top * (i + 1)) / steps
    box(g, concrete, 0, h - 0.115, run * (1 - (i + 0.5) / steps), half * 2, 0.23, run / steps + 0.017)
  }
  for (const side of [-1, 1]) {
    for (const y of [0.51, 0.99]) {
      box(g, shade, half * side, top / 2 + y, run / 2, 0.06, 0.06, Math.hypot(run, top)).rotation.x =
        Math.atan2(top, run)
      box(g, shade, ((half + span) * side) / 2, top + y, 0, span - half, 0.06, 0.06)
    }
    for (let i = 0; i <= 4; i++) {
      box(g, shade, half * side, top * (1 - i / 4) + 0.49, (run * i) / 4, 0.065, 1.06, 0.065)
    }
    for (const y of [0, top]) {
      box(g, 0x4a463f, side * 1.65, y + 1.07, -depth + 0.034, 1.08, 2.14, 0.068)
      box(g, 0x746657, side * 1.65, y + 1.04, -depth + 0.081, 0.92, 2.08, 0.04)
    }
  }
}

// Set the slabs a few millimetres apart in height at junctions. Small
// seams follow the path direction and stop short of the corners.
function path(root, joints, points, width, level) {
  for (let i = 1; i < points.length; i++) {
    const [x, z] = points[i - 1],
      [u, v] = points[i]
    const length = Math.hypot(u - x, v - z)
    const g = face(root, (u + x) / 2, (v + z) / 2, Math.atan2(z - v, u - x))
    const y = level + 0.002 * i
    box(g, 0xece1cf, 0, y - 0.034, 0, length + (i === 1 ? 0 : 0.76), 0.068, width)
    const n = Math.round(length / 1.85)
    const cuts = face(joints, g.position.x, g.position.z, g.rotation.y)
    for (let j = 1; j < n; j++) {
      box(cuts, 0xad9f8b, (j / n - 0.5) * length, y + 0.001, 0, 0.022, 0.003, width)
    }
  }
}

function approaches(g, detail) {
  // The shared T ends on the west side of the stalls. Return around
  // their southern end and meet the path from the marked access aisle.
  const entry = (points, width, level) =>
    path(
      g,
      detail,
      points.map(([x, z]) => local(x, z)),
      width,
      level,
    )
  entry(
    [
      [1629.5, 436.5],
      [1629.65, 443.8],
    ],
    1.4,
    0.038,
  )
  entry(
    [
      [1630.3, 443.1],
      [1637, 443.1],
    ],
    1.4,
    0.041,
  )
  entry(
    [
      [1636.3, 443.75],
      [1636.25, 449.25],
    ],
    1.4,
    0.044,
  )
  entry([[1636.63, 448.29], [1633, 450.3], point(26.5, 11.8), point(23, 13.6)], 2.15, 0.047)
  path(
    g,
    detail,
    [
      [24.1, 13.6],
      [18.2, 13.6],
      [14.2, 17.4],
      [10.3, 17.4],
    ],
    2,
    0.04,
  )
  path(
    g,
    detail,
    [
      [20, 13.6],
      [20, 21],
      [17.6, 24.2],
      [17.6, 25.65],
    ],
    1.95,
    0.05,
  )
  path(
    g,
    detail,
    [
      [26, 12],
      [31.2, 12],
      [31.2, 13.6],
    ],
    2.1,
    0.043,
  )
  path(
    g,
    detail,
    [
      [18.15, 10.5],
      [18.15, 13.8],
    ],
    2.04,
    0.05,
  )
  block(g, [25.3, 6.6, 27.2, 12.35], 0.021, 0.077, 0xece1cf)
  for (const { x, z, angle } of porches) {
    const landing = face(g, x, z, angle)
    block(landing, [-2.65, -1.4, 2.65, 4.7], 0.029, 0.068, concrete)
    const joints = face(detail, x, z, angle)
    for (const d of [0, 1.58, 3.4]) box(joints, 0xb4a999, 0, 0.065, d, 5.3, 0.003, 0.021)
  }
}

function court(plant) {
  // The two light trunks on the basketball side stand clear of the
  // court strip. Keep the large shade tree between the four flights.
  for (const [kind, x, z, h] of [
    [0, 1629.6, 476.6, 5.7],
    [0, 1630.3, 476.5, 5.35],
    [1, 1615.2, 479, 7.15],
    [1, 1636.4, 468.8, 6.1],
    [1, 1644.1, 469.4, 6.55],
    [1, 1605.7, 439.9, 8.4],
    [1, 1620.1, 460.1, 6.8],
    [1, 1625.5, 462.85, 4.2],
    [0, 1634.96, 446.6, 5],
  ])
    plant(kind, x, z, h)
  for (const [x, z] of [
    [1628.6, 445.8],
    [1628.6, 446.8],
    [1628.7, 447.8],
    [1633.98, 446.4],
    [1634.8, 447],
    [1635.1, 446.25],
    [1619.8, 460.5],
    [1620.45, 459.9],
    [1625.75, 463.55],
    [1617.15, 461.3],
    [1624, 453],
    [1624.46, 452.95],
    [1610, 467.7],
    [1637.5, 468.8],
  ]) {
    plant(2, x, z, 0.72)
  }
}

export function apartmentD(root, plant) {
  const g = group(root)
  const detail = group(g, 8, 0, 8)
  approaches(g, detail)
  elevations(g, detail)
  g.position.set(origin[0], 0, origin[1])
  g.rotation.y = yaw
  for (const bounds of wings) shell(g, bounds, roof)
  shell(g, lowWing, 3.1)
  for (const { x, z, angle } of porches) porch(face(g, x, z, angle))
  court(plant)
}

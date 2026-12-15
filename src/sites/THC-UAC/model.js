import { courtyard } from './court.js'
import { surfaces } from './surface.js'
import { elevations } from './elevations.js'
import { box, group } from '../../art.js'
import { face } from '../../core-art.js'
import { campusPoint, yaw, wings, lowWing, flights, depth, top, run, halfWidth, steps } from './plan.js'

const stucco = 0xead4a5,
  ivory = 0xf9f4db
const concrete = 0xd6ccb4,
  metal = 0x565950
const roof = 5.67

function shell(g, [x, z, u, v], height) {
  const a = (x + u) / 2,
    b = (z + v) / 2
  box(g, stucco, a, (height - 0.12) / 2, b, u - x, height - 0.12, v - z)
  box(g, 0xe8e6db, a, height - 0.06, b, u - x, 0.12, v - z)
}

function stair(parent, f) {
  const g = face(parent, f.x, f.z, (f.direction * Math.PI) / 2)
  const span = f.left + f.right,
    offset = (f.right - f.left) / 2
  box(g, concrete, offset, top - 0.105, -depth / 2, span, 0.21, depth)
  box(g, ivory, offset, roof - 0.14, -depth / 2, span, 0.28, depth)
  const pitch = Math.atan2(top, run)
  for (let i = 0; i < steps; i++) {
    const t = i / steps
    box(
      g,
      concrete,
      0,
      (1 - t) * top - 0.075,
      ((i + 0.5) * run) / steps,
      2 * halfWidth,
      0.15,
      run / steps + 0.012,
    )
  }
  for (const side of [-1, 1]) {
    const x = side * halfWidth
    const end = side < 0 ? -f.left : f.right
    for (const dy of [-0.12, 0.48, 0.98]) {
      const beam = dy < 0
      box(
        g,
        beam ? 0x93856e : metal,
        x,
        top / 2 + dy,
        run / 2,
        beam ? 0.09 : 0.052,
        beam ? 0.22 : 0.05,
        Math.hypot(run, top),
      ).rotation.x = pitch
      if (!beam) box(g, metal, (x + end) / 2, top + dy, 0, Math.abs(end - x), 0.052, 0.052)
    }
    for (let i = 0; i <= 4; i++) box(g, metal, x, top * (1 - i / 4) + 0.44, (i * run) / 4, 0.058, 1.13, 0.058)
    for (let i = 1; i <= 2; i++) box(g, metal, x + ((end - x) * i) / 2, top + 0.48, 0, 0.058, 1, 0.058)
  }
}

export function apartmentC(root, plant) {
  const [x, z] = campusPoint(0, 0)
  const g = group(root, x, 0, z)
  g.rotation.y = yaw
  for (const wing of wings) shell(g, wing, roof)
  shell(g, lowWing, 2.95)
  for (const f of flights) stair(g, f)
  const sheet = surfaces(g)
  elevations(g, sheet)
  courtyard(g, sheet, plant)
  sheet.install()
}

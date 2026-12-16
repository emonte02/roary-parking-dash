import { northGarden } from '../../gate-grounds.js'
import { frame, panels, portal, span } from '../../gate-masonry.js'
import { finish } from '../../gate-finish.js'
import { northGate } from './plan.js'

const white = 0xffffff
// Fit the two curved returns independently to the county surface. Sample
// by distance along the wall to avoid narrowing the outermost openings.
function wing(sheet, side) {
  const { face, quad, flat, barriers, course } = sheet
  const west = side < 0
  const path = (t) => {
    // The west pier is further inboard. Carry the coping into its side.
    const theta = 0.17 + 0.59 * (west ? 1.023 * t - 0.023 : t)
    const d = 16 + 67 * (Math.sin(theta) - Math.sin(0.17))
    const u = d - 16
    return [941.6 + side * d, west ? 113.37 - u * (0.152 + 0.01076 * u) : 112.92 - u * (0.218 + 0.01006 * u)]
  }
  for (let i = 0; i < 15; i++) {
    const [x, z] = path(i / 15),
      [u, v] = path((i + 1) / 15)
    const w = Math.hypot(u - x, v - z)
    const yaw = Math.atan2((z - v) * side, (u - x) * side) + Math.PI
    const a = (x + u) / 2,
      b = (z + v) / 2
    const p = frame(a, b, yaw),
      r = w / 2 + 0.025,
      opening = r - 0.316
    barriers.push([a, b, w + 0.05, yaw, 0, 5.4, 1])
    // Back and coping, low raised ledge, and deep peach recess.
    face(p, 0xf5cd9a, -r, r, 0, 5.37, -0.44, undefined, true)
    flat(p, 0xffe4b6, -r, r, -0.5, 0.6, 5.4)
    face(p, 0xffdba5, -r, r, 5.23, 5.4, 0.6)
    flat(p, 0xc39360, -r, r, 0.51, 0.6, 5.23, undefined, true)
    face(p, 0xbd8b56, -r, r, 5.13, 5.23, 0.52)
    face(p, 0xe0bc8d, -r, r, 0, 0.48, 0.73)
    flat(p, 0xffebc8, -r, r, 0.1, 0.73, 0.48)
    face(p, white, -opening, opening, 0.47, 3.7, 0.12, finish.niche)
    for (const s of [-1, 1]) {
      const left = s === 1 ? opening : -r,
        right = s === 1 ? r : -opening
      face(p, white, left, right, 0.48, 1.31, 0.52, [11, 530, 36, 92])
      face(p, 0xffdaa4, left, right, 1.31, 5.14, 0.52)
      quad(
        0xe4b880,
        p(s * opening, 3.25, 0.52),
        p(s * opening, 0.48, 0.52),
        p(s * opening, 0.48, 0.12),
        p(s * opening, 3.25, 0.12),
        undefined,
        s > 0,
      )
    }
    for (let j = -2; j < 2; j++) {
      const l = (opening * j) / 2,
        h = l + opening / 2
      const y = 3.66 - 0.41 * (j / 2) ** 2,
        k = 3.66 - 0.41 * ((j + 1) / 2) ** 2
      quad(0xffdaa4, p(l, 5.14, 0.52), p(l, y, 0.52), p(h, k, 0.52), p(h, 5.14, 0.52))
      quad(0xdbac7a, p(l, y, 0.52), p(l, y, 0.12), p(h, k, 0.12), p(h, k, 0.52))
    }
  }
  const [x, z] = path(1.033),
    yaw = 0.76 * side
  portal(sheet, x, z, yaw, 1.39)
  course(frame(x, z, yaw), 0xf4c992, 1.37, 1.37, 5.34, 6.42)
  course(frame(x, z, yaw), 0xffdfaf, 1.44, 1.44, 6.42, 6.53, true)
}

export function mainEntrance(grounds, overhead, plant) {
  const { x, z, yaw, piers } = northGate
  const p = frame(x, z, yaw)
  const sheet = panels()
  for (const dx of piers) {
    const [u, , v] = p(dx, 0, 0)
    portal(sheet, u, v, yaw, 1.81)
  }
  wing(sheet, -1)
  wing(sheet, 1)
  northGarden(sheet, plant)
  sheet.install(grounds)
  const top = panels()
  span(top, northGate)
  top.install(overhead).castShadow = true
}

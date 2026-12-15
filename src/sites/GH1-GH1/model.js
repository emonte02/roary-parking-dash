import { elevations } from './elevations.js'
import { box, group } from '../../art.js'
import { bow, east, west, origin, piers, yaw, landing, southBay } from './plan.js'
import { surfaces } from './surfaces.js'
import { roof } from './roof.js'
import { approaches } from './walk.js'

const cream = 0xf1e4c9,
  ivory = 0xfff6dc,
  baseCoat = 0xd6bc99,
  clay = 0xbd7453
const shade = 0xa28a6d

function shell(g, base, detail) {
  box(g, cream, 2, 4.04, 0, east - west, 8.08, 18)
  box(g, cream, 0, 8.75, 0, 14.5, 1.42, 18)
  for (const side of [-1, 1]) {
    const [l, r] = side === 1 ? [west, east] : [-east, -west]
    const front = base.face(0, side * 9, side)
    front.panel(baseCoat, l, r, 0, landing, 0.012)
    for (const [a, b] of [
      [l, -7.25],
      [7.25, r],
      [-7.25, -3.2],
      [3.2, 7.25],
    ]) {
      const h = a === -7.25 || a === 3.2 ? 9.45 : 8.08
      detail.face(0, side * 9, side).panel(0xc4ae8b, a, b, h - 0.47, h - 0.37, 0.02)
      front.panel(ivory, a, b, h - 0.37, h - 0.11, 0.09)
      detail.face(0, side * 9, side).panel(shade, a, b, h - 0.11, h, 0.11)
      front.lip(shade, a, b, h - 0.37, 0.1, 0)
    }
    const end = base.face(side < 0 ? west : east, 0, 0, -side)
    end.panel(baseCoat, -9, 9, 0, landing, 0.018)
    end.panel(ivory, -9, 9, 7.72, 8.1, 0.08)
  }
}

function arcade(g, base, detail) {
  const { facet, top } = base
  // The glazed bow faces the service court. Its short ends close back
  // to the full-height wall. Three open arches support the matching north canopy.
  for (const side of [-1, 1]) {
    for (let i = 1; i < southBay.length; i++) {
      const [x, z] = southBay[i - 1],
        [u, v] = southBay[i]
      const a = (h, d = 0) => [side * x, h, side * (z + d)],
        b = (h, d = 0) => [side * u, h, side * (v + d)]
      const h = 4.57
      facet(cream, a(side > 0 ? 0 : 3.54), b(side > 0 ? 0 : 3.54), b(h), a(h))
      facet(ivory, a(h - 0.14, 0.045), b(h - 0.14, 0.045), b(h, 0.045), a(h, 0.045))
      top(0xc1aa91, a(h), b(h), [side * u, h, side * 8.96], [side * x, h, side * 8.96])
      if (side < 0)
        facet(0x937e65, b(3.55), a(3.55), [side * x, 3.55, side * 8.96], [side * u, 3.55, side * 8.96])
    }
    for (const sign of [-1, 1]) {
      const face = base.face(sign * 6.55, 0, 0, -sign)
      const a = -sign * side * 9,
        b = -sign * side * bow(6.55)
      face.panel(cream, Math.min(a, b), Math.max(a, b), side > 0 ? 0 : 3.18, 4.57)
    }
  }
  for (const u of piers) {
    const v = -bow(u)
    box(g, ivory, u, 1.78, v, 0.62, 3.55, 0.62)
    box(g, baseCoat, u, 0.38, v, 0.71, 0.76, 0.71)
    const cap = detail.face(u, v, -1)
    cap.panel(ivory, -0.38, 0.38, 2.99, 3.17, 0.381)
    cap.lip(shade, -0.38, 0.38, 2.99, 0.381, 0.29)
  }

  for (let i = 0; i < 3; i++) {
    const l = piers[i],
      r = piers[i + 1]
    // The camera samples box headers. Keep one behind each curved arch
    // so the high follow view pulls in before it looks through the fascia.
    const dz = bow(l) - bow(r)
    const header = box(
      g,
      shade,
      (l + r) / 2,
      3.8,
      -(bow(l) + bow(r)) / 2 + 0.44,
      Math.hypot(r - l, dz),
      1.2,
      0.43,
    )
    header.rotation.y = -Math.atan2(dz, r - l)
    function point(j, dy = 0, d = 0) {
      const t = j / 6,
        x = l + (r - l) * t
      return [-x, 3.11 + 1.42 * t * (1 - t) + dy, -bow(x) - d]
    }
    for (let j = 0; j < 6; j++) {
      const a = point(j),
        b = point(j + 1)
      facet(cream, a, b, [b[0], 3.57, b[2]], [a[0], 3.57, a[2]])
      detail.facet(shade, b, a, point(j, 0, -0.42), point(j + 1, 0, -0.42))
      detail.facet(
        ivory,
        point(j, 0, 0.04),
        point(j + 1, 0, 0.04),
        point(j + 1, 0.105, 0.04),
        point(j, 0.105, 0.04),
      )
    }
  }
}

function endPorches(g, base) {
  // White return on the west and a small tile hip facing the drop-off.
  box(g, ivory, west - 0.98, 3.12, 0, 2.16, 0.27, 15.7)
  const { top } = base
  for (const [x, side, d] of [
    [east, 1, 2.38],
    [west - 1.85, -1, 1.9],
  ]) {
    const a = [x, 3.14, -2.58],
      b = [x, 3.14, 2.32],
      u = x + side * d
    const p = [u, 3.14, -2.58],
      q = [u, 3.14, 2.32]
    const peak = [x, 4.18, -0.13]
    top(clay, a, p, peak)
    top(0xb86648, peak, p, q)
    top(clay, q, b, peak)
    box(g, ivory, (x + u) / 2, 3.04, -0.13, d, 0.2, 4.9)
  }
}

export function greekHouse(root, plant, rings, mainFaces) {
  const g = group(root, origin[0], 0, origin[1])
  g.rotation.y = yaw
  const base = surfaces(),
    detail = surfaces()
  shell(g, base, detail)
  arcade(g, base, detail)
  endPorches(g, base)
  roof(g, base, detail)
  elevations(base, detail)
  approaches(g, base, detail, plant)
  base.install(g)
  detail.install(g, 55)
}

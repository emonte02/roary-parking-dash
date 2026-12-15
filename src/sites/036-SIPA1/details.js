import { label } from '../../art.js'
import { face } from '../../core-art.js'
import { north, south, tip, west, sides } from './plan.js'
import { roof } from './elevations.js'

function roofPlant({ quad }) {
  // Leave a maintenance aisle around the equipment, splitting the
  // photovoltaic strips north and south of the two central wells.
  function strip(x, z, w, d) {
    for (let i = 0; i < d; i += 0.92) {
      const y = roof + 0.19,
        t = z + i
      quad(
        Math.round(i / 0.92) % 2 ? 0x435566 : 0x374755,
        [x, y, t],
        [x, roof + 0.045, t + 0.83],
        [x + w, roof + 0.045, t + 0.83],
        [x + w, y, t],
      )
    }
  }
  strip(924.65, 545.3, 5.6, 24)
  strip(924.65, 570.05, 5.6, 15)
  strip(931, 543.2, 5.6, 12.9)
  strip(931, 571.9, 5.6, 13)
  strip(937.3, 543.3, 3.55, 8)
  strip(937.3, 573.2, 3.55, 11.8)
  for (const [x, z, w, d] of [
    [931, 558, 2.7, 4.1],
    [935.7, 555.3, 4.9, 7.5],
    [934, 566, 4, 3.6],
  ]) {
    const y = roof + 0.52
    const a = [x, y, z],
      b = [x, y, z + d],
      c = [x + w, y, z + d],
      e = [x + w, y, z]
    quad(0xb2b3af, a, b, c, e)
    const rim = [a, b, c, e]
    for (let i = 0; i < 4; i++) {
      const p = rim[i],
        q = rim[(i + 1) % 4]
      quad(0x898d8b, [p[0], roof, p[2]], [q[0], roof, q[2]], q, p)
    }
  }
}

function service({ quad }) {
  // The lower west glazing wraps around both ends along an inclined
  // joint, with short exposed mullions continuing round the corner.
  for (const northEnd of [false, true]) {
    const point = (x, y, d) => [west + x, y, northEnd ? 540.4 + x * 0.0875 - d : 586.75 + d]
    const pane = (color, a, b, h, k, d) => {
      const p = [point(a, 0, d), point(b, 0, d), point(b, k, d), point(a, h, d)]
      quad(color, ...(northEnd ? p.reverse() : p))
    }
    for (let j = 0; j < 8; j++) {
      const h = 4.4 - j * 0.54,
        x = j * 1.56
      pane(northEnd ? 0x314c57 : 0x9ba1a5, x, x + 1.56, h, h - 0.54, 0.04)
      pane(0xc2c4bf, x, x + 0.064, h, h - 0.025, 0.066)
    }
    if (northEnd) {
      for (const y of [1.1, 2.3, 3.42]) {
        const w = (4.4 - y) * 2.86
        quad(
          0xbfc1bc,
          point(w, y, 0.08),
          point(0, y, 0.08),
          point(0, y + 0.065, 0.08),
          point(w, y + 0.065, 0.08),
        )
      }
    }
  }
  function southPanel(tint, x, y, w, h, d) {
    const z = 586.75 + d
    quad(tint, [x, y, z], [x + w, y, z], [x + w, y + h, z], [x, y + h, z])
  }
  southPanel(0x776e64, 936.25, 0, 4.65, 2.76, 0.074)
  for (const x of [936.35, 937.45]) {
    southPanel(0xbeb7a9, x, 0.06, 1.07, 2.56, 0.09)
    southPanel(0x423f3b, x + 0.22, 0.96, 0.55, 0.074, 0.11)
  }
  for (let i = 0; i < 21; i++) southPanel(0xbab5a8, 938.73, 0.11 + i * 0.124, 2.04, 0.073, 0.11)
}

// Recessed square lights decrease in size as they run away from the
// doorway along the sides of the lecture hall.
function fan({ quad }, [a, b], count, y, start, end, offset = 0) {
  const [x, z] = a,
    dx = b[0] - x,
    dz = b[1] - z,
    len = Math.hypot(dx, dz)
  const pt = (u, h, d) => [x + (dx * u - dz * d) / len, h, z + (dz * u + dx * d) / len]
  function tile(u, r, d) {
    return [pt(u - r, y - r, d), pt(u + r, y - r, d), pt(u + r, y + r, d), pt(u - r, y + r, d)]
  }
  for (let i = 0; i < count; i++) {
    const u = len / 2 + offset + 1.54 * (i - (count - 1) / 2),
      r = start + ((end - start) * i) / (count - 1)
    const lip = tile(u, r, 0.072),
      glass = tile(u, r - 0.045, 0.01)
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4
      quad(k === 0 ? 0xcfcbc3 : 0x988f87, lip[k], lip[j], glass[j], glass[k])
    }
    quad(0x243e4c, ...glass)
  }
}

export function details(root, skin) {
  roofPlant(skin)
  service(skin)
  for (const entry of [north, south]) {
    const isNorth = entry === north
    fan(skin, entry, 7, 5.06, isNorth ? 0.28 : 0.5, isNorth ? 0.5 : 0.28)
    fan(skin, entry, 4, 6.95, 0.34, 0.34, isNorth ? 2.04 : -2.04)
    const side = isNorth ? [[961.1, sides(961.1)[0]], north[0]] : [south[1], [961.1, sides(961.1)[1]]]
    for (const y of [1.24, 3.12, 5.06]) fan(skin, side, 5, y, isNorth ? 0.14 : 0.41, isNorth ? 0.41 : 0.14)
  }
  const wall = face(root, ...south[1], -Math.atan2(sides(tip)[1] - south[1][1], tip - south[1][0]))
  label(wall, 'STEVEN J. GREEN', 10.4, 8.34, 0.084, 6.7, 0.71, 0, null, '#524c47', 'Georgia')
  label(
    wall,
    'School of International and Public Affairs',
    16.81,
    7.52,
    0.084,
    19.9,
    0.98,
    0,
    null,
    '#494541',
    'Georgia',
  )
  label(wall, 'Ruth K. and Shepard Broad Auditorium', 13.82, 3.42, 0.084, 9.35, 0.5, 0, null, '#343231')
}

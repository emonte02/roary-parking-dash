import { east, gate, west } from './plan.js'
import { distance, frame, mix, screen, stucco } from './panels.js'

const shell = 0xf2dfc6,
  trim = 0xe4d6be,
  steel = 0x24394f,
  glass = 0x34505d
const roof = [...west.slice(1, 9), west[11], ...east.slice(1)]

function arc(u) {
  return gate(u, 16.5 - Math.sqrt(16.5 ** 2 - u ** 2))
}

// The dark arc is an open frame, with a cross in each of the seven lights.
// Its two central posts flank the threshold and the rest frame the beds.
function arcade(s, d, plant) {
  for (let i = 0; i <= 7; i++) {
    const u = (i - 3.5) * 2.32
    const p = arc(u),
      q = arc(u + 0.31)
    const f = frame(p, q)
    s.block(steel, f(-0.17), f(0.17), 0.46, 0, 5.79)
    s.barrier(f(-0.15), f(0.15), 0, 5.79)
    // Radial beams leave the beds open to the sky on both sides of the
    // check-in bay. Only the central passage has a continuous light soffit.
    const anchor = gate(u * 1.1, 16.5 - Math.sqrt(18.3 ** 2 - (u * 1.1) ** 2))
    s.block(steel, p, anchor, 0.24, 3.06, 3.56, true)
    if (i === 0 || i === 7) {
      const post = gate(u, -0.4)
      s.block(shell, post, gate(u, 1.97), 0.46, 0, 3.33)
      s.barrier(post, gate(u, 1.97), 0, 3.33)
    }
    if (!i) continue
    const prev = arc(u - 2.32)
    const hood = [prev, p, gate(u, -1.7), gate(u - 2.32, -1.7)]
    if (i === 4) {
      s.flat(0xbcb19d, hood, 2.49)
      s.flat(0x767777, hood, 3.35)
      s.block(trim, prev, p, 0.45, 2.49, 3.31, true)
    } else {
      // Low dark green planting strip under each open bay.
      const bed = [prev, p, gate(u, -0.5), gate(u - 2.32, -0.5)]
      s.flat(0x565f33, bed, 0.12)
      d.wall(0xa79a87, prev, p, 0.02, 0.16)
      for (const t of [0.19, 0.51, 0.82]) {
        const [x, z] = mix(prev, p, t)
        plant(2, x - 0.27, z - 0.27, 0.76 + 0.16 * Math.sin(i + t), 0.11)
      }
      s.barrier(prev, p, 0, 0.5)
    }
    s.block(steel, prev, p, 0.49, 5.31, 5.79, true)
    s.block(steel, prev, p, 0.52, 3.31, 3.62, true)
    const cross = frame(prev, p),
      l = distance(prev, p)
    d.wall(0xbfbdac, cross(0), cross(l), 4.42, 4.47)
    d.wall(0xbfbdac, cross(l / 2 - 0.027), cross(l / 2 + 0.027), 3.62, 5.31)
    s.barrier(prev, p, i === 4 ? 2.49 : 3.31, 3.62)
  }
  // Gates are folded against the passage walls during public hours.
  for (const side of [-1, 1]) {
    const a = gate(side * 1.04, -0.05),
      b = gate(side * 1.04, -1.24)
    s.wall(0x364454, a, b, 0.08, 2.24, screen)
    s.barrier(a, b, 0.08, 2.24)
    d.wall(0xe6dcbf, gate(side * 1.02, -0.34), gate(side * 1.02, -0.85), 1.16, 1.62)
  }
}

// The northwest wall faces the water. Refer every opening to its own
// angled panel, so the reveals turn with the short returns of the pavilion.
function fittings(d) {
  function entry(a, b, mid, w, window = false) {
    const f = frame(a, b),
      l = mid - w / 2,
      r = mid + w / 2,
      low = window ? 0.94 : 0.07
    d.block(0x887c70, f(l, -0.05), f(r, -0.05), 0.13, low, 2.23)
    d.wall(0x142734, f(l + 0.055, -0.123), f(r - 0.055, -0.123), low + 0.04, 2.17)
    d.wall(window ? glass : 0x263544, f(l + 0.12, -0.13), f(r - 0.12, -0.13), low + 0.09, 2.11)
    if (window) {
      d.block(trim, f(l, -0.11), f(r, -0.11), 0.23, low - 0.075, low)
      d.wall(0x9bacb0, f(l, -0.145), f(r, -0.145), 1.67, 1.71)
    } else {
      d.wall(0xb2b3ad, f(r - 0.19, -0.15), f(r - 0.11, -0.15), 0.94, 1.1)
      if (w > 1.5) d.wall(0x111d28, f(mid - 0.018, -0.15), f(mid + 0.018, -0.15), low, 2.16)
    }
  }
  entry(west[6], west[7], 2.5, 1.83)
  entry(west[9], west[10], 1.05, 1.05)
  entry(east[0], east[1], 0.99, 1.22, true)
  entry(east[1], east[2], 0.87, 1.12)
  entry(east[3], east[4], 1.19, 0.99)
  // Dark slatted return across the service recess and a low sill
  // under the recessed check-in light.
  const slats = frame(east[3], east[4])
  for (let j = 0; j < 7; j++)
    d.wall(0x3b3835, slats(0.13, -0.07), slats(0.13, -2.48), 0.13 + j * 0.14, 0.17 + j * 0.14)
  d.barrier(slats(0.13, -0.07), slats(0.13, -2.48), 0, 1.01)
  for (const z of [-0.08, -1.23, -2.45]) d.wall(0x363738, slats(0.105, z), slats(0.105, z + 0.04), 0.07, 1.01)
  d.wall(0x323c43, gate(-1.13, -4.56), gate(-1.13, -2.07), 0.08, 1.18)
  d.block(0x9e9182, gate(-1.09, -4.56), gate(-1.09, -2.06), 0.18, 1.16, 1.22)
  for (const z of [-3.7, -3.15, -2.6]) {
    d.wall(0xe9e6d7, gate(-1.1, z), gate(-1.1, z + 0.32), 1.45, 1.76)
    d.wall(0x345586, gate(-1.09, z), gate(-1.09, z + 0.32), 1.66, 1.76)
  }
  d.wall(0xe5dac3, gate(-1.11, -4.37), gate(-1.11, -3.88), 1.3, 1.72)
  d.wall(0x42505b, gate(-1.11, -3.83), gate(-1.11, -2.41), 1.3, 1.85)
  // Rescue board and wall lights beside the guard stand.
  const f = frame(east[2], east[3])
  d.block(0xf16a3c, f(0.64, -0.13), f(1.12, -0.13), 0.18, 0.09, 1.99)
  d.wall(0x442c2c, f(0.73, -0.23), f(1.03, -0.23), 1.51, 1.73)
  for (const [a, b] of [
    [east[2], east[3]],
    [west[5], west[6]],
    [east[4], east[5]],
  ]) {
    const edge = frame(a, b)
    d.block(0xaaa295, edge(1.57, -0.14), edge(1.96, -0.14), 0.3, 2.02, 2.24, true)
    d.wall(0xf9f1cc, edge(1.57, -0.3), edge(1.96, -0.3), 2.03, 2.13)
  }
  const showers = frame(east[4], east[5])
  for (const x of [1.1, 2.2]) {
    d.wall(0x848a85, showers(x - 0.023, -0.05), showers(x + 0.023, -0.05), 0.83, 1.98)
    d.block(0xb9beba, showers(x - 0.07, -0.14), showers(x + 0.07, -0.14), 0.28, 1.91, 1.98)
  }
}

export function pavilion(s, d, plant) {
  for (const wing of [west, east]) {
    for (let i = 0; i < wing.length; i++) {
      const a = wing[i],
        b = wing[(i + 1) % wing.length]
      const shade = wing === west ? [0, 8, 9, 10].includes(i) : i === 9
      s.wall(shade ? 0xc9b9a5 : shell, a, b, 0.01, 3.39, stucco)
    }
  }
  s.wall(shell, west[0], east[0], 2.48, 3.39, stucco)
  s.wall(shell, west[8], west[11], 2.48, 3.39, stucco)
  s.wall(trim, east.at(-1), west[1], 2.48, 3.39)
  s.flat(0xbfb6a6, roof, 2.48)
  s.flat(0x787675, roof, 3.39)
  for (let i = 0; i < roof.length; i++) {
    const a = roof[i],
      b = roof[(i + 1) % roof.length]
    s.block(trim, mix(a, b, -0.012), mix(a, b, 1.012), 0.17, 3.37, 3.59)
  }
  // Allow headroom above the camera's chest-height sightline too. Both
  // guard planes stay above the 2.1 m pedestrian collision envelope.
  for (const v of [-4.97, 0.4]) s.barrier(gate(-1.15, v), gate(1.45, v), 2.12, 3.39)
  s.barrier(west[8], west[11], 2.48, 3.39)
  // The walking camera rises to 5.6 m in elevated mode. Index the
  // ceiling through the depth of the tunnel as well as the two lintels.
  for (let v = -4.3; v < 0; v += 0.45) s.barrier(gate(-1.13, v), gate(1.44, v), 2.48, 3.39)
  arcade(s, d, plant)
  fittings(d)
}

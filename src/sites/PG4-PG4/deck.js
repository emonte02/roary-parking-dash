import { fiuShapes } from '../../fiu.js'
import { box, group, mesh } from '../../art.js'
import { joints, ramps, top } from './plan.js'

function letters(root, z) {
  const mark = group(root, 0, top, z)
  if (z < 0) mark.rotation.y = Math.PI
  for (const [layer, { geometry, color }] of fiuShapes(5.65, false).entries())
    mesh(mark, geometry, color, 0, 0.016 + layer * 0.015, 0).rotation.x = -Math.PI / 2
}

export function deck(root, g) {
  const concrete = 0xbebbb2,
    edge = 0xded9c9
  const [n, s] = ramps
  // Split the slab at the high and low ends rather than covering the
  // sunken floors with a horizontal cap. Coordinates here are world metres.
  const p = group(root, -g.cx, top, -g.cz)
  const slab = (w, e, a, b, level = 0, slope = 0) => {
    const pitch = Math.atan(slope)
    const length = (e - w) / Math.cos(pitch)
    // Offset along the slab normal so its *top* reaches both landings.
    box(
      p,
      concrete,
      (w + e) / 2 + 0.18 * Math.sin(pitch),
      level - 0.18 * Math.cos(pitch),
      (a + b) / 2,
      length,
      0.36,
      b - a,
    ).rotation.z = pitch
  }
  slab(g.left, g.right, g.top, joints.north)
  slab(g.left, g.right, joints.south, g.bottom)
  slab(g.left, n.west, joints.north, joints.middle)
  slab(n.east, g.right, joints.north, joints.east)
  slab(g.left, s.west, joints.middle, joints.south)
  slab(s.east, g.right, joints.east, joints.south)
  for (const { west, east, north, south, slope } of ramps) {
    slab(west, east, north, south, (-Math.abs(slope) * (east - west)) / 2, slope)
  }
  // The last short row turns north at the east landing.
  slab(n.east, s.east, 143.8, s.north, ((n.east - s.east) * s.slope) / 2, s.slope)
  for (const [z, w] of [
    [127.26, 0.42],
    [joints.middle, 0.86],
    [162.94, 0.58],
  ]) {
    box(p, 0x999787, g.cx, -1.28, z, 74, 4.36, w)
    box(p, edge, g.cx, 0.96, z, 74.18, 0.15, w + 0.12)
    for (let i = -5; i <= 5; i++) box(p, edge, g.cx + 7.3 * i, 0.58, z, 0.44, 1.24, w + 0.24)
  }
  for (const [x, z] of [
    [n.east, 136.3],
    [s.west, 154.13],
  ]) {
    box(p, 0x9d9d95, x, -1.3, z, 0.48, 4.35, 17.95)
    box(p, edge, x, 0.93, z, 0.58, 0.17, 18.06)
  }
  for (const sign of [-1, 1]) {
    letters(root, sign < 0 ? -29.55 : 34.6)
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 14.6,
        z = sign < 0 ? 127.26 : 162.94
      box(p, 0x4e5358, g.cx + x, 4.63, z, 0.145, 7.97, 0.145)
      box(p, 0x39434b, g.cx + x, 8.68, z, 0.43, 0.28, 1.19)
      box(p, 0xe1ded3, g.cx + x, 8.51, z, 0.38, 0.07, 1.13)
    }
  }
}

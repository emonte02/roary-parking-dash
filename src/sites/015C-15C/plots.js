import { box, cyl } from '../../art.js'
import { crowns, pots, shoots, soil } from './fabric.js'

// Repeated beds share the same end grain and planting. Keep the long axis
// of the six flanking beds transverse to the rows behind them.
function bed(root, skin, x, z, length, across, index) {
  const w = across ? length : 1.46,
    d = across ? 1.46 : length
  const l = x - w / 2,
    r = x + w / 2,
    n = z - d / 2,
    s = z + d / 2
  const colors = [0xd8d4a1, 0xf7ebc8, 0x99c586, 0xe9e0b8, 0xc8dcaa]
  const tint = colors[index % colors.length]
  if (root) box(root, 0x897458, x, 0.115, z, w, 0.33, d)
  const corners = [
    [l, 0.29, n],
    [l, 0.29, s],
    [r, 0.29, s],
    [r, 0.29, n],
  ]
  if (!across) corners.push(corners.shift())
  skin.quad(...corners, tint, soil)
  if (!root) return
  const h = 0.37 + 0.045 * (index % 6)
  for (const offset of [-0.33, 0.33]) {
    if (across) skin.strip(l + 0.12, z + offset, r - 0.12, z + offset, 0.27, h, tint, shoots)
    else skin.strip(x + offset, n + 0.12, x + offset, s - 0.12, 0.27, h, tint, shoots)
  }
}

// The small spiral is centered in the opening between the two banks.
// Give the winding rim actual relief so it reads from the low trail.
function spiral(skin) {
  let last
  for (let i = 0; i <= 28; i++) {
    const a = i * 0.49,
      r = 0.12 + 0.038 * i,
      h = 0.57 - i * 0.011
    const point = (radius) => [560.12 + radius * Math.cos(a), h, 843.04 + radius * Math.sin(a)]
    const outer = point(r),
      inner = point(Math.max(0, r - 0.12))
    if (last) {
      const [x, , z] = last.outer
      skin.quad(last.outer, [x, 0, z], [outer[0], 0, outer[2]], outer, i % 3 ? 0x916548 : 0x75513d)
      skin.quad(last.outer, last.inner, inner, outer, 0xc89767)
    }
    last = { outer, inner }
  }
}

function propagation(root, skin) {
  if (!root) {
    for (const z of [797.6, 802])
      skin.quad(
        [561.07, 0.85, z - 2.2],
        [561.07, 0.85, z + 2.2],
        [565.28, 0.85, z + 2.2],
        [565.28, 0.85, z - 2.2],
        0xebe9dc,
        crowns,
      )
    return
  }
  // Two intersecting sets of strips place four pots across and eight
  // down. Their caps still show in the overhead and distant road views.
  for (let col = 0; col < 4; col++) {
    const x = 561.6 + col * 1.05
    for (const start of [795.4, 799.8]) {
      skin.strip(x, start, x, start + 4.4, -0.04, 1.14 + 0.18 * Math.sin(col + start), 0xffffff, pots, true)
    }
  }
  for (let row = 0; row < 8; row++) {
    const z = 795.95 + row * 1.1
    skin.strip(561.075, z, 565.275, z, -0.04, 1.14 + 0.18 * Math.cos(row), 0xe9efda, pots, true)
    skin.quad(
      [561.075, 0.34, z - 0.45],
      [561.075, 0.34, z + 0.45],
      [565.275, 0.34, z + 0.45],
      [565.275, 0.34, z - 0.45],
      0xebe9dc,
      crowns,
    )
  }
  skin.quad([561, 0, 795.4], [561, 0, 804.2], [565.35, 0, 804.2], [565.35, 0, 795.4], 0x495536)
  // Sparse trailing rows beside the denser propagation pots.
  for (const x of [554.85, 557.1, 559.2]) {
    skin.strip(x, 797, x, 804, 0, 0.59, 0xdfd9b0, shoots, true)
  }
  box(root, 0x746e5f, 565.95, 0.48, 806.35, 3.15, 1.04, 1.46)
  box(root, 0xcecec0, 565.95, 1.035, 806.35, 3.28, 0.09, 1.54)
}

export function plots(root, skin, plant) {
  propagation(root, skin)
  let i = 0
  for (const x of [554.35, 556.7, 558.63, 561.55, 563.5, 565.5]) {
    bed(root, skin, x, 838.47, 3.51, false, i++)
    for (const z of [848.95, 854.3]) bed(root, skin, x, z, 4.94, false, i++)
  }
  for (const x of [555.69, 564.6])
    for (const z of [841.32, 843.29, 845.24]) bed(root, skin, x, z, 3.61, true, i++)
  if (!root) return
  spiral(skin)
  cyl(root, 0x574530, 560.12, 0.065, 843.04, 1.01, 0.21)
  for (const [x, z, h] of [
    [567.37, 794.03, 2.1],
    [568.42, 802.3, 2.9],
    [568.96, 809, 3.25],
    [568.52, 815.3, 4.75],
    [568.54, 824.3, 3.8],
    [568.36, 829.15, 2.6],
    [568.15, 837.75, 4.7],
    [568.6, 843.6, 5.3],
    [568.6, 854.8, 4.5],
  ])
    plant(1, x, z, h)
}

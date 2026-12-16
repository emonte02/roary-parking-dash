import { fiuShapes } from '../../fiu.js'
import { box, labelPanel, mesh } from '../../art.js'

const steel = 0xb9c1bd
function strip(g, c, x, y, z, w, h, angle = 0) {
  mesh(g, labelPanel, c, x, y, z, w, h).rotation.z = angle
}

export function screen(g, i) {
  const w = g.span - 0.38
  box(g, steel, 0, 13.05, 0.34, w, 0.15, 0.56)
  box(g, steel, 0, 4.66, 0.34, w, 0.2, 0.61)
  box(g, 0xe9e6da, -g.span / 2, 8.85, 0.19, 0.34, 9.02, 0.5)
  for (const x of [-w / 2, w / 2]) strip(g, steel, x, 8.82, 0.59, 0.12, 8.54)
  for (let j = 1; j < 12; j++) {
    strip(
      g,
      j % 3 === 0 ? 0xd2d6d0 : 0x9aa8ac,
      w * (j / 12 - 0.5),
      8.85,
      0.52,
      j % 3 === 0 ? 0.105 : 0.054,
      8.25,
    )
  }
  for (const y of [5.05, 8.82, 12.63]) strip(g, steel, 0, y, 0.56, w, 0.074)
  if (i >= 3)
    for (const [layer, { geometry, color }] of fiuShapes(4.65, true, i - 3).entries())
      mesh(g, geometry, color, 0, 8.8, 0.67 + layer * 0.03)
}

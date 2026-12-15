import { box } from '../../art.js'

// 2015 county surfaces distinguish a low east equipment well, a higher
// west membrane and the narrow raised cap behind the two gables.
const tile = 0xb87656,
  ridge = 0xce8864,
  soffit = 0xe8dcc4,
  flashing = 0x897567
const eave = 8.32,
  hip = 10.36,
  high = 9.69,
  peak = 11.13
const edge = 9.9,
  inner = 4.72,
  gable = 3.2

export function roof(g, base, detail) {
  const { top, facet, slab } = base
  for (const side of [-1, 1]) {
    const outside = side < 0 ? -15.58 : 19.55
    const well = side < 0 ? -10.42 : 14.45
    const step = side * 7.25
    const end = base.face(outside, 0, 0, -side)
    end.panel(soffit, -edge, edge, eave - 0.22, eave)
    end.lip(soffit, -edge, edge, eave - 0.22, 0, -0.95)
    top(tile, [outside, eave, -edge], [outside, eave, edge], [well, hip, inner], [well, hip, -inner])
    for (const sign of [-1, 1]) {
      const v = sign * edge,
        w = sign * inner
      top(tile, [outside, eave, v], [step, eave, v], [step, hip, w], [well, hip, w])
      const wall = base.face(0, v, sign)
      const [l, r] = [sign * outside, sign * step].sort((a, b) => a - b)
      wall.panel(soffit, l, r, eave - 0.22, eave)
      wall.lip(soffit, l, r, eave - 0.22, 0, -0.96)
      wall.panel(flashing, l, r, eave - 0.045, eave + 0.035, 0.01)
      // Above the side wings both front and rear planes rise to a
      // cross gable. A short hip on each side dies into the centre cap.
      // Cut the cross-gable out of this slope. A continuous eave would
      // otherwise leave a line of floating tiles across the pediment.
      const valley = v + ((w - v) * (peak - high)) / (11.64 - high)
      top(
        0xb56442,
        [step, high, v],
        [side * gable, high, v],
        [0, peak, valley],
        [0, 11.64, w],
        [side * 2.62, 11.64, w],
      )
      // The side eave meets the face of the raised central volume.
      const cheek = base.face(step, 0, 0, -side)
      const cut = -side * sign
      const start = cut * inner,
        stop = cut * edge
      const points = [
        cheek.at(start, eave - 0.22),
        cheek.at(stop, eave - 0.22),
        cheek.at(stop, high),
        cheek.at(start, high),
      ]
      facet(soffit, ...(cut > 0 ? points : points.reverse()))
      top(tile, [step, high, v], [side * 2.62, 11.64, w], [side * 2.62, 11.64, 0], [step, high, 0])
      top(0xc27a54, [0, peak, v], [side * gable, high, v], [0, peak, valley])
      const { at } = wall
      const dx = side * sign * gable
      const pediment = [
        at(0, high - 0.27, -0.88),
        at(dx, high - 0.27, -0.88),
        at(dx, high - 0.15, -0.88),
        at(0, peak - 0.13, -0.88),
      ]
      facet(0xf1e4c9, ...(dx > 0 ? pediment : pediment.reverse()))
      const rake = [
        at(0, peak - 0.19),
        at(dx, high - 0.19),
        at(dx, high - 0.19, -0.94),
        at(0, peak - 0.19, -0.94),
      ]
      facet(soffit, ...(dx > 0 ? rake.reverse() : rake))
      const [a, b] = [dx, sign * step].sort((a, b) => a - b)
      wall.panel(soffit, a, b, high - 0.24, high)
      wall.lip(soffit, a, b, high - 0.24, 0, -1)
      // White sloping rake and rolled clay edge.
      for (const [lower, upper, color] of [
        [-0.19, 0, soffit],
        [0, 0.066, ridge],
      ]) {
        const trim = [
          at(0, peak + lower, 0.02),
          at(dx, high + lower, 0.02),
          at(dx, high + upper, 0.02),
          at(0, peak + upper, 0.02),
        ]
        facet(color, ...(dx > 0 ? trim : trim.reverse()))
      }
      // Subtle joints in the tile courses and eave roll.
      detail.facet(
        0xc28361,
        at(l, eave, 0.028),
        at(r, eave, 0.028),
        at(r, eave + 0.08, 0.028),
        at(l, eave + 0.08, 0.028),
      )
      for (let i = 1; i < 5; i++) {
        const t = i / 5,
          x = outside + (well - outside) * t,
          y = eave + (hip - eave) * t + 0.012
        const z = v + (w - v) * t
        detail.top(
          0x975237,
          [x, y, z],
          [step, y, z],
          [step, y + 0.016, z - sign * 0.04],
          [x, y + 0.016, z - sign * 0.04],
        )
      }
    }
  }
  slab(0xe7e2d6, hip, -10.42, -inner, -2.6, inner)
  slab(0xafa89e, 8.23, 5.95, -inner, 14.45, inner)
  // The light well is fully enclosed, with no sightline through the model.
  for (const v of [-inner, inner])
    base.face(0, v, -Math.sign(v)).panel(soffit, ...(v < 0 ? [5.95, 14.45] : [-14.45, -5.95]), 8.23, hip)
  base.face(14.45, 0, 0, 1).panel(soffit, -inner, inner, 8.23, hip)
  base.face(5.95, 0, 0, -1).panel(soffit, -inner, inner, 8.23, 10.43)
  slab(0x938e80, 11.64, -2.62, -inner, 2.62, inner)
  for (const v of [-3.2, -1.6, 0, 1.6, 3.2]) detail.slab(0x756f65, 11.648, -2.62, v, 2.62, v + 0.055)
  for (const [u, v, w, d] of [
    [7.55, -3.8, 2.9, 0.75],
    [7.32, -0.35, 1.8, 2.3],
    [12.2, 1.4, 1.2, 1.6],
    [8.9, 3.6, 3.6, 0.8],
  ]) {
    box(g, 0xcac5b7, u, 8.69, v, w, 0.92, d)
    for (let i = 0; i < Math.floor(w / 0.86); i++)
      detail.slab(0x655d54, 9.16, u - w / 2 + 0.16 + 0.86 * i, v - 0.27, u - w / 2 + 0.7 + 0.86 * i, v + 0.27)
  }
}

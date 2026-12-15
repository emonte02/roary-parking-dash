import { inside, lake, mix, cove, coveTop } from './plan.js'
import { at, repeatMap, chalk, limestone, shadow, surfaces, shift, glass, bronze } from './faces.js'

// Small repeating faceted cast panels. Two interlocking ranks per tile,
// with an undercut and light and dark bevels baked into the repeat.
function scales() {
  const size = 128,
    data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const v = (y / size) * 2,
        u = x / size
      let shade = 199
      for (let j = -1; j <= 2; j++) {
        const h = v - j,
          w = Math.abs(((u + 1.5 + j * 0.5) % 1) - 0.5) * 2
        const r = Math.max(w, (Math.abs(h) + w * 0.31) / 0.65)
        if (r >= 1) continue
        shade = 243
        if (r > 0.98) shade = 209
        else if (r > 0.74) {
          if (h > 0.26) shade = 255
          else if (h < -0.26) shade = 196
          else if ((u + j * 0.5 + 1) % 1 < 0.5) shade = 221
        }
        break
      }
      data.set([shade, shade, shade, 255], (y * size + x) * 4)
    }
  return repeatMap(data, size, size)
}

export function sanctuary(root, f) {
  const shell = surfaces(root, scales())
  const n = lake.length - 1
  // The two blades splay at grade, lean together above the terrace and
  // carry on past the standing-seam roof at the high eastern end.
  const height = (i) => 11.2 + (6.7 * i) / n
  function side(i, south, y, back = 0) {
    const row = south ? inside : lake
    const across = south ? lake : inside
    const a = row[i],
      b = across[i]
    const p = mix(a, b, (y * 0.082 + back) / Math.hypot(a[0] - b[0], a[1] - b[1]))
    return [...at(p, y), i * 2.44, y / 2.4]
  }
  for (const south of [false, true]) {
    for (let i = 0; i < n; i++) {
      const a = height(i),
        b = height(i + 1)
      const lo = south ? 6.4 : 0
      const panel = (bottom, left, right) =>
        shell.quad(
          side(i, south, bottom),
          side(i + 1, south, bottom),
          side(i + 1, south, right),
          side(i, south, left),
          chalk,
        )
      if (!south && (i < 3 || (i >= 4 && i < 7))) {
        const [l, r] = [lake[i + 1], lake[i]]
        glass(f, l, r, 0, 5.82, 2, i === 5 ? [0, 1] : [], 0)
        panel(5.82, a, b)
        f.wall(l, r, 5.75, 5.96, shadow, 0.05)
        f.quad(at(l, 5.82), at(r, 5.82), side(i, south, 5.82), side(i + 1, south, 5.82), shadow)
      } else panel(lo, a, b)
      f.quad(
        side(i, south, a),
        side(i + 1, south, b),
        side(i + 1, south, b, 0.58),
        side(i, south, a, 0.58),
        limestone,
      )
      f.quad(
        side(i, south, a, 0.58),
        side(i + 1, south, b, 0.58),
        side(i + 1, south, b - 4, 0.58),
        side(i, south, a - 4, 0.58),
        0xcac5bd,
      )
    }
    for (const i of [0, n])
      f.quad(
        side(i, south, 0),
        side(i, south, height(i)),
        side(i, south, height(i), 0.58),
        side(i, south, 0, 0.58),
        limestone,
      )
  }
  shell.finish()
  const thick = 0.33
  for (const i of [0, 3, 4, 7]) {
    const a = lake[i],
      b = mix(a, lake[i === 0 || i === 4 ? i + 1 : i - 1], 0.11)
    const l = shift(a, [-0.03, -thick]),
      r = shift(b, [-0.03, -thick])
    f.wall(l, r, 0, 6.12, limestone)
    f.wall(a, l, 0, 6.12, shadow)
    f.wall(r, b, 0, 6.12, shadow)
  }
  // Bronze lattice over the western bank of terrace glazing.
  for (let i = 0; i < 3; i++) {
    const a = lake[i + 1],
      b = lake[i]
    for (let j = 0; j < 4; j++) {
      const point = (t, y) => at(shift(mix(a, b, t), [0, -0.11]), y)
      const u = j / 4,
        v = (j + 1) / 4
      f.quad(point(u, 0.22), point(u + 0.015, 0.22), point(v, 5.74), point(v - 0.015, 5.74), bronze)
      f.quad(point(v, 0.22), point(v - 0.015, 0.22), point(u, 5.74), point(u + 0.015, 5.74), 0x856348)
    }
  }
  // The west end is glass down to the terrace alongside the lower wing.
  glass(f, lake[0], inside[0], 0, 6.27, 12, [], 0)
  for (const i of [1, 2, 3, 4, 5]) {
    const a = mix(lake[0], inside[0], i / 12)
    const b = shift(a, [0.27, -0.23])
    f.wall(a, b, 0.2, 6.35, bronze, 0.02)
  }
  // Lower and upper curved roofs meet at a glazed transverse clerestory.
  const arch = (i, t, upper) => {
    const y = height(i) - (upper ? 2.25 : 3.48) + 5.6 * t * (1 - t)
    const a = side(i, false, y, 0.36),
      b = side(i, true, y, 0.36)
    return at(mix([a[0], a[2]], [b[0], b[2]], t), y)
  }
  // Join the ends of the recessed screen to the sloping jambs.
  for (const south of [false, true]) {
    const s = south ? 1 : 0
    const jamb = side(n, south, 7.12, 0.58)
    const back = at(coveTop.at(south ? 0 : -1), 7.12)
    const [x, y, z] = arch(n, s, true)
    f.quad(side(n, south, 0, 0.58), at(cove.at(south ? 0 : -1), 0), back, jamb, limestone)
    f.tri(jamb, back, [x, y - 0.44, z], shadow)
  }
  const strips = 8
  for (let i = 0; i < n; i++)
    for (let j = 0; j < strips; j++) {
      const t = j / strips,
        u = (j + 1) / strips
      const a = arch(i, t, i >= 4),
        b = arch(i, u, i >= 4),
        c = arch(i + 1, u, i >= 4),
        d = arch(i + 1, t, i >= 4)
      f.quad(a, b, c, d, j % 2 ? 0xc8cac8 : 0xd4d5d1)
      if (i === 4) f.quad(a, b, arch(i, u, false), arch(i, t, false), 0x40545a)
      if (i === 0 || i === n - 1) {
        const l = i === 0 ? a : d,
          r = i === 0 ? b : c
        const down = ([x, y, z], h) => [x, y - h, z]
        f.quad(l, r, down(r, 0.44), down(l, 0.44), limestone)
        const foot = (v) =>
          i === 0 ? at(mix(lake[0], inside[0], v), 6.1) : at(mix(coveTop.at(-1), coveTop[0], v), 7.12)
        const p = foot(t),
          q = foot(u)
        f.quad(down(l, 0.44), down(r, 0.44), q, p, j % 2 ? 0x355057 : 0x3b5a5c)
        const mid = (l, r) => l.map((a, k) => a + 0.085 * (r[k] - a))
        const proud = ([x, y, z]) => (i === 0 ? [x - 0.055, y, z] : [x + 0.036, y, z + 0.066])
        f.quad(proud(down(l, 0.44)), proud(down(mid(l, r), 0.44)), proud(mid(p, q)), proud(p), bronze)
      }
    }
}

// Pale, faceted apron against the much taller eastern glazed gable.
export function apse(f) {
  const top = coveTop,
    base = cove
  for (let i = 1; i < base.length; i++) {
    const a = base[i - 1],
      b = base[i],
      c = top[i],
      d = top[i - 1]
    const panel = (t, p, q) => at(mix(p, q, t), 7.12 * t)
    const band = (u, v, color) =>
      f.quad(panel(u, a, d), panel(u, b, c), panel(v, b, c), panel(v, a, d), color)
    band(0, 0.69, i === 2 || i === 4 ? 0x547079 : limestone)
    band(0.69, 0.704, shadow)
    band(0.704, 1, chalk)
    if (i === 3) {
      const m = mix(a, b, 0.5),
        n = mix(d, c, 0.5)
      f.quad(
        at(m, 0.1),
        at(shift(m, [0.04, 0.01]), 0.1),
        at(shift(n, [0.04, 0.01]), 7.12),
        at(n, 7.12),
        shadow,
      )
    }
  }
  f.deck(top, 7.12, limestone)
}

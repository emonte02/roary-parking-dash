import { BufferGeometry, Color, Float32BufferAttribute, Group, LOD, Mesh } from 'three'
import { door, finish, grille, letter, panes, plain } from './finish.js'
import { rise } from './plan.js'

const sand = 0xe1c796,
  cream = 0xf6eecf,
  white = 0xf7f4e6,
  reveal = 0xb19a76

// The low courts have a few distinct window families. Large sliders
// sit in the full-height cream panels, with narrow paired utility lights
// between bedroom bays on the exposed walls.
const wide = (at) => [at, 1.8, 'panel']
const pair = (at) => [at, 1.2, 'pair']
const entry = (at) => [at, 0.96, 'door']
const narrow = (at) => [at, 0.89]

// Name, perpendicular offset, limits and bay stations in the court frame.
// A short single-storey projection ends the eastern wing.
const walls = [
  ['N', 0, 5.4, 14, [wide(7.2), 10.2, 12.2]],
  ['E', 14, 0, 8.5, [4.9, 6.9]],
  ['W', 5.4, 0, 4, []],
  ['N', 4, 0, 5.4, [3.8]],
  ['W', 0, 4, 20.7, [5.6, pair(8.4), pair(10.1), 13, wide(15.8), 18.9]],
  ['S', 20.7, 0, 1.9, []],
  ['W', 1.9, 20.7, 27.7, [21.9, pair(24.7)]],
  ['S', 27.7, 1.9, 18.4, [3.7, wide(6.8), 9.5, pair(12.5), pair(14.2), 17]],
  ['E', 18.4, 22.45, 27.7, [24.1]],
  ['S', 22.45, 18.4, 36.4, [wide(20.2), 24.1, 26.2, wide(29.6), pair(32.4), 35.1]],
  ['E', 36.4, 9.4, 22.45, [pair(10.3), 13, 15.5, wide(19)]],
  ['N', 9.4, 35.3, 36.4, []],
  ['E', 35.3, 4.25, 9.4, [5.4, pair(8.4)]],
  ['N', 4.25, 29.85, 35.3, [33.6]],
  ['W', 29.85, 4.25, 9.4, [8]],
  ['N', 4.25, 25.55, 29.85, [], 1],
  ['W', 25.55, 4.25, 7.15, [5.18], 1],
  ['S', 7.15, 25.55, 29.85, [entry(26.9), entry(29.1)], 1],
  // The porch walls remain behind the landing edges.
  ['W', 31.3, 9.4, 14, [narrow(10.15), entry(11.25), 12.95]],
  ['N', 14, 14.35, 31.3, [15.85, 17.85, 21.5, 23.7, pair(26.7), narrow(28.8)]],
  ['W', 14.35, 14, 19.05, [pair(18)]],
  ['W', 15.9, 19.05, 22.45, [entry(20.65)]],
  ['N', 22.45, 7, 15.9, [entry(7.65), 9.45, entry(10.95), narrow(12.35), narrow(14.15)]],
  ['E', 7, 15.6, 22.45, [17.15, 19.25]],
  ['E', 5.4, 7.9, 15.6, [narrow(8.5), narrow(10.2), entry(11.6), 13.15, entry(14.95)]],
  ['S', 8.5, 8.55, 14, [pair(9.9)]],
  ['S', 7.9, 5.4, 8.55, [entry(7.55)]],
]

function skin(detail) {
  const pos = [],
    colors = [],
    uv = [],
    index = []
  const tone = new Color()
  function panel(a, b, c, d, color, [x, y, w, h] = plain) {
    const n = pos.length / 3
    pos.push(...a, ...b, ...c, ...d)
    tone.setHex(color)
    for (const [, height] of [a, b, c, d]) {
      const shade = height < 0.26 ? 0.94 : 1
      colors.push(tone.r * shade, tone.g * shade, tone.b * shade)
    }
    for (const [u, v] of [
      [x, y + h],
      [x + w, y + h],
      [x + w, y],
      [x, y],
    ])
      uv.push(u / 512, 1 - v / 512)
    index.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }

  function wall(side, line, start, end, windows, levels = 2) {
    const reverse = side === 'N' || side === 'E'
    const sign = side === 'E' || side === 'S' ? 1 : -1
    const p = (a, y, out) =>
      side === 'N' || side === 'S' ? [a, y, line + sign * out] : [line + sign * out, y, a]
    function strip(a, b, low, high, out, color, tile) {
      if (reverse) [a, b] = [b, a]
      panel(p(a, low, out), p(b, low, out), p(b, high, out), p(a, high, out), color, tile)
    }
    function ledge(a, b, y, inner, outer, color) {
      if (reverse) [a, b] = [b, a]
      panel(p(a, y, outer), p(b, y, outer), p(b, y, inner), p(a, y, inner), color)
    }
    const top = levels * rise
    const front = detail ? 0.105 : 0.01
    let last = start
    for (const item of windows) {
      const [at, width, type] = Array.isArray(item) ? item : [item, 1.2]
      const a = at - width / 2,
        b = at + width / 2
      const isDoor = type === 'door',
        utility = type === 'pair'
      const color = type === 'panel' ? cream : sand
      if (detail) strip(last, a, 0, top, front, sand)
      last = b
      for (let j = 0; j < levels; j++) {
        const y = j * rise
        const low = y + (isDoor ? 0.025 : utility ? 1.57 : 1.01)
        const high = y + (isDoor ? 2.17 : utility ? 1.97 : 2.19)
        const tile = isDoor ? door : panes[(Math.floor(at * 7) + j) % 3]
        if (detail) {
          strip(a, b, y, low, front, color)
          strip(a, b, high, y + rise, front, color)
          // Return all four sides to the inset pane.
          const corners = [
            [a, low],
            [b, low],
            [b, high],
            [a, high],
          ]
          if (reverse) corners.reverse()
          for (let k = 0; k < 4; k++) {
            const v = corners[k],
              u = corners[(k + 1) % 4]
            panel(
              p(...v, front),
              p(...u, front),
              p(...u, 0.016),
              p(...v, 0.016),
              v[1] === low && u[1] === low ? white : reveal,
            )
          }
        } else if (type === 'panel') strip(a, b, y, y + rise, front, color)
        if (utility) {
          strip(a, b, low, high, 0.016, sand)
          for (const offset of [-0.22, 0.22])
            strip(at + offset - 0.18, at + offset + 0.18, low, high, 0.024, white, panes[0])
        } else strip(a, b, low, high, 0.016, 0xffffff, tile)
      }
    }
    if (detail) {
      if (last < end) strip(last, end, 0, top, front, sand)
      // Close the 10 cm gap between the outer skins at projecting corners.
      strip(start - front, start, 0, top, front, sand)
      strip(end, end + front, 0, top, front, sand)
      strip(start, end, 0.03, 0.12, 0.108, 0x7e674b)
      for (let j = 1; j <= levels; j++) {
        const y = j * rise - 0.05
        strip(start, end, y - 0.11, y, 0.115, reveal)
        strip(start - 0.158, end + 0.158, y, y + 0.102, 0.158, white)
        ledge(start - 0.158, end + 0.158, y + 0.102, 0.06, 0.158, cream)
      }
    }
    // The upper walk and the projection share a wrapped cap at each
    // outside corner. Leave the roof field below its turned-up edge.
    // Do not run parapets over the recessed wall behind each gallery.
    if (
      (side === 'W' && (line === 31.3 || line === 15.9)) ||
      (side === 'N' && line === 22.45) ||
      (side === 'S' && line === 7.9) ||
      (side === 'E' && line === 5.4)
    )
      return
    const cap = top + 0.31
    strip(start - 0.1, end + 0.1, top, cap, 0.106, sand)
    if (detail) strip(end + 0.1, start - 0.1, top, cap, -0.09, reveal)
    ledge(start - 0.1, end + 0.1, cap, -0.09, 0.106, white)
    if (side === 'N' && (line === 0 || (line === 4.25 && levels === 2)))
      strip(end - 0.99, end - 0.12, 4.68, 5.55, 0.113, 0xffffff, letter)
    if (side === 'S' && line === 27.7) strip(2.05, 2.92, 4.68, 5.55, 0.113, 0xffffff, letter)
    if (detail && levels === 1 && side === 'N') strip(26.35, 27.3, 1.1, 1.98, 0.12, 0xffffff, grille)
  }
  for (const row of walls) wall(...row)
  // Close the upstands at the roof edge over the three stairs.
  for (const [x, z, dx, dz] of [
    [6.8, 15.6, 0, -7.7],
    [15.9, 21, -8.9, 0],
    [29.85, 9.4, 0, 4.6],
  ]) {
    panel([x, 5.83, z], [x + dx, 5.83, z + dz], [x + dx, 6.01, z + dz], [x, 6.01, z], sand)
  }
  if (detail) {
    // A slim rain leader and shallow hopper cast a dark vertical line at
    // the panel joint. These projections sit within the shoulder allowance.
    for (const [x, z, dx, dz] of [
      [0, 7.03, 0, 1],
      [0, 11.58, 0, 1],
      [0, 17.45, 0, 1],
      [8.26, 27.7, 1, 0],
      [15.52, 27.7, 1, 0],
      [22.16, 22.45, 1, 0],
      [31.15, 22.45, 1, 0],
      [36.4, 11.74, 0, -1],
      [36.4, 17.1, 0, -1],
      [8.7, 0, -1, 0],
      [19.65, 14, -1, 0],
      [25.1, 14, -1, 0],
    ]) {
      const pipe = (u, h, d) => [x + u * dx - d * dz, h, z + d * dx + u * dz]
      panel(
        pipe(-0.07, 0.2, 0.2),
        pipe(0.07, 0.2, 0.2),
        pipe(0.07, 5.58, 0.2),
        pipe(-0.07, 5.58, 0.2),
        0xd7b982,
      )
      panel(
        pipe(0.07, 0.2, 0.2),
        pipe(0.07, 0.2, 0.105),
        pipe(0.07, 5.58, 0.105),
        pipe(0.07, 5.58, 0.2),
        reveal,
      )
      panel(
        pipe(-0.07, 5.48, 0.22),
        pipe(0.07, 5.48, 0.22),
        pipe(0.21, 5.77, 0.22),
        pipe(-0.21, 5.77, 0.22),
        0xe9cb97,
      )
    }
    for (const [x, z] of [
      [5.05, 28.69],
      [11.68, 28.69],
      [23.06, 23.44],
      [33.52, 23.44],
    ]) {
      panel([x - 0.39, 0.12, z], [x + 0.39, 0.12, z], [x + 0.39, 0.79, z], [x - 0.39, 0.79, z], white, grille)
    }
  }
  const geometry = new BufferGeometry()
  for (const [name, values, size] of [
    ['position', pos, 3],
    ['color', colors, 3],
    ['uv', uv, 2],
  ])
    geometry.setAttribute(name, new Float32BufferAttribute(values, size))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  const mesh = new Mesh(geometry, finish())
  mesh.userData.staticPanels = true
  mesh.receiveShadow = true
  return mesh
}

export function elevations(site) {
  const lod = new LOD()
  lod.position.set(18, rise, 14)
  // Keep both tiers, infill and lettering past the point where the
  // 10 cm returns fall below a pixel. Never switch structural geometry.
  for (const distance of [0, 68]) {
    const sheet = skin(!distance)
    sheet.position.copy(lod.position).negate()
    lod.addLevel(new Group().add(sheet), distance, 0.05)
  }
  site.add(lod)
}

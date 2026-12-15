import { BufferGeometry, Color, Float32BufferAttribute, Group, LOD } from 'three'
import { box, mesh } from '../../art.js'
import { masonry } from '../../materials.js'
import { flights, roof, service, stair, walls } from './plan.js'

const sand = 0xe0c596,
  cream = 0xf4ebc9,
  white = 0xfffcf3,
  shade = 0xa28e72
const metal = 0x5e665c
const finish = masonry(true)

// One indexed skin. Flat reveals, sills and slider rails need only the
// visible faces. Leave the solid walls, steps and guards in the walk index.
function skin(root, close) {
  const positions = [],
    colors = [],
    indices = [],
    tint = new Color()
  function quad(paint, a, b, c, d) {
    const i = positions.length / 3
    tint.setHex(paint)
    for (const p of [a, b, c, d]) {
      positions.push(...p)
      colors.push(tint.r, tint.g, tint.b)
    }
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  // Right as seen from the garden, up, then depth out from the wall.
  function side(x, z, dx, dz) {
    const at = (u, y, d) => [x + u * dx - d * dz, y, z + u * dz + d * dx]
    function panel(color, l, r, b, t, d) {
      quad(color, at(l, b, d), at(r, b, d), at(r, t, d), at(l, t, d))
    }
    function ledge(color, l, r, y, back, front) {
      quad(color, at(l, y, front), at(r, y, front), at(r, y, back), at(l, y, back))
    }
    function jamb(color, u, b, t, from, to) {
      quad(color, at(u, b, from), at(u, b, to), at(u, t, to), at(u, t, from))
    }
    return { panel, ledge, jamb, close }
  }
  function install() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const part = mesh(root, geo, finish, 0, 0, 0)
    part.receiveShadow = true
    part.userData.staticPanels = true
  }
  return { side, install }
}

// Each run starts at the low coordinate along its wall. Wide, high and
// cream-backed stacks differ even between the two parking-facing ends.
// [fixed wall coordinate, start, offsets, optional wide opening].
// Negative offsets mark the ivory infill stacks.
const north = [
  [0.25, 0.2, [1.5, -3.7, -9.7, 12.4], 12.4],
  [3.5, -16.2, [1.7, -4.7, 6.7], 1.7],
  [7.65, -21.7, [3.65]],
  [13.45, 14.2, [2.5]],
  [18.9, -16.2, [2.85, -6.6, 8.5]],
  [18.4, 7.4, [1.4, -3.5]],
  [25.4, -0.15, [2.7, -4.75, 7.35, 10]],
]
const south = [
  [32.75, -10.4, [1.35, -4.15, 5.8, -8.65, 11.4, -14.5], 11.4],
  [33.8, 5.8, [1.85, -3.85, 6.85], 6.85],
  [23.9, -21.7, [3.1, -5.8]],
  [27.2, -14.65, [2.05], 2.05],
  [29.6, 14.3, [1.7]],
  [12.1, -16.2, [2, -4.35]],
  [8.7, 0.2, [4, -5.95]],
]
const west = [
  [-21.7, 7.65, [1.35, -4.15, 5.8, -8.65, 11.4, -14.5], 11.4],
  [-10.4, 27.2, [1.15]],
  [0.2, 0.25, [4.65, -6.75]],
  [7.4, 13.2, [0.92]],
]
const east = [
  [19.75, 13.45, [-1.75, 4.8, -7.5, 10.35, -12.25, 14.65], 4.8],
  [14.2, 0.25, [-3.55, 7, -9.5, 11.9]],
  [-7.7, 3.5, [4.65, -6.65]],
  [-6.25, 18.9, [4.1, -6.15]],
]

function slider({ panel, ledge, jamb, close }, u, accent, width, high = false, levels = 2) {
  const l = u - width / 2,
    r = u + width / 2
  if (accent) panel(cream, l - 0.12, r + 0.12, 0, 5.39, 0.014)
  const panes = [0x344344, 0x253537, 0x405154, 0x263c41]
  for (let i = 0; i < levels; i++) {
    const y = i * stair.top
    const b = y + (high ? 1.76 : 1.01),
      t = y + 2.17
    const tone = Math.floor(Math.abs(u * 3.75) + 2 * i)
    if (!close) {
      panel(panes[tone % 4], l, r, b, t, 0.054)
      continue
    }
    panel(white, l, r, b, t, 0.047)
    panel(panes[tone % 4], l + 0.05, u - 0.027, b + 0.05, t - 0.05, 0.056)
    panel(panes[(tone + 1) % 4], u + 0.027, r - 0.05, b + 0.05, t - 0.05, 0.06)
    // The head returns and projecting sill leave a dark lip over the glass.
    const trim = accent ? cream : sand
    panel(trim, l - 0.057, l, b, t, 0.13)
    panel(trim, r, r + 0.057, b, t, 0.13)
    panel(trim, l - 0.057, r + 0.057, t, t + 0.06, 0.13)
    if (!high && tone % 3 === 1) panel(0x606861, u + 0.027, r - 0.05, t - 0.37, t - 0.09, 0.066)
    jamb(shade, l, b, t, 0.13, 0.045)
    jamb(shade, r, b, t, 0.045, 0.13)
    ledge(cream, l, r, b, 0.045, 0.14)
    panel(white, l - 0.02, r + 0.02, b - 0.043, b, 0.14)
    panel(0x202a28, l + 0.044, r - 0.044, t - 0.12, t - 0.045, 0.068)
    ledge(shade, l, r, t, 0.14, 0.045)
  }
}

function perimeter(sheet, ring, top) {
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [a, b] = ring.at(i - 1)
    const length = Math.hypot(a - x, b - z)
    const { panel, ledge, close } = sheet.side(x, z, (a - x) / length, (b - z) / length)
    panel(sand, 0, length, top - 0.17, top + 0.24, 0.008)
    if (close) panel(shade, length, 0, top, top + 0.24, -0.14)
    ledge(white, -0.024, length + 0.024, top + 0.24, -0.16, 0.04)
    panel(white, -0.024, length + 0.024, top + 0.17, top + 0.24, 0.04)
  }
}

// Follow the recess at the doors, not the roof edge above the stairs.
function belts(sheet) {
  for (let i = 0; i < walls.length; i++) {
    const [x, z] = walls[i],
      [a, b] = walls.at(i - 1)
    const length = Math.hypot(a - x, b - z)
    const { panel, ledge, close } = sheet.side(x, z, (a - x) / length, (b - z) / length)
    for (const y of [stair.top, 5.36]) {
      panel(white, -0.09, length + 0.09, y - 0.048, y + 0.046, 0.09)
      if (close) {
        panel(shade, 0, length, y - 0.09, y - 0.048, 0.021)
        ledge(white, 0, length, y + 0.046, 0, 0.09)
      }
    }
  }
}

export function elevations(root) {
  const lod = new LOD()
  root.add(lod)
  lod.position.z = 16
  for (const close of [true, false]) {
    const layer = new Group()
    layer.position.z = -16
    lod.addLevel(layer, close ? 0 : 92, 0.06)
    const sheet = skin(layer, close)
    for (const [runs, dx, dz] of [
      [north, -1, 0],
      [south, 1, 0],
      [west, 0, 1],
      [east, 0, -1],
    ]) {
      for (const [line, start, offsets, wide] of runs) {
        const side = dx ? sheet.side(start, line, dx, dz) : sheet.side(line, start, dx, dz)
        for (const n of offsets) {
          const u = Math.abs(n) * (dx || dz)
          slider(side, u, n < 0, n === wide ? 1.76 : 1.2)
        }
      }
    }
    const front = sheet.side(0.2, 0.25, -1, 0)
    slider(front, -7, false, 0.84, true)
    for (const [x, z, dx, dz] of flights) {
      const back = sheet.side(x + stair.wall * dx, z + stair.wall * dz, -dz, dx)
      slider(back, -1.44, false, 1.19)
      if (close) {
        // Contrast the treads at the leading edge without a box per nosing.
        const flight = sheet.side(x, z, -dz, dx)
        for (let j = 0; j < stair.steps; j++) {
          const y = (stair.top * (j + 1)) / stair.steps
          const z0 = (-stair.run * j) / stair.steps + 0.008
          flight.panel(0xf5ebd8, -stair.half, stair.half, y - 0.034, y, z0)
          flight.ledge(0xf5ebd8, -stair.half, stair.half, y + 0.003, z0 - 0.049, z0)
        }
        const { panel } = back
        for (const y of [0, stair.top]) {
          // Threshold, kick plate, narrow pull, unit plaque and louvered leaf.
          panel(0x978f78, -0.39, 1.8, y, y + 0.075, 0.081)
          panel(0xa3aaa4, -0.25, 0.55, y + 0.08, y + 0.22, 0.078)
          panel(0xceb577, 0.43, 0.49, y + 0.87, y + 1.16, 0.082)
          panel(0xc8b383, 0.36, 0.55, y + 1.61, y + 1.69, 0.08)
          for (let j = 0; j < 8; j++)
            panel(0x394a46, 0.97, 1.59, y + 0.33 + j * 0.068, y + 0.36 + j * 0.068, 0.08)
          panel(0xffedbf, -0.65, -0.47, y + 1.82, y + 2.09, 0.06)
        }
      }
    }
    slider(sheet.side(2.8, 15, 0, 1), 2.5, false, 1.18, false, 1)
    perimeter(sheet, roof, 5.64)
    perimeter(sheet, service.toReversed(), 2.97)
    belts(sheet)
    sheet.install()
  }
  // Cast-metal L on the return immediately beside the garden opening.
  box(root, metal, 0.94, 3.33, 0.15, 0.135, 0.76, 0.09)
  box(root, metal, 0.75, 3, 0.15, 0.49, 0.1, 0.09)
}

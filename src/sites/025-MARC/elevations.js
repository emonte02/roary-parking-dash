import { BufferGeometry, Color, Float32BufferAttribute, PlaneGeometry } from 'three'
import { box, label, mesh } from '../../art.js'
import { glazing, masonry } from '../../materials.js'

const plaster = 0xf5f3e9,
  reveal = 0xc1bdb1,
  joint = 0x918e88
const blue = 0x2a425c,
  aluminum = 0xd6d7d0
const finish = masonry(true)

// Keep the recessed jambs, sills, parapet and folded panel faces in one
// colored mesh. Only the glass bands need the campus reflection material.
function panels() {
  const vertices = [],
    colors = [],
    indices = []
  const tint = new Color()
  function quad(color, a, b, c, d) {
    const n = vertices.length / 3
    vertices.push(...a, ...b, ...c, ...d)
    indices.push(n, n + 1, n + 2, n + 2, n + 1, n + 3)
    tint.setHex(color)
    for (let i = 0; i < 4; i++) colors.push(tint.r, tint.g, tint.b)
  }
  function install(p) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const skin = mesh(p, geo, finish, 0, 0, 0)
    skin.receiveShadow = true
  }
  return { quad, install }
}

// Horizontal position measured left-to-right looking at each wall.
// Join the solid piers across one continuous strip of recessed glazing.
function elevation(p, quad, x, z, dx, dz) {
  const at = (u, y, d = 0.19) => [x + dx * u - dz * d, y, z + dz * u + dx * d]
  function panel(color, a, b, lo, hi, d = 0.19) {
    quad(color, at(a, lo, d), at(b, lo, d), at(a, hi, d), at(b, hi, d))
  }
  function block(start, end, lower, upper, color = plaster) {
    let bottom = 4.1
    for (let floor = 0; floor < 4; floor++) {
      const y = 5.26 + floor * 3.94,
        top = y + 1.47
      const tone = floor === 0 ? color : plaster
      const row = floor === 0 ? lower : upper
      panel(tone, start, end, bottom, y)
      const center = (start + end) / 2
      const pane = box(p, glazing, ...at(center, (top + y) / 2, 0.034), end - start, top - y, 0.042)
      pane.rotation.y = Math.atan2(-dz, dx)
      let last = start
      for (const [u, width] of row) {
        const left = u - width / 2,
          right = u + width / 2
        panel(tone, last, left, y, top)
        quad(reveal, at(left, y), at(left, y, 0.05), at(left, top), at(left, top, 0.05))
        quad(reveal, at(right, y, 0.05), at(right, y), at(right, top, 0.05), at(right, top))
        last = right
      }
      panel(tone, last, end, y, top)
      quad(aluminum, at(start, y), at(end, y), at(start, y, 0.05), at(end, y, 0.05))
      quad(joint, at(start, top, 0.05), at(end, top, 0.05), at(start, top), at(end, top))
      const next = floor === 3 ? 21.03 : y + 2.81
      panel(tone, start, end, top, next)
      panel(floor === 0 ? 0x88867f : 0xc6c4ba, start, end, next - 0.057, next, 0.197)
      bottom = next
    }
    quad(aluminum, at(start, 21.03), at(end, 21.03), at(start, 21.03, 0), at(end, 21.03, 0))
    quad(reveal, at(start, 4.1, 0), at(end, 4.1, 0), at(start, 4.1), at(end, 4.1))
  }
  return { block, panel }
}

const lights = (xs) => xs.map((x) => [x, 0.96])
const longLower = lights([1.94, 4.77, 8.72, 13.66, 16.54, 19.34, 24.2, 27.03, 29.89, 34.81, 37.65, 42.1])
const longUpper = lights([
  4.94, 7.35, 8.87, 10.36, 12.15, 13.65, 15.11, 17.9, 19.35, 20.88, 22.69, 24.2, 25.69, 28.4, 29.93, 31.44,
  33.22, 34.76, 36.24, 38.97, 40.46, 42,
])
const reverse = (row) => row.map(([x, w]) => [-x, w]).reverse()

function officeFaces(p, quad) {
  const north = elevation(p, quad, 0, 0, -1, 0),
    south = elevation(p, quad, 0, 21.5, 1, 0)
  north.block(-43.9, 0, reverse(longLower), reverse(longUpper), blue)
  north.block(
    -66.35,
    -51.8,
    reverse(lights([53.7, 57.8, 61.3, 64.55])),
    reverse(lights([53.7, 56.6, 58.1, 59.6, 61.1, 62.6, 64.55])),
    blue,
  )
  south.block(0, 43.9, longLower, longUpper)
  south.block(43.9, 48.35, lights([46]), lights([45.1, 46.6]))
  south.block(51.8, 66.35, lights([53.7, 57.8, 61.3, 64.55]), [
    [53.7, 1],
    [59.05, 5.65],
    [64.55, 1],
  ])
  // A dark slit in the south elevation continues up above the link.
  box(p, glazing, 50.08, 14.82, 21.53, 3.46, 11.57, 0.085)
  for (const x of [48.4, 49.5, 50.65, 51.78]) box(p, aluminum, x, 14.82, 21.62, 0.055, 11.57, 0.08)
  for (const y of [10.8, 12.52, 14.8, 16.44, 18.73]) box(p, aluminum, 50.08, y, 21.62, 3.46, 0.055, 0.08)

  const west = elevation(p, quad, 0, 0, 0, 1)
  west.block(
    0,
    21.5,
    lights([1.67, 5.31, 8.94, 12.56, 16.18, 19.81]),
    lights([1.67, 5.31, 8.94, 12.56, 16.18, 19.81]),
    blue,
  )
  const east = elevation(p, quad, 66.35, 0, 0, -1)
  const windows = lights([-19.8, -16.17, -12.55, -8.92, -5.29])
  east.block(-21.5, -3.44, windows, windows)
  // Unequal checkerboard panels wrap the northeast return beside the
  // five narrow lights. The top two rows follow the Navigate photograph.
  const palette = [0x31465a, 0x98abb0, 0xe9c776, 0xe9e6d9, 0x576476]
  const mosaic = [
    '012',
    '033',
    '332',
    '120',
    '041',
    '303',
    '104',
    '432',
    '031',
    '240',
    '310',
    '143',
    '004',
    '231',
  ]
  for (const [row, pattern] of mosaic.entries()) {
    const top = 20.6 - row * 1.18
    for (let j = 0; j < 3; j++)
      east.panel(palette[pattern[j]], -3.44 + j * 1.15, -2.29 + j * 1.15, top - 1.18, top, 0.16)
  }
  for (const [x, z] of [
    [0, 0],
    [0, 21.5],
    [66.35, 0],
    [66.35, 21.5],
    [43.9, 0],
    [51.8, 0],
  ]) {
    box(p, plaster, x, 12.58, z, 0.4, 16.94, 0.4)
  }
  for (const x of [6.5, 7.8, 13.6, 14.85, 20.5]) box(p, 0x373d40, 66.59, 20.69, x, 0.11, 0.22, 0.22)
  label(p, 'MARC  |  FIU Foundation', 66.58, 20.08, 15.39, 11.23, 1.16, Math.PI / 2, null, '#484c4e')
}

function crown(p, quad, drum) {
  // In elevation the parapet climbs toward the smaller, eastern radius.
  // Keep the survey roof flat inside the raised metal coping.
  const point = ([x, z], y) => [x, y, z]
  const rim = ([x, z]) => 10.75 + 1.12 * Math.max(0, (x - 42) / 19) + 0.14 * Math.cos((z - 38.85) * 0.49)
  for (let i = 0; i < drum.length; i++) {
    const a = drum[i],
      b = drum[(i + 1) % drum.length]
    const u = rim(a),
      v = rim(b)
    quad(0xf5cc74, point(b, 10.58), point(a, 10.58), point(b, v - 0.22), point(a, u - 0.22))
    quad(0xbfc1bf, point(b, v - 0.22), point(a, u - 0.22), point(b, v), point(a, u))
    quad(0xd3d1c6, point(a, 10.58), point(b, 10.58), point(a, u), point(b, v))
  }
  // Bend the navy fascia lettering onto the entrance radius.
  const width = 7.48,
    r = 6.1
  const sign = label(
    p,
    'Earlene and Albert Dotson Pavilion',
    54.85,
    3.86,
    38.85,
    width,
    0.61,
    Math.PI / 2,
    null,
    '#fff7e3',
  )
  const sheet = new PlaneGeometry(1, 1, 16, 1)
  const pos = sheet.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const angle = (pos.getX(i) * width) / r
    pos.setX(i, (r * Math.sin(angle)) / width)
    pos.setZ(i, r * Math.cos(angle))
  }
  sign.geometry = sheet
}

export function elevations(p, drum) {
  const { quad, install } = panels()
  officeFaces(p, quad)
  crown(p, quad, drum)
  install(p)
}

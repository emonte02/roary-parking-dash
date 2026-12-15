import {
  CanvasTexture,
  MeshBasicMaterial,
  SRGBColorSpace,
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  ShapeUtils,
  Vector2,
} from 'three'
import { box, labelPanel, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { glazing, masonry } from '../../materials.js'
import { around, pitch, rows, stairs } from './plan.js'

const half = Math.PI / 2
const cream = 0xfffbea,
  sand = 0xf6dba6,
  ivory = 0xf9f6e6,
  frame = 0x302f2c,
  recess = 0x9e907a
// Backed glass only needs the front pane. Use the common plane and
// window shader so these share one instance batch per campus tile.
function pane(g, x, y, z, w, h) {
  return mesh(g, labelPanel, glazing, x, y, z, w, h)
}

const finish = masonry(true)
finish.side = DoubleSide

// All vertical skins, reveals and arch soffits share one indexed draw.
// Coordinates are in metres so the campus can cull individual panel cells.
export function panels(root) {
  const position = [],
    color = [],
    index = [],
    tint = new Color()
  function quad(paint, a, b, c, d) {
    const i = position.length / 3
    tint.setHex(paint)
    for (const p of [a, b, c, d]) {
      position.push(...p)
      color.push(tint.r, tint.g, tint.b)
    }
    index.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  function wall(paint, [x, z], [u, v], bottom, top) {
    quad(paint, [x, bottom, z], [u, bottom, v], [u, top, v], [x, top, z])
  }
  // Triangulate caps once and let the same cell index cull their walls.
  function solid(ring, bottom, top, paint) {
    for (let i = 0; i < ring.length; i++) wall(paint, ring[i], ring[(i + 1) % ring.length], bottom, top)
    const triangles = ShapeUtils.triangulateShape(
      ring.map(([x, z]) => new Vector2(x, z)),
      [],
    )
    tint.setHex(paint)
    for (const y of [bottom, top]) {
      if (y === 0) continue
      const first = position.length / 3
      for (const [x, z] of ring) {
        position.push(x, y, z)
        color.push(tint.r, tint.g, tint.b)
      }
      for (const [a, b, c] of triangles) {
        if (y === top) index.push(first + a, first + c, first + b)
        else index.push(first + a, first + b, first + c)
      }
    }
  }
  function install() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(position, 3))
    geo.setAttribute('color', new Float32BufferAttribute(color, 3))
    geo.setIndex(index)
    geo.computeVertexNormals()
    const skin = mesh(root, geo, finish, 0, 0, 0)
    skin.userData.staticPanels = true
    skin.receiveShadow = true
  }
  return { quad, wall, solid, install }
}

// Local +u is to the right seen from outside, +d towards the visitor.
function elevation(sheet, x, z, angle) {
  const s = Math.sin(angle),
    c = Math.cos(angle)
  const at = (u, d) => [x + c * u + s * d, z - s * u + c * d]
  function panel(color, a, b, y, h, d) {
    sheet.wall(color, at(a, d), at(b, d), y, h)
  }
  function point(u, y, d) {
    const [x, z] = at(u, d)
    return [x, y, z]
  }
  function ledge(color, l, r, y, a, b) {
    sheet.quad(color, point(l, y, a), point(r, y, a), point(r, y, b), point(l, y, b))
  }
  return { at, panel, point, ledge }
}

// The hall has pairs of dark sashes. Over the arches the spacing
// alternates between the shallow and the wide gaps of the stone bays.
function windows(root, sheet, x, z, angle, base, cap, centers, levels, paint = cream) {
  const g = face(root, x, z, angle)
  const { at, panel, ledge } = elevation(sheet, x, z, angle)
  const length = (centers.length * pitch) / 2
  const depth = 0.145
  let bottom = base
  for (const y of levels) {
    const lo = y - 0.74,
      hi = y + 0.74
    panel(paint, -length, length, bottom, lo, depth)
    let last = -length
    for (const u of centers) {
      const l = u - 0.75,
        r = u + 0.75
      panel(paint, last, l, lo, hi, depth)
      pane(g, u, y, 0.043, 1.51, 1.49)
      panel(frame, u - 0.031, u + 0.031, lo, hi, 0.061)
      for (const a of [l, r]) sheet.wall(recess, at(a, 0.02), at(a, depth), lo, hi)
      ledge(0x847967, l, r, hi, 0.02, depth)
      ledge(ivory, l, r, lo, 0.02, depth + 0.026)
      last = r
    }
    panel(paint, last, length, lo, hi, depth)
    bottom = hi
  }
  panel(paint, -length, length, bottom, cap, depth)
  ledge(ivory, -length, length, cap, 0, depth)
  for (const a of [-length, length]) sheet.wall(paint, at(a, 0), at(a, depth), base, cap)
}

function wings(root, sheet) {
  const centers = Array.from({ length: 10 }, (_, i) => (i - 4.5) * pitch + (i % 2 ? 1 : -1) * 0.74)
  const upper = [5.68, 8.97, 12.26]
  for (const z of [778.68, 832.62]) {
    windows(root, sheet, 881.6, z, -half, 4.18, 15.21, centers, upper)
    windows(root, sheet, 897.95, z, half, 4.18, 15.21, centers, upper)
    // Straw-coloured inset panels between selected windows in the pool view.
    if (z < 800) {
      const { panel } = elevation(sheet, 897.95, z, half)
      for (const i of [1, 2, 4, 5, 7, 8]) {
        const u = centers[i]
        panel(sand, u - 0.75, u + 0.75, 6.42, 8.23, 0.158)
      }
    }
  }
  for (const [z, angle] of [
    [865.7, Math.PI],
    [882, 0],
  ]) {
    windows(root, sheet, 930.75, z, angle, 0, 15.21, centers, [2.02, ...upper], 0xf6ecd5)
    const { panel } = elevation(sheet, 930.75, z, angle)
    for (const y of [0.64, 1.2, 2.84, 3.38, 3.92]) panel(0xc4b9a0, -22.15, 22.15, y, y + 0.026, 0.152)
  }
}

function arcade(root, sheet, { x, z, side, count }) {
  const yaw = side * half
  const g = face(root, x, z + (count * pitch) / 2, yaw)
  const { point, panel } = elevation(sheet, x, z + (count * pitch) / 2, yaw)
  const edge = (count * pitch) / 2
  const rise = 1.06,
    spring = 2.62,
    depth = 0.32
  box(g, sand, 0, 4.075, 0, 2 * edge + 0.64, 0.73, 0.67)
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * pitch - edge
    // Segmental arch. The inner and outer faces share a continuous soffit.
    const sample = (k, d) => {
      const t = k / 5 - 1
      return point(u + t * (pitch / 2 - 0.32), spring + rise * (1 - t * t), d)
    }
    const top = ([x, , z]) => [x, 3.74, z]
    for (let j = 0; j < 10; j++) {
      const a = sample(j, depth),
        b = sample(j + 1, depth)
      const c = sample(j + 1, -depth),
        d = sample(j, -depth)
      sheet.quad(sand, a, b, top(b), top(a))
      sheet.quad(0xb9a378, d, c, top(c), top(d))
      sheet.quad(0xb09a72, a, b, c, d)
    }
    for (const h of [3.82, 4.01, 4.2]) {
      panel(0xbbae8c, u - 1.86, u + 1.86, h - 0.037, h, 0.465)
      panel(0xfffef7, u - 1.86, u + 1.86, h, h + 0.14, 0.482)
    }
    if (side === 1 && z > 810 && i === 4) continue
    const rowZ = z + (i + 0.5) * pitch
    if (rowZ < 761 || (z > 810 && rowZ < 819)) continue
    const back = side === 1 ? 895.8 : 883.7
    const bay = face(root, back, rowZ, yaw)
    pane(bay, 0, 1.99, 0.065, 1.52, 1.5)
    box(bay, frame, 0, 1.99, 0.09, 0.06, 1.5, 0.065)
    box(bay, recess, 0, 1.21, 0.09, 1.64, 0.09, 0.19)
  }
  if (side === 1 && z > 810) {
    lettering(g, 0, 4.72, 0.56, 0, 0.85)
  }
}

// Both signs use the same shallow drop shadow. Bake it with the letters
// so each readable side is a single culled draw, even in portrait.
let letters
function lettering(root, x, y, z, yaw, scale) {
  if (!letters) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 120
    const g = canvas.getContext('2d')
    g.font = 'bold 88px Arial'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#4b4842'
    g.fillText('Panther Hall', 252, 69, 470)
    g.fillStyle = '#e3e5de'
    g.fillText('Panther Hall', 256, 63, 470)
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    letters = new MeshBasicMaterial({ map, alphaTest: 0.4 })
  }
  mesh(root, labelPanel, letters, x, y, z, 4.78 * scale, 1.12 * scale).rotation.y = yaw
}

function curve(root, sheet) {
  const [cx, cz] = around(11.88, -half / 2)
  lettering(root, cx, 6.68, cz, -half / 2, 1)
  const count = 9,
    sweep = half / count
  // Curved facade seen from the parking side, with a much taller
  // curtain wall behind the freestanding columns on the lower levels.
  for (let i = 0; i < count; i++) {
    const a = -half + (i + 0.5) * sweep
    const [x, z] = around(11.63, a)
    const g = face(root, x, z, a)
    const { panel, at, ledge } = elevation(sheet, x, z, a)
    const r = 11.81 * Math.tan(sweep / 2)
    for (const y of [8.28, 11.62]) {
      pane(g, 0, y, 0.045, 1.39, 1.56)
      for (const side of [-1, 1]) {
        sheet.wall(0x937d59, at(0.69 * side, 0.024), at(0.69 * side, 0.18), y - 0.78, y + 0.78)
        panel(sand, side * 0.69, side * r, y - 0.78, y + 0.78, 0.18)
      }
      ledge(0x64523a, -0.69, 0.69, y + 0.78, 0.02, 0.18)
      ledge(ivory, -0.69, 0.69, y - 0.78, 0.02, 0.215)
    }
    for (const [lo, hi] of [
      [5.85, 7.5],
      [9.06, 10.84],
      [12.4, 15.22],
    ])
      panel(sand, -r, r, lo, hi, 0.18)
    for (const y of [6.57, 9.95, 13.24, 14.17]) {
      panel(0xbba279, -r, r, y, y + 0.034, 0.19)
    }
    panel(0x88867f, -r, r, 15.22, 15.35, 0.18)
    ledge(sand, -r, r, 5.85, -0.06, 0.18)
    ledge(0xb6b1a9, -r, r, 15.35, -0.08, 0.18)
  }
  for (let i = 0; i < 12; i++) {
    const angle = -half + ((i + 0.5) * half) / 12
    const p = face(root, ...around(9.31, angle), angle)
    pane(p, 0, 2.9, 0.055, 1.24, 5.75)
    box(p, frame, -0.606, 2.92, 0.067, 0.07, 5.78, 0.092)
    const { panel } = elevation(sheet, ...around(9.31, angle), angle)
    for (const h of [1.02, 2.68, 4.4, 5.67]) panel(frame, -0.63, 0.63, h, h + 0.073, 0.11)
  }
  // A smaller radius faces the quad. Deep shadow behind the gallery
  // piers and broad bands mark the lower, inset centre of the roof.
  for (let i = 0; i < 5; i++) {
    const angle = half + ((i + 0.5) * half) / 5
    const g = face(root, ...around(6.4, angle), angle)
    for (const y of [5.6, 9.05, 12.36]) pane(g, 0, y, 0.065, 2.06, 2.12)
    box(g, sand, -1.02, 6.74, 0.16, 0.38, 13.48, 0.4)
    if (i !== 2) pane(g, 0, 1.61, 0.063, 2.07, 3.21)
    for (const y of [3.84, 7.32, 10.7, 13.92]) box(g, sand, 0, y, 0.12, 2.11, 1.42, 0.31)
  }
}

function landings(root, sheet) {
  for (const { x, z, angle, width, depth, ring } of stairs) {
    sheet.solid(ring, 0, 15.33, cream)
    const g = face(root, x, z, angle)
    for (const s of [-1, 1]) {
      box(g, cream, s * (width / 2 - 0.2), 7.64, depth * 0.35, 0.33, 15.28, depth * 0.74)
      box(g, 0x484946, s * (width / 2 + 0.014), 7.25, depth * 0.38, 0.022, 13.9, depth * 0.5)
      for (const y of [3.94, 7.3, 10.66, 14.02])
        box(g, ivory, s * (width / 2 + 0.006), y, depth * 0.36, 0.076, 0.49, depth * 0.62)
    }
    // Narrow breaks to the sides of a broad bowed screen.
    const project = ([u, v], r) => [u + r * Math.sin(angle), v + r * Math.cos(angle)]
    for (let j = 1; j <= 8; j++) {
      const a = ring[j],
        b = ring[j + 1]
      for (const y of [3.98, 7.34, 10.7, 14.06]) {
        sheet.wall(0xb5a888, project(a, 0.022), project(b, 0.022), y - 0.04, y + 0.02)
        sheet.wall(ivory, project(a, 0.03), project(b, 0.03), y + 0.02, y + 0.16)
      }
      if (j === 1 || j === 8)
        for (const y of [1.1, 4.46, 7.82, 11.18]) {
          sheet.wall(0x383635, project(a, 0.018), project(b, 0.018), y, y + 2.48)
          sheet.wall(0xb9b5a9, project(a, 0.035), project(b, 0.035), y + 0.81, y + 0.9)
        }
      sheet.wall(0x979a98, project(a, 0.03), project(b, 0.03), 15.17, 15.36)
    }
  }
}

export function elevations(root, sheet) {
  wings(root, sheet)
  for (const row of rows) arcade(root, sheet, row)
  curve(root, sheet)
  landings(root, sheet)
}

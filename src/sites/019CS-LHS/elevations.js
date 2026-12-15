import {
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LOD,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  SRGBColorSpace,
} from 'three'
import { drum, portal, wing, rows } from './plan.js'

const white = 0xfcfaf6,
  pearl = 0xefece6,
  sand = 0xceb397,
  blue = 0x343e54
const stone = 0xd7b69d,
  shade = 0x958678
const plain = [497, 497, 2, 2]
const sash = [6, 166, 326].map((x) => [x, 6, 146, 198])
const grid = [6, 218, 208, 200],
  courses = [232, 218, 80, 276]

// Both beams carry the same projecting metal letters. Paint the narrow
// bright lip and the offset shadow once, at the size of a small game label.
let lettering
export function sign() {
  if (lettering) return lettering
  const m = new MeshBasicMaterial({ alphaTest: 0.34 })
  if (typeof document === 'undefined') return m
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 86
  const g = canvas.getContext('2d')
  g.font = 'bold 69px Arial'
  g.textAlign = 'center'
  for (const [x, y, color] of [
    [260, 72, '#443932b8'],
    [258, 68, '#253745'],
    [255, 63, '#97adbb'],
    [256, 65, '#536c81'],
  ]) {
    g.fillStyle = color
    g.fillText('Lakeview South', x, y, 469)
  }
  m.map = new CanvasTexture(canvas)
  m.map.colorSpace = SRGBColorSpace
  m.map.anisotropy = 4
  return (lettering = m)
}

// One small sheet for the three states of the vertical blinds, the
// nine-light tower sashes and the alternating courses of the entry piers.
let finish
function material() {
  const m = new MeshLambertMaterial({ side: DoubleSide, vertexColors: true })
  if (typeof document === 'undefined') return m
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const g = canvas.getContext('2d')
  function fill(c, ...r) {
    g.fillStyle = c
    g.fillRect(...r)
  }
  fill('#ffffff', 0, 0, 512, 512)
  for (const [i, [x, y, w, h]] of [...sash, grid].entries()) {
    fill('#706859', x, y, w, h)
    fill('#f3f5f2', x + 4, y + 7, w - 8, h - 9)
    fill('#263b4b', x + 9, y + 12, w - 18, h - 24)
    for (let j = 0; j < 14; j++) {
      const dx = x + 10 + (j * (w - 21)) / 14
      const light = i === 0 || (i === 1 && j < 10) || (i === 2 && j > 10)
      const col = light ? ['#d3e3eb', '#bcd3df', '#dce9ef'][j % 3] : ['#314958', '#405a6c', '#3a5768'][j % 3]
      fill(i === 3 ? '#263a4c' : col, dx, y + 13, (w - 21) / 14 + 0.5, h - 26)
      if (light && i !== 3) fill('#6a8996', dx, y + 14, 1.3, h - 28)
    }
    fill('#13263555', x + 9, y + 12, w - 18, 10)
    fill('#44607455', x + 9, y + h * 0.54, w - 18, h * 0.4)
    for (const t of i === 3 ? [1 / 3, 2 / 3] : [0.48]) {
      fill('#13212c88', x + 7, y + h * t + 3, w - 14, 6)
      fill('#f4f5f3', x + 6, y + h * t, w - 12, 6)
      if (i === 3) fill('#f4f5f3', x + w * t, y + 5, 5, h - 10)
    }
    fill('#f7f8f7', x, y + h - 8, w, 7)
  }
  const [x, y, w, h] = courses
  for (const n of [21, 43, 78, 101, 137, 160, 195, 218, 249]) {
    fill('#9c8779', x - 3, y + n, w + 6, 3)
    fill('#f5e9e1', x - 3, y + n, w + 6, 1)
  }
  // Scored concrete under the disc darkens away from both open ends.
  for (let j = 0; j < 160; j++) {
    const t = Math.abs(j - 80) / 80
    const a = Math.floor(92 + 142 * t ** 4)
    fill('rgb(' + a + ',' + (a - 1) + ',' + (a - 4) + ')', 330, 222 + j, 160, 1)
  }
  for (let i = 0; i < 9; i++) {
    fill('#574e454c', 330 + 20 * i, 222, 0.8, 160)
    fill('#574e454c', 330, 222 + 20 * i, 160, 0.8)
  }
  for (let i = 0; i < 3100; i++)
    fill(
      '#3e302113',
      330 + 159 * Math.abs(Math.sin(i * 137.61)),
      222 + 159 * Math.abs(Math.sin(i * 76.16)),
      1,
      1,
    )
  // From across campus, a whole stack fits on one face. Preserve the
  // height of each floor and the dark/bright rows without the jambs.
  for (const [j, start] of [0, 1].entries()) {
    const x = 327 + j * 77
    for (let i = start; i < floors.length; i++) {
      const top = 395 + (19.77 - floors[i] - 0.78) * 5.52
      fill('#c2ccc9', x, top, 64, 9)
      fill(i % 2 ? '#617e9b' : '#859faf', x + 3, top + 0.8, 58, 7.4)
    }
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  m.map = map
  return m
}

// All relief and window lights share one indexed draw. World coordinates
// allow the campus renderer to cull small groups of bays independently.
function skin() {
  const pos = [],
    colors = [],
    uv = [],
    indices = [],
    tint = new Color()
  function quad(paint, a, b, c, d, [x, y, w, h] = plain) {
    const first = pos.length / 3
    tint.setHex(paint)
    for (const p of [a, b, c, d]) {
      pos.push(...p)
      colors.push(tint.r, tint.g, tint.b)
    }
    uv.push(
      x / 512,
      1 - (y + h) / 512,
      (x + w) / 512,
      1 - (y + h) / 512,
      (x + w) / 512,
      1 - y / 512,
      x / 512,
      1 - y / 512,
    )
    indices.push(first, first + 1, first + 2, first, first + 2, first + 3)
  }
  function mesh() {
    const geo = new BufferGeometry()
    for (const [key, arr, n] of [
      ['position', pos, 3],
      ['color', colors, 3],
      ['uv', uv, 2],
    ])
      geo.setAttribute(key, new Float32BufferAttribute(arr, n))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const sheet = new Mesh(geo, (finish ??= material()))
    sheet.userData.staticPanels = true
    sheet.receiveShadow = true
    return sheet
  }
  return { quad, mesh }
}

const floors = [1.83, 5.81, 8.82, 11.83, 14.84, 17.85]
// Endpoints run left to right as seen from outside. Jambs span the
// storeys, leaving separate horizontal returns over and under each pane.
function elevation({ quad, far }, [x, z], [u, v]) {
  const length = Math.hypot(u - x, v - z),
    c = (u - x) / length,
    s = (v - z) / length
  function at(a, y, d) {
    return [x + c * a - s * d, y, z + s * a + c * d]
  }
  function wall(color, l, r, lo, hi, d, pattern) {
    quad(color, at(l, lo, d), at(r, lo, d), at(r, hi, d), at(l, hi, d), pattern)
  }
  function windows(centers, paint = pearl, skip = 0, w = 1.12, h = 1.55, tower = false) {
    const base = skip ? 4.33 : 0.03,
      top = 19.77,
      front = 0.14,
      glass = 0.033
    if (far) {
      far.quad(paint, at(0, base, 0.054), at(length, base, 0.054), at(length, top, 0.054), at(0, top, 0.054))
      for (const mid of centers) {
        const l = mid - w / 2,
          r = mid + w / 2
        far.quad(paint, at(l, base, 0.103), at(r, base, 0.103), at(r, top, 0.103), at(l, top, 0.103), [
          327 + 77 * skip,
          395,
          64,
          (top - base) * 5.52,
        ])
      }
    }
    let edge = 0
    for (const [j, mid] of centers.entries()) {
      const l = mid - w / 2,
        r = mid + w / 2
      wall(paint, edge, l, base, top, front)
      for (const a of [l, r])
        quad(shade, at(a, base, glass), at(a, base, front), at(a, top, front), at(a, top, glass))
      let bottom = base
      for (let k = skip; k < floors.length; k++) {
        const y = floors[k],
          lo = y - h / 2,
          hi = y + h / 2
        wall(paint, l, r, bottom, lo, front)
        wall(
          0xffffff,
          l,
          r,
          lo,
          hi,
          glass,
          tower ? grid : sash[(Math.round(x + z) + j * 2 + k * 5 + (k % 2) * j) % 3],
        )
        for (const t of [lo, hi]) {
          const depth = t === lo ? 0.19 : front
          quad(t === lo ? white : shade, at(l, t, glass), at(r, t, glass), at(r, t, depth), at(l, t, depth))
        }
        bottom = hi
      }
      wall(paint, l, r, bottom, top, front)
      edge = r
    }
    wall(paint, edge, length, base, top, front)
    for (const a of [0, length])
      quad(paint, at(a, base, 0), at(a, base, front), at(a, top, front), at(a, top, 0))
    quad(white, at(0, top, 0), at(length, top, 0), at(length, top, front), at(0, top, front))
    quad(white, at(0, base, 0), at(length, base, 0), at(length, base, front), at(0, base, front))
    wall(0xb3aaa0, 0, length, 19.69, 19.76, 0.155)
  }
  return { windows, wall, length }
}

function arcade(sheet) {
  const p = (u, d) => {
    const [x, z] = portal(u, d)
    return [x, 0.074, z]
  }
  sheet.quad(0xffffff, p(-10, 9.75), p(7.5, 9.75), p(7.5, -8.3), p(-10, -8.3), [331, 223, 158, 158])
  // Paired projections are staggered from one side of the opening to
  // the other. The narrow gap above each sign has a closer sash pair.
  for (const [middle, d, s] of [
    [0.4, 9.28, 1],
    [-2.71, -7.85, -1],
  ]) {
    for (const side of [-1, 1]) {
      const u = middle + side * 5.95
      elevation(sheet, portal(u - 4 * s, d), portal(u + 4 * s, d)).windows([2.05, 5.95], pearl, 1)
    }
    const beam = elevation(
      sheet,
      portal(middle - 6.7 * s, s === 1 ? 7.57 : -7.92),
      portal(middle + 6.7 * s, s === 1 ? 7.57 : -7.92),
    )
    beam.wall(0x9e7961, 0, 13.4, 3.76, 3.786, 0)
    beam.wall(white, 0, 13.4, 4.15, 4.31, 0)
    const gap = s === 1 ? 7.035 : -5.595
    elevation(sheet, portal(middle - 1.95 * s, gap), portal(middle + 1.95 * s, gap)).windows(
      [0.94, 2.96],
      sand,
      1,
    )
  }
  // Light reaches the outward faces of the piers from the two courts.
  // Their returns and the wall behind the east doors stay in shelter.
  elevation(sheet, portal(7.53, -5.69), portal(7.53, 7.08)).wall(0x6c584d, 0, 12.77, 0.07, 3.4, 0)
  for (const { posts, d } of rows)
    for (const u of posts) {
      const ring = [
        [-1, 1],
        [1, 1],
        [1, -1],
        [-1, -1],
      ].map(([a, b]) => portal(u + a * 0.44, d + 0.44 * b))
      for (let i = 0; i < 4; i++) {
        const outer = d > 0 ? 0 : 2
        const color = i === outer ? stone : i % 2 ? 0xa48772 : 0x735e51
        elevation(sheet, ring[i], ring[(i + 1) % 4]).wall(color, 0, 0.88, 0.06, 3.41, 0, courses)
      }
    }
}

function westBay(sheet) {
  const run = (x, z, end) => elevation(sheet, [x, z], [end, z])
  for (const [a, b, z] of [
    [1085.95, 1077.8, 847.6],
    [1097.7, 1089.7, 847.3],
    [1081.2, 1089.15, 864.55],
    [1093.1, 1101, 864.55],
  ])
    run(a, z, b).windows([2.13, 5.86])
  run(1089.7, 849.8, 1085.95).windows([0.92, 2.83], sand)
  run(1089.15, 862.4, 1093.1).windows([1, 2.95], sand, 1)
  run(1077.8, 849.9, 1070.8).windows([1.9, 5.4], sand)
  run(1076.1, 863.8, 1079.25).windows([1.58], stone, 1, 0.96, 1.45)
  run(1070.8, 862.4, 1076.1).windows([1.6, 4.1], sand, 1)
  elevation(sheet, [1068.25, 852.1], [1068.25, 860.2]).windows([2.06, 6.04], pearl)
  // Thin shadow returns beside the solids bring the light bay finish
  // around each pier. Keep the dark stair notches distinct.
  for (const [x, z, d] of [
    [1077.8, 847.6, 2.3],
    [1085.95, 847.6, 2.2],
    [1089.7, 847.3, 2.5],
    [1097.7, 847.3, 2.4],
    [1081.2, 862.4, 2.15],
    [1089.15, 862.4, 2.15],
    [1093.1, 862.4, 2.15],
    [1101, 862.4, 2.15],
  ]) {
    const left = [1077.8, 1089.7, 1081.2, 1093.1].includes(x)
    const outer = x + (left ? -0.03 : 0.03)
    elevation(sheet, [outer, z], [outer, z + d]).wall(pearl, 0, d, 0.04, 19.78, 0)
  }
  // Three wide, gridded banks wrap the dark curved study tower.
  for (let i = 0; i < 12; i += 4) {
    // Offset the chords to the tangent so the curved shell cannot
    // poke through the centres of the inset panes.
    const tangent = ([x, z]) => [x + (x - 1113.8) * 0.009, z + (z - 849.7) * 0.009]
    const n = elevation(sheet, tangent(drum[i + 4]), tangent(drum[i]))
    n.windows([n.length / 2], blue, 0, 2.22, 2.23, true)
  }
}

function returnBay(sheet) {
  const run = (a, b, d) => elevation(sheet, wing(a, d), wing(b, d))
  for (const a of [-14.4, -2.55]) run(a, a + 7.9, 7.72).windows([2.05, 5.85])
  run(-6.5, -2.55, 5.5).windows([1, 2.95], sand)
  run(5.4, 12.7, 5.5).windows([1.85, 5.42], sand)
  run(12.7, 7.55, -6.68).windows([1.48, 3.77], sand)
  run(4.4, -13.45, -10.65).windows([2, 5.6, 9, 12.38, 15.87])
  elevation(sheet, wing(4.4, -8.2), wing(4.4, -10.65)).wall(stone, 0, 2.45, 0.07, 19.72, 0.02)
  elevation(sheet, wing(15, 3.65), wing(15, -4.5)).windows([2.1, 6.05], pearl)
  run(7.55, 4.4, -8.2).windows([1.55], stone, 1, 0.96, 1.45)
}

function eastBay(sheet) {
  for (const x of [1136.7, 1148.45]) elevation(sheet, [x, 830.95], [x + 8.1, 830.95]).windows([2.1, 6])
  elevation(sheet, [1144.8, 828.7], [1148.45, 828.7]).windows([0.89, 2.75], sand)
  elevation(sheet, [1156.55, 828.7], [1164, 828.7]).windows([1.7, 5.43], sand, 1)
  elevation(sheet, [1166.15, 826.6], [1166.15, 818.4]).windows([2.05, 6.15])
  elevation(sheet, [1158.8, 814.8], [1155.7, 814.8]).windows([1.55], stone, 1, 0.96, 1.45)
  elevation(sheet, [1164, 816.4], [1158.8, 816.4]).windows([1.54, 3.76], sand)
  elevation(sheet, [1155.7, 812.8], [1129.25, 812.2]).windows([1.9, 5.63, 9.1, 12.5, 16.25, 19.7, 23.7])
  elevation(sheet, portal(14.5, -5.7), portal(7.55, -5.7)).windows([1.8, 5.16], sand)
}

export function elevations(root) {
  const sheet = skin()
  sheet.far = skin()
  arcade(sheet)
  westBay(sheet)
  returnBay(sheet)
  eastBay(sheet)
  const lod = new LOD()
  lod.position.set(1118, 9, 846)
  for (const [part, range] of [
    [sheet, 0],
    [sheet.far, 130],
  ]) {
    const layer = part.mesh()
    layer.position.copy(lod.position).negate()
    // Let LOD hide the group without overriding per-sheet frustum culling.
    lod.addLevel(new Group().add(layer), range, 0.06)
  }
  root.add(lod)
}

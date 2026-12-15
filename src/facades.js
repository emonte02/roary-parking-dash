import { frontage } from './architecture.js'
import * as T from 'three'
import { glazing, masonry } from './materials.js'
import { clearForProp } from './route.js'
import { labels } from './streets.js'
import photos from '../data/photos.json' with { type: 'json' }
import { box, cyl, mesh, group, label, white, navy } from './art.js'
// Control points on the source photos at the reference sizes in photos.json.
// Each quadrilateral runs clockwise from the upper left corner of the facade.
const corners = {
  SC: [365, 77, 1891, 77, 1881, 414, 365, 414],
  BBS: [41, 55, 138, 55, 138, 86, 41, 86],
  GC: [120, 22, 214, 15, 213, 109, 83, 113],
  PPFAM: [62, 58, 182, 51, 182, 105, 62, 103],
  WPAC: [56, 28, 142, 28, 142, 61, 56, 61],
  PBST: [36, 14, 178, 14, 178, 98, 36, 98],
}
const mats = new Map()
export function photo(p, code, x, y, z, w, h, angle = 0) {
  if (!corners[code]) return
  const [, , iw, ih] = photos[code],
    q = corners[code]
  if (!mats.has(code)) {
    const tex = new T.TextureLoader().load('/photos/' + code + '.webp')
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    mats.set(code, new T.MeshBasicMaterial({ map: tex }))
  }
  const geo = new T.PlaneGeometry(w, h, 10, 8),
    uv = geo.attributes.uv
  // Project each wall onto its original image plane via the four corner homography.
  const [a, b, c, d, e, f, g, h0] = q
  const D = (c - e) * (h0 - f) - (g - e) * (d - f)
  const u = ((a - c + e - g) * (h0 - f) - (b - d + f - h0) * (g - e)) / D
  const v = ((b - d + f - h0) * (c - e) - (a - c + e - g) * (d - f)) / D
  for (let i = 0; i < uv.count; i++) {
    const s = uv.getX(i),
      t = 1 - uv.getY(i),
      k = 1 + u * s + v * t
    uv.setXY(
      i,
      (a + ((1 + u) * c - a) * s + ((1 + v) * g - a) * t) / (k * iw),
      1 - (b + ((1 + u) * d - b) * s + ((1 + v) * h0 - b) * t) / (k * ih),
    )
  }
  const wall = mesh(p, geo, mats.get(code), x, y, z)
  wall.rotation.y = angle
  return wall
}
const storeys = {
  TDBC: 2,
  WPAC: 2,
  ACC: 2,
  TAM: 10,
  AS: 2,
  PH: 4,
  UH: 8,
  EH: 6,
  LH: 6,
  PVH: 6,
  INV1: 6,
  MANGO: 6,
  OE: 2,
  VH: 3,
  UA: 2,
  RDB: 4,
  SIPA: 6,
  SIPA2: 5,
  WC: 1,
  CP: 5,
  CBC: 3,
  BT: 2,
  NOAA: 1,
  OBCC: 4,
  SHC: 2,
  LC: 3,
  RH: 2,
  CFES: 2,
  MARC: 5,
  WRC: 3,
  ZEB: 4,
  SASC: 4,
}
const tan = new Set(['PVH', 'PH', 'EH', 'UH', 'LH', 'RH', 'RDB', 'ZEB', 'PCA', 'SASC'])
const low = new Set([
  'TWR',
  'SAAC',
  'W01',
  'W03',
  'AS',
  'DC',
  'W10',
  'W01C',
  'W10C',
  'W10A',
  'CCLC',
  'WSTC',
  'FIUS',
  'SC',
  'BBS',
  'FSB',
  'W9',
  'W7',
  'Annex',
])
// A long side can face a service drive or an internal court. Prefer the
// approach seen in the reference photos when it has room for the entrance.
const approaches = {
  LC: [848, 587],
  MANGO: [866, 493],
  SHC: [866, 652],
  SIPA: [914, 559],
  SIPA2: [889, 599],
  WRC: [737, 584],
}
const names = new Map(labels.map(([short, name]) => [short, name]))
// The photo and footprint codes predate Navigate's current SHC and SHSC labels.
names.set('SIPA2', 'SIPA II')
names.set('TDBC', names.get('SHC'))
names.set('SHC', names.get('SHSC'))
const stucco = {
  WPAC: 0xf9f3e0,
  RDB: 0xf3deb4,
  RH: 0xd69b55,
  MARC: 0xf9f6e9,
  AS: 0xf1efec,
  BT: 0xdecfae,
  CBC: 0xe7ddce,
  VH: 0xcdcbc6,
  RB: 0xe2d3b4,
  SHC: 0xeddaae,
  TDBC: 0xf8f4ed,
  LH: 0xdebf92,
  PVH: 0xe2d5bc,
  EH: 0xe7dfcf,
  PH: 0xe9e2d4,
  UH: 0xeee8dc,
  WRC: 0xe8e6dc,
  WC: 0xb1b8b9,
  PCA: 0xecebe3,
  'PCA-red': 0xbf4437,
  'PCA-yellow': 0xeb971a,
  OE: 0xadaaa3,
  CP: 0xebd9b5,
  LC: 0xc7c6be,
  '22A': 0xe0d0b3,
  ZEB: 0xd3a35d,
  UA: 0xe2cb98,
  ACC: 0xf1eee8,
  W01C: 0xf4f4ed,
  CCLC: 0xeeeeea,
  MANGO: 0xeae9df,
  SIPA: 0xeae4de,
  SIPA2: 0xe8e6dd,
  TWR: 0xece4d1,
  W7: 0xd5d4cc,
  W9: 0xf1ede3,
  FSB: 0xf4f5ef,
  DC: 0xe4c787,
  TAM: 0x93aaba,
}
function roofPlant(p, length, height) {
  // Set the penthouse back from the roof edge so it breaks the skyline.
  const w = Math.min(length * 0.45, 16)
  box(p, 0xb1b1a8, 0, height + 1.17, -4.6, w, 2.35, 5.9)
  box(p, 0xede9dd, 0, height + 2.42, -4.6, w + 0.6, 0.22, 6.45)
  for (let i = 0; i < 5; i++) box(p, 0x66727c, 0, height + 0.52 + i * 0.29, -1.59, w * 0.83, 0.16, 0.11)
  for (const side of [-1, 1]) cyl(p, 0xb3bdc1, side * w * 0.31, height + 2.71, -4.6, 1.12, 0.5)
}
function entrance(p, code, span, stone) {
  const w = Math.min(7.5, span - 0.5)
  box(p, 0x223c50, 0, 1.97, 0.59, w + 0.45, 3.94, 0.4)
  box(p, glazing, 0, 1.94, 0.83, w, 3.88, 0.19)
  for (let j = -2; j <= 2; j++)
    box(p, code === 'CP' ? 0xae3430 : 0xc2c6c5, (j * w) / 4, 1.95, 0.98, 0.1, 3.91, 0.11)
  box(p, white, 0, 2.92, 1, w, 0.085, 0.12)
  for (const s of [-1, 1]) {
    box(p, white, s * 0.18, 1.37, 1.14, 0.06, 0.83, 0.09)
    box(p, stone, s * (span / 2 - 0.8), 2, 2.45, 0.39, 4, 0.49)
    for (const k of [-1, 1]) box(p, 0xffecc1, k * span * 0.27, 3.91, 2.1, 0.42, 0.08, 0.42)
  }
  box(p, 0x867a6b, 0, 4.04, 1.69, span, 0.23, 3.97)
  box(p, white, 0, 4.26, 1.69, span + 0.28, 0.24, 4.2)
  box(p, 0x9f9789, 0, 0.09, 2.1, span, 0.17, 4.55)
  box(p, 0xd6d0c3, 0, 0.04, 2.3, span + 0.65, 0.08, 5.19)
}

const roofFinish = masonry(true)
// The west roof shapes follow the aerial image. W7 and W9 have
// shallow north-south ridges, while FSB has separate dark and light bays.
function westRoof(root, code, shell, height) {
  if (code === 'FSB') {
    for (const [x, z, width, depth] of [
      [679.6, 670.8, 8.62, 7.2],
      [680.05, 683.28, 9.8, 4.85],
      [678.36, 692.85, 6.56, 16.22],
    ]) {
      box(root, 0x444f62, x, height + 0.18, z, width, 0.36, depth)
      for (let i = 0.5; i < width; i += 0.66)
        box(root, 0x697181, x + i - width / 2, height + 0.38, z, 0.052, 0.055, depth)
    }
    for (const z of [677.9, 691.6, 697.87]) cyl(root, 0xdadbd9, 680.6, height + 0.36, z, 0.54, 0.72)
  }
  if (code !== 'W7' && code !== 'W9') return false
  shell.computeBoundingBox()
  const { min, max } = shell.boundingBox
  const span = max.x - min.x
  if (span < 16) return false
  const mid = min.x + span / 2
  const rise = (x) => 1.4 * (1 - (2 * Math.abs(x - mid)) / span)
  const pos = shell.attributes.position
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0.1) pos.setY(i, height + rise(pos.getX(i)))
  }
  shell.computeVertexNormals()
  const depth = max.z - min.z,
    center = min.z + depth / 2
  const pitch = Math.atan2(1.4, span / 2)
  for (const side of [-1, 1]) {
    const roof = group(root, mid + (side * span) / 4, height + 0.79, center)
    roof.rotation.z = -side * pitch
    box(roof, 0xd1d4d3, 0, 0, 0, span / 2 + 0.43, 0.23, depth + 0.62)
    if (code === 'W9') box(roof, 0x8c918e, side * span * 0.151, 0.13, 0, span * 0.2, 0.075, depth + 0.62)
    for (let i = 0.55; i < depth; i += 1.11)
      box(roof, 0xe2e4e2, 0, 0.183, i - depth / 2, span / 2 + 0.32, 0.05, 0.056)
  }
  box(root, white, mid, height + 1.69, center, 0.57, 0.21, depth + 0.76)
  if (code === 'W7') {
    for (const dz of [-6.67, 6.67]) box(root, 0xc7c9c7, mid, height + 1.95, center + dz, 0.72, 0.48, 3.26)
  }
  return true
}
export function building(root, code, rings, mainFaces) {
  // MARC's circular auditorium and the glazed neck below its tower are
  // modeled at their own heights in collegeDetails.
  if (code === 'MARC') rings = [rings[0].filter(([, z]) => z < 780)]
  const toVec = (ring) => ring.map(([x, z]) => new T.Vector2(x, -z))
  const shape = new T.Shape(toVec(rings[0]))
  shape.holes = rings.slice(1).map((r) => new T.Path(toVec(r)))
  // The two tiled volumes in the Cejas courtyard have their own footprints.
  // The two longer screened wings remain pale concrete.
  if (code === 'PCA') {
    const xs = rings[0].map(([x]) => x)
    const west = Math.min(...xs)
    if (Math.max(...xs) - west < 25) code = west < 1010 ? 'PCA-red' : 'PCA-yellow'
  }
  const warehouse = code === '22A'
  const floors = warehouse ? 2 : storeys[code] || (low.has(code) ? 1 : 3)
  const H = floors * 3.72 + 1.6,
    stone = stucco[code] ?? (tan.has(code) ? 0xe6c79e : 0xe6e1d5)
  const shell = new T.ExtrudeGeometry(shape, { depth: H, bevelEnabled: false })
  shell.rotateX(-Math.PI / 2)
  const pitched = westRoof(root, code, shell, H)
  // A separate roof finish keeps the stucco from wrapping over the top.
  const colors = []
  const normal = shell.getAttribute('normal')
  const roofColor = new T.Color(['W7', 'W9', 'FSB'].includes(code) ? 0xadb8bf : 0xc6c6c0)
  const wallColor = new T.Color(stone)
  for (let i = 0; i < normal.count; i++) {
    const tone = normal.getY(i) > 0.9 ? roofColor : wallColor
    colors.push(tone.r, tone.g, tone.b)
  }
  shell.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  mesh(root, shell, roofFinish, 0, 0, 0)
  const edges = []
  for (const ring of rings)
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i],
        [X, Z] = ring[(i + 1) % ring.length],
        len = Math.hypot(X - x, Z - z)
      if (len < 1.15) continue
      const p = group(root, (x + X) / 2, 0, (z + Z) / 2)
      p.rotation.y = Math.atan2(z - Z, X - x)
      if (!pitched) box(p, white, 0, H + 0.23, 0, len + 0.28, 0.5, 0.78)
      if (len > 4) edges.push({ p, len, outside: ring === rings[0] })
    }
  edges.sort((a, b) => b.outside - a.outside || b.len - a.len)
  if (
    edges[0]?.len > 25 &&
    floors >= 3 &&
    !['WPAC', 'OBCC', 'TAM', 'PPFAM', 'SASC', 'PCA', 'CBC'].includes(code)
  )
    roofPlant(edges[0].p, edges[0].len, H)
  if (code === 'TAM') {
    // The two wings have staggered silver panels over a continuous glass
    // ground floor. Keep the short end walls glazed right up to the parapet.
    for (const { p, len } of edges) {
      const bays = Math.max(2, Math.round(len / 2.78))
      const pitch = len / bays
      box(p, glazing, 0, 2.62, 0.12, len, 5.24, 0.27)
      box(p, 0xe8ebeb, 0, 5.24, 0.36, len, 0.23, 1.15)
      for (let j = 0; j < bays; j += 2) cyl(p, 0xeeeae1, (j + 0.5) * pitch - len / 2, 2.6, 0.66, 0.23, 5.2)
      for (let f = 1; f < floors; f++) {
        const y = 1.6 + (f + 0.5) * 3.72
        box(p, glazing, 0, y, 0.11, len, 3.72, 0.23)
        if (len < 10 || Math.abs(Math.sin(p.rotation.y)) > 0.8) continue
        for (let j = 0; j < bays; j++) {
          const dx = (((j + Math.floor((f + (j % 3)) / 3)) % 3) - 1) * 0.17
          box(
            p,
            j % 3 === 1 ? 0xd5dbdf : 0xe6e7e8,
            (j + 0.5) * pitch - len / 2 + dx,
            y,
            0.42,
            pitch * 0.68,
            3.72,
            0.55,
          )
        }
      }
      if (len > 20 && p.position.z > 970) {
        box(p, navy, 0, 4.71, 0.64, 12.2, 1.19, 0.66)
        label(p, 'TAMIAMI HALL', 0, 4.71, 1.01, 11.7, 1.16)
      }
    }
    return
  }

  const approach = approaches[code]
  function entryDistance({ p, len, outside }) {
    const dx = approach[0] - p.position.x,
      dz = approach[1] - p.position.z
    if (!outside || len <= 11 || dx * Math.sin(p.rotation.y) + dz * Math.cos(p.rotation.y) <= 0)
      return Infinity
    return Math.hypot(dx, dz)
  }
  if (approach) edges.sort((a, b) => entryDistance(a) - entryDistance(b))
  for (const [i, { p, len, outside }] of edges.entries()) {
    if (code === 'PPFAM') {
      if (len > 14) {
        box(p, glazing, 0, 1.75, 0.12, len, 3.5, 0.26)
        box(p, stone, 0, (H + 3.5) / 2, 0.84, len, H - 3.5, 2)
        box(p, 0x82786a, 0, 3.48, 0.84, len, 0.14, 1.98)
      }
      const depth = len > 14 ? 1.867 : 0.04
      for (let j = 1; j < len / 3.8; j++)
        box(p, 0xc2b8a4, j * 3.8 - len / 2, (H + 3.5) / 2, depth, 0.045, H - 3.5, 0.09)
      for (let j = 0; j < 5; j++) box(p, 0xc2b8a4, 0, 3.55 + j * 2.2, depth, len, 0.049, 0.09)
    } else if (code === 'FSB' || code === 'W7' || code === 'W9') {
      const roof = code === 'FSB' ? 0x475069 : 0xbcc5c9
      if (!pitched) box(p, roof, 0, H, 0.21, len + 0.4, 0.46, 0.97)
      if (len > 9) {
        box(p, 0x747e86, 0, 1.7, 0.14, 4.4, 3.4, 0.22)
        for (let j = 0; j < 7; j++) box(p, 0xacb4b6, 0, 0.3 + 0.44 * j, 0.26, 4.21, 0.38, 0.11)
        if (i < 2 && (pitched || code === 'FSB'))
          label(
            p,
            code + '  ·  ' + names.get(code).toUpperCase(),
            0,
            4.3,
            0.33,
            Math.min(len - 1, 10.7),
            1.01,
          )
      }
    } else frontage(p, code, len, floors, stone, i)
    if (
      !outside ||
      warehouse ||
      [
        'SC',
        'BBS',
        'FIUS',
        'FSB',
        'W7',
        'W9',
        'Annex',
        'PPFAM',
        'WPAC',
        'TWR',
        'OBCC',
        'WC',
        'W01',
        'W01C',
        'W03',
        'AS',
        'CCLC',
        'TDBC',
        'SASC',
        'PCA',
        'PCA-red',
        'PCA-yellow',
        'CBC',
        'MARC',
        'CP',
        'RH',
        'RB',
        'SAAC',
        'NOAA',
        'CFES',
        'W10C',
        'W10A',
        'W10',
      ].includes(code)
    )
      continue
    if (approach && entryDistance(edges[i]) > 33) continue
    if (i < 3 && len > 11 && !mainFaces.has(code)) {
      const span = Math.min(len - 1, 14)
      const clear = [-span / 2, 0, span / 2].every((k) => {
        const a = p.rotation.y
        return clearForProp(
          p.position.x + Math.cos(a) * k + Math.sin(a) * 3.9,
          p.position.z - Math.sin(a) * k + Math.cos(a) * 3.9,
          1,
        )
      })
      if (!clear) continue
      const entry = group(p, 0, 0, 0.46)
      entrance(entry, code, span, stone)

      const title = names.get(code) || code
      box(entry, navy, 0, 4.45, 3.76, span, 0.99, 0.19)
      label(entry, title.toUpperCase(), 0, 4.45, 3.875, span - 0.15, 0.93, 0, null)
      label(entry, code, span / 2 - 1.47, 2.53, 1.16, 1.92, 1.2, 0, '#08234a', '#ffd441')
      mainFaces.add(code)
    }
  }
}

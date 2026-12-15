import * as T from 'three'
import { box, cyl, group, mesh, combine } from '../../art.js'
import { face, mass, windowGrid } from '../../core-art.js'
import { ribbon } from '../../north-site.js'
import { glazing, sky } from '../../materials.js'
import { ASTRO, drumFoot, observatory, forecourt, ramp } from './plan.js'

const half = Math.PI / 2
const stone = 0xc8c6bf,
  precast = 0xd2d1cc,
  silver = 0xb4c1ca,
  graphite = 0x27333f
const joints = 0x87857e
const { x, z, radius, spring } = observatory

// A parallel opening between two half shells, with a rolling metal
// shutter parked over the back. Use common geometry for the dome ribs.
function dome(g) {
  const r = 3.68,
    slit = 1.01
  const drum = group(g, 0, spring, 0)
  const shell = new T.SphereGeometry(r, 32, 10, 0, Math.PI, 0, Math.acos(slit / r))
    .rotateX(-half)
    .rotateY(half)
  const seam = new T.TorusGeometry(Math.sqrt(r * r - slit * slit), 0.071, 4, 22, Math.PI)
  // Only the opening reveals the inside. Follow the slit with a recessed
  // half-cylinder instead of submitting a whole second dome.
  const inside = new T.CylinderGeometry(r - 0.39, r - 0.39, slit * 2.4, 22, 1, true, 0, Math.PI).rotateZ(half)
  mesh(drum, inside, 0x121d2b, 0, 0, 0)
  const metal = new T.MeshPhongMaterial({
    color: 0xe3e6e8,
    envMap: sky,
    combine: T.MixOperation,
    reflectivity: 0.27,
    specular: 0x99a9af,
    shininess: 44,
  })
  for (const s of [-1, 1]) {
    mesh(drum, shell, metal, 0, 0, 0).rotation.y = s === 1 ? 0 : Math.PI
    mesh(drum, seam, 0x8d9da9, s * slit, 0, 0).rotation.y = half
  }
  const hoops = group(drum)
  const ribs = new Map()
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16,
      c = Math.abs(Math.cos(a))
    if (c * r <= slit) continue
    const key = Math.round(c * 100)
    if (!ribs.has(key)) {
      // The visible crown of each rib is a narrow strip on the metal skin.
      const arc = Math.acos(slit / (r * c))
      const strip = new T.CylinderGeometry(r + 0.034, r + 0.034, 0.058, 11, 1, true, half - arc, arc)
      ribs.set(key, strip.rotateX(-half))
    }
    mesh(hoops, ribs.get(key), 0x8b9ba9, 0, 0, 0).rotation.y = a
  }
  combine(hoops)
  const cap = new T.CylinderGeometry(r + 0.04, r + 0.04, slit * 2, 21, 1, true, half, half).rotateZ(half)
  mesh(drum, cap, 0xbac5cd, 0, 0, 0)
  box(drum, graphite, 0, 0.028, r + 0.16, 2.18, 0.1, 1.03)
  for (const s of [-1, 1]) {
    box(drum, silver, s * 1.066, 0.07, r + 0.16, 0.05, 0.18, 1.06)
    box(drum, graphite, s * 0.7, -0.15, r + 0.16, 0.12, 0.16, 0.86)
  }
}

// One wrap keeps all three lines on the curve. Draw the offset dark
// relief under the raised lettering before the bright faces.
function inscription(t) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 360
  const ctx = canvas.getContext('2d')
  ctx.font = 'bold 92px Arial'
  ctx.textBaseline = 'middle'
  for (const [i, word] of ['Stocker', 'AstroScience', 'Center'].entries()) {
    const y = 62 + i * 110
    ctx.fillStyle = '#2b343e'
    ctx.fillText(word, 19, y + 13, 480)
    ctx.fillText(word, 16, y + 7, 480)
    ctx.fillStyle = '#fffdf3'
    ctx.fillText(word, 11, y, 480)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  mesh(
    t,
    new T.CylinderGeometry(radius + 0.057, radius + 0.057, 1.68, 16, 1, true, 0.114, 0.665),
    new T.MeshBasicMaterial({ map, alphaTest: 0.4 }),
    0,
    16.63,
    0,
  )
}

function concrete() {
  // Small deterministic aggregate, with the larger construction joints
  // modeled separately. Avoid an image fetch in the mobile build.
  const size = 128,
    pixels = new Uint8Array(size * size * 4)
  let seed = 38
  for (let i = 0; i < pixels.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const v = 214 + (seed >>> 27)
    pixels.set([v, v, v, 255], i)
  }
  const map = new T.DataTexture(pixels, size, size)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(6, 4)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipMapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return new T.MeshLambertMaterial({ color: 0xd8d6d2, map })
}

function tower(root) {
  const t = face(root, x, z)
  // These bands wrap a solid core. Disc caps would be inside the tower.
  const unit = new T.CylinderGeometry(1, 1, 1, 44, 1, true)
  const round = (color, y, r, h) => mesh(t, unit, color, 0, y, 0, r, h, r)
  mass(root, drumFoot, 0, 4.09, precast)
  const gap = Math.asin(0.118 / radius)
  const skin = new T.CylinderGeometry(radius, radius, spring - 4.09, 56, 1, true, gap, Math.PI * 2 - 2 * gap)
  mesh(t, skin, concrete(), 0, (4.09 + spring) / 2, 0)
  for (const [a, b] of [
    [4.09, 5.87],
    [10.15, 10.39],
    [14.56, 14.8],
    [17.56, spring],
  ])
    box(t, stone, 0, (a + b) / 2, 3.49, 0.245, b - a, 0.139)
  round(0xb2ada3, 4.08, 3.71, 0.12)
  round(0xe2dfd6, 4.18, 3.75, 0.13)
  // Each lift leaves two narrow joints and a reveal in the central slot.
  for (const y of [5.82, 10.28, 14.68, 17.62]) {
    round(joints, y - 0.1, 3.58, 0.042)
    round(joints, y + 0.085, 3.58, 0.036)
  }
  round(0x4c535b, spring - 0.12, 3.66, 0.2)
  round(silver, spring - 0.03, 3.73, 0.115)
  for (const [lo, hi] of [
    [5.87, 10.15],
    [10.39, 14.56],
    [14.8, 17.56],
  ]) {
    box(t, 0x162437, 0, (lo + hi) / 2, 3.436, 0.239, hi - lo, 0.055)
    for (const s of [-1, 1]) box(t, precast, 0.14 * s, (lo + hi) / 2, 3.515, 0.086, hi - lo, 0.273)
  }
  for (const y of [9.01, 13.27]) box(t, silver, 0, y, 3.614, 0.219, 0.118, 0.079)
  // Segmented seams and recessed tie holes on the poured drum.
  for (let i = -5; i <= 5; i++) {
    const a = (i * Math.PI) / 12
    const joint = face(t, 0, 0, a)
    if (i) box(joint, 0xb2b0ab, 0, 10.98, 3.553, 0.014, 13.45, 0.016)
    for (const y of [4.71, 5.46, 6.27, 8.19, 9.89, 10.74, 12.58, 14.2, 15.1, 17.19]) {
      if (i === 0) continue
      box(joint, joints, 0.17, y, 3.555, 0.038, 0.038, 0.013)
    }
  }
  inscription(t)
  // The rooftop observing deck has its own transom and metal door.
  const upper = face(t, 0, 0, Math.PI)
  box(upper, 0x505b62, 0, 15.42, 3.56, 1.47, 2.62, 0.105)
  box(upper, 0x83959a, 0, 15.32, 3.626, 1.27, 2.35, 0.056)
  box(upper, glazing, 0, 15.7, 3.666, 0.75, 0.97, 0.051)
  box(upper, silver, 0.47, 15.21, 3.745, 0.045, 0.42, 0.065)
  box(upper, graphite, 0, 16.78, 3.62, 1.53, 0.095, 0.28)
  box(upper, precast, 0, 14.18, 3.841, 1.55, 0.16, 0.81)
  // A flat glazed pair below a fixed dark transom within deep jambs.
  box(t, graphite, 0, 1.99, 2.874, 2.34, 3.18, 0.084)
  for (const s of [-1, 1]) {
    box(t, glazing, s * 0.525, 1.61, 2.947, 0.95, 2.14, 0.079)
    for (const d of [0.034, 1.065]) box(t, silver, s * d, 1.62, 3.005, 0.068, 2.32, 0.107)
    box(t, 0xf7f6ed, s * 0.134, 1.53, 3.107, 0.041, 0.43, 0.06)
    box(t, precast, s * 1.232, 2.01, 3.36, 0.079, 3.26, 0.08)
  }
  for (const y of [0.56, 2.74, 3.51]) box(t, silver, 0, y, 2.998, 2.17, 0.085, 0.11)
  box(t, 0xf2eddf, 0, 3.61, 3.17, 2.68, 0.119, 0.84)
  box(t, graphite, 1.48, 2.12, 3.26, 0.16, 0.26, 0.13)
  dome(t)
}

// The thin white blade on the dark west return is visible across the lawn.
function blade(root) {
  mass(root, ASTRO[2], 0, 14.39, stone)
  const panel = face(root, 1299.62, 408.51)
  box(panel, 0x29394a, 0, 7.37, 0.074, 2.53, 13.41, 0.138)
  for (const i of [-1, 1]) box(panel, precast, i * 1.25, 7.31, 0.19, 0.155, 14.62, 0.46)
  for (let i = 0; i < 15; i++)
    for (const side of [-1, 1]) box(panel, silver, side * 0.53, 1.2 + i * 0.87, 0.163, 0.053, 0.053, 0.071)
  const needle = new T.BufferGeometry()
  needle.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        -0.57, 4.21, 0.16, 0.23, 10.98, 0.16, -0.48, 6.74, 1.47, -0.48, 6.74, 1.47, 0.23, 10.98, 0.16, -0.29,
        4.61, 0.16, -0.29, 4.61, 0.16, -0.57, 4.21, 0.16, -0.48, 6.74, 1.47,
      ],
      3,
    ),
  )
  needle.computeVertexNormals()
  mesh(panel, needle, new T.MeshLambertMaterial({ color: 0xe8e9de, side: T.DoubleSide }), 0, 0, 0)
}

function hall(root) {
  mass(root, ASTRO[0], 0, 13.95, stone)
  mass(root, ASTRO[1], 0, 15.91, stone)
  const n = face(root, 1306.26, 396.35, Math.PI)
  for (const s of [-1, 1]) windowGrid(n, s * 3.69, 7.17, 0.038, 2.35, 11.58, 2, 6, silver)
  const stair = face(root, 1306.7, 390.15, Math.PI)
  windowGrid(stair, 0, 7.97, 0.04, 1.45, 13.93, 1, 7, graphite)
  box(root, precast, 1306.7, 15.99, 391.68, 4.52, 0.18, 3.46)
  for (const y of [3.6, 7.91, 12.34, 14.11]) {
    box(root, precast, 1306.52, y - 0.15, 394.74, 3.71, 0.3, 3.42)
    for (const s of [-1, 1]) {
      box(root, silver, 1306.52 + s * 1.78, y + 0.92, 394.75, 0.083, 0.105, 3.43)
      for (const j of [-1, 0, 1])
        box(root, silver, 1306.52 + s * 1.78, y + 0.436, 394.75 + j * 1.55, 0.055, 0.93, 0.065)
    }
  }
  for (const s of [-1, 1]) {
    const f = face(root, s === 1 ? 1311.65 : 1300.9, 405.5, s * half)
    box(f, glazing, 0, 8.13, 0.065, 14.84, 9.27, 0.138)
    for (let j = 0; j < 28; j++)
      box(f, 0x37444d, 0, 3.91 + j * 0.331, 0.28, 14.83, 0.09, 0.369).rotation.x = 0.29
    for (let j = -3; j <= 3; j++) box(f, 0x737879, j * 2.48, 8.17, 0.425, 0.103, 9.49, 0.147)
    for (const y of [3.49, 13.05]) box(f, precast, 0, y, 0.32, 15.24, 0.33, 0.93)
    for (const end of [-1, 1]) box(f, precast, end * 7.57, 7, 0.385, 0.27, 14, 0.84)
    for (const y of [4.17, 5.85, 10.27, 13.41])
      box(root, joints, 1306.27 + s * 4.398, y, 414.668, 1.98, 0.039, 0.055)
    box(root, 0xe2ded2, 1306.27 + s * 4.32, 4.18, 414.74, 2.34, 0.145, 0.28)
  }
  box(root, 0xa9abac, 1306.27, 14.02, 405.48, 10.75, 0.16, 18.25)
  for (const s of [-1, 1]) {
    box(root, precast, 1306.27 + s * 5.294, 14.33, 405.5, 0.17, 0.7, 18.32)
    for (const j of [0, 1, 2]) {
      const u = 1306.27 + s * 2.46,
        v = 400.18 + j * 4.37
      cyl(root, silver, u, 14.57, v, 0.172, 0.97)
      cyl(root, graphite, u, 15.062, v, 0.19, 0.069)
    }
  }
  blade(root)
}

function court(root, plant) {
  const { west, east, north, lip, rise, tread } = forecourt
  const surface = group(root)
  box(surface, precast, x, rise / 2, (north + lip) / 2, east - west, rise, lip - north)
  for (let i = 0; i < 3; i++) {
    const h = (rise * (3 - i)) / 4
    box(surface, precast, x, h / 2, lip + (i + 0.5) * tread, 2.36, h, tread + 0.002)
  }
  // Extrude a triangular section so both sides of the ramp meet grade.
  const span = ramp.end - ramp.start
  const section = new T.Shape()
  section.moveTo(0, 0)
  section.lineTo(span, 0)
  section.lineTo(span, rise)
  section.closePath()
  mesh(
    surface,
    new T.ExtrudeGeometry(section, { depth: ramp.width, bevelEnabled: false }),
    stone,
    ramp.start,
    0,
    ramp.z - ramp.width / 2,
  )
  // Only the common analytic grade in plan.js should raise a pedestrian.
  combine(surface)
  for (let i = -1; i <= 1; i++) box(root, 0xa5a298, x + i * 1.81, rise + 0.003, 419.42, 0.018, 0.007, 5.37)
  for (let i = 0; i < 3; i++)
    box(root, 0xb0a99f, x, rise + 0.004, 418.01 + i * 1.39, east - west, 0.008, 0.02)
  const path = 0xded6c8
  mass(
    root,
    ribbon(1.83, [
      [1294.99, 395.34],
      [1295.28, 397.37],
      [1297.15, 402.65],
      [1297.28, 407.7],
      [1294.75, 415.02],
      [1294.75, 422.03],
    ]),
    -0.038,
    0.013,
    path,
  )
  mass(
    root,
    ribbon(1.98, [
      [1294.88, 394.64],
      [1312.68, 394.64],
    ]),
    -0.034,
    0.019,
    path,
  )
  for (const [u, v, a, b] of [
    [1306.26, 425.66, 1.93, 4.97],
    [1313.09, 401.24, 1.91, 31.28],
    [1295.12, 421.19, 2.09, 1.79],
  ])
    box(root, path, u, 0, v, a, 0.047, b)
  for (const [u, v] of [
    [1301.1, 426.38],
    [1311.42, 423.15],
    [1294.32, 412.66],
  ]) {
    cyl(root, graphite, u, 2.07, v, 0.052, 4.14)
    cyl(root, silver, u, 4.26, v, 0.077, 0.24)
    cyl(root, 0xe3dfcf, u, 4.428, v, 0.48, 0.074)
    cyl(root, graphite, u, 4.48, v, 0.456, 0.044)
  }
  // The lawn axis from the south is framed by oaks, with the tower
  // visible between crowns. Keep both diagonal routes and the ramp open.
  for (const [u, v, h] of [
    [1299.1, 386.74, 10.4],
    [1310.4, 386.23, 8.6],
    [1317.8, 424.8, 10.9],
    [1295.4, 436.5, 9.55],
    [1318.9, 439.9, 10.7],
  ])
    plant(1, u, v, h)
  for (const u of [1302.35, 1309.96])
    for (let i = 0; i < 6; i++) plant(2, u + 0.23 * Math.cos(i), 422.85 + i * 0.57, 0.77)
}

export function stocker(root, plant) {
  hall(root)
  tower(root)
  court(root, plant)
}

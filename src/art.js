import { drawFiu } from './fiu.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { carLength, carWidth } from './vehicle.js'

export const navy = 0x092756,
  yellow = 0xffbb04,
  blue = 0x074fda,
  glass = 0x244763,
  white = 0xfff8eb,
  black = 0x111929
const mats = new Map(),
  textures = new Map()
const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 12, 8)
// Keep the twelve-sided silhouette and cap normals for every post and
// tire. A fan from the rim removes two triangles per flat end without
// changing the CylinderGeometry used for collision.
function cappedPipe() {
  const geo = new T.CylinderGeometry(1, 1, 1, 12)
  const [side, top, bottom] = geo.groups
  const original = geo.index.array
  const indices = Array.from(original.subarray(side.start, side.start + side.count))
  for (const cap of [top, bottom]) {
    const start = indices.length
    const rim = original[cap.start + (cap === top ? 0 : 1)]
    // Use each original perimeter edge in winding order, skipping
    // the two incident on the new fan origin.
    for (let i = cap.start + 3; i < cap.start + cap.count - 3; i += 3)
      indices.push(rim, original[i], original[i + 1])
    cap.start = start
    cap.count = indices.length - start
  }
  return geo.setIndex(indices)
}
const pipe = cappedPipe()
export const labelPanel = new T.PlaneGeometry()
const oceanPaint = new T.MeshLambertMaterial()
const basic = new T.MeshLambertMaterial({ vertexColors: true })
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
export function mesh(parent, geo, c, x, y, z, w = 1, h = 1, d = 1) {
  if (typeof c === 'number' && !mats.has(c)) mats.set(c, new T.MeshLambertMaterial({ color: c }))
  const m = new T.Mesh(geo, mats.get(c) || c)
  m.scale.set(w, h, d)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
export const box = (p, c, ...a) => mesh(p, cube, c, ...a)
export const oval = (p, c, ...a) => mesh(p, ball, c, ...a)
export const cyl = (p, c, x, y, z, r, h) => mesh(p, pipe, c, x, y, z, r, h, r)
export function rounded(p, c, x, y, z, w, h, d, r = 0.1) {
  return mesh(p, new RoundedBoxGeometry(w, h, d, 2, r), c, x, y, z)
}
export function label(p, str, x, y, z, w, h, angle = 0, bg = '#092756', fg = '#ffffff', family = 'Arial') {
  const key = [str, bg, fg, family, w / h].join(';')
  if (!textures.has(key)) {
    const canvas = document.createElement('canvas')
    const detail = h < 0.8 ? 0.5 : 1
    canvas.width = Math.round(Math.min(1024, (170 * w) / h) * detail)
    canvas.height = 170 * detail
    const g = canvas.getContext('2d')
    g.scale(1, detail)
    if (bg) {
      g.fillStyle = bg
      g.fillRect(0, 0, canvas.width, 170)
    }
    if (str === 'FIU' || String(str).startsWith('FIU ')) {
      // Transparent panels inherit the contrast of the requested lettering.
      const dark = bg ? new T.Color(bg).getHSL({}).l < 0.4 : new T.Color(fg).getHSL({}).l > 0.35
      g.scale(detail, 1)
      const width = canvas.width / detail
      if (str === 'FIU') drawFiu(g, width / 2, 85, width * 0.92, 150, dark)
      else {
        drawFiu(g, width * 0.2, 85, width * 0.34, 150, dark)
        g.fillStyle = fg
        g.font = '900 115px ' + family
        g.textBaseline = 'middle'
        g.textAlign = 'left'
        g.fillText(str.slice(4), width * 0.41, 91, width * 0.56)
      }
    } else {
      g.font = '900 125px ' + family
      g.textBaseline = 'middle'
      g.textAlign = 'center'
      g.fillStyle = fg
      g.fillText(str, canvas.width / 2, 93, canvas.width * 0.92)
    }
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    textures.set(key, new T.MeshBasicMaterial({ map: tex, alphaTest: 0.4 }))
  }
  const m = mesh(p, labelPanel, textures.get(key), x, y, z, w, h, 1)
  m.rotation.y = angle
  return m
}
// A campus block can be L-shaped or split by a street. The empty corners
// of its combined box make entire neighboring buildings render behind us.
// Bound the transformed corners of each individual instance at setup.
function fitBounds(batch) {
  batch.computeBoundingBox()
  const center = batch.boundingBox.getCenter(new T.Vector3())
  const corner = new T.Vector3(),
    transform = new T.Matrix4()
  const { min, max } = batch.geometry.boundingBox
  let radiusSq = 0
  for (let i = 0; i < batch.count; i++) {
    batch.getMatrixAt(i, transform)
    for (let j = 0; j < 8; j++) {
      corner.set(j & 1 ? min.x : max.x, j & 2 ? min.y : max.y, j & 4 ? min.z : max.z).applyMatrix4(transform)
      radiusSq = Math.max(radiusSq, corner.distanceToSquared(center))
    }
  }
  batch.boundingSphere = new T.Sphere(center, Math.sqrt(radiusSq))
}

// With opaque unit boxes the camera sees at most one face on each axis.
// Keep the complete index for shadows, survey rays and collisions. Group
// the positive faces first so only those need drawing in the color pass.
const solid = new T.BoxGeometry()
const indices = solid.index.array.slice()
for (const [i, face] of [0, 2, 4, 1, 3, 5].entries())
  solid.index.array.set(indices.subarray(face * 6, face * 6 + 6), i * 6)
function frontFaces() {
  solid.setDrawRange(0, 18)
}
function fullBox() {
  solid.setDrawRange(0, 36)
}
// Batch static shapes by geometry so buildings and props share draw calls.
export function batch(p, finish = oceanPaint, faces) {
  const byGeo = new Map()
  p.updateWorldMatrix(true, true)
  const inv = p.matrixWorld.clone().invert()
  p.traverse((o) => {
    if (!o.isMesh || o.material.map || o.material.transparent || o.isInstancedMesh) return
    const m = o.matrixWorld.elements
    const east = Math.floor(m[12] / 135),
      south = Math.floor(m[14] / 135)
    // Divide dense tiles at the walk between buildings. A camera looking
    // away from a facade can then discard its whole bank of windows.
    let slice = ''
    if (o.geometry === cube) {
      if (east === 10 && south === 0 && !o.material.envMap) {
        // Separate the SW 8th frontage from the garage behind it.
        slice = ':' + (m[14] >= 86 && Math.abs(m[10]) < 8 ? 'south' : 'north')
      } else if ((east === 8 && south === 2) || (east === 6 && south === 1)) {
        // CASE / VH and the north gate / Ziff.
        slice = ':' + Math.floor(m[14] / 67.5)
      } else if (!o.material.envMap) {
        if (east === 9 && south === 1) slice = ':' + Math.floor(m[12] / 67.5) // WC / AHC4
        if (east === 10 && south === 2) slice = ':' + Math.floor(m[14] / 67.5) // AHC3 / AHC2
      }
    }
    // Share the box/plane draws across the long open fields in the west.
    // Keep both sides of the softball stand and cages in one batch. The
    // aisle south of the tennis centre separates them from the soccer field.
    // The residence courtyards and lakes share these untextured
    // components too. Per-instance bounds still trim the far wings.
    // East of the lake, share the museum and concert-hall fixtures
    // across the short frontage that runs along the parking aisles.
    const arts = east >= 9 && east <= 10 && south >= 6 && south <= 7
    // One submission across the eastern apartments, chiller court and
    // Innovation drive. Individual parts keep their own frustum checks.
    const apartments = east >= 11 && east <= 12 && south >= 0 && south <= 3
    const pack = (east < 7 || (east < 9 && south >= 5) || arts || apartments) && !o.material.envMap && !slice
    const canal = east === 9 && south <= 0 && !o.material.envMap
    const row = east < 5 && m[14] < 470 ? 0 : Math.floor(south / 3)
    const key = canal
      ? 'canal:' + o.geometry.uuid
      : pack
        ? 'W:' +
          o.geometry.uuid +
          ':' +
          (apartments ? 'ua' : (arts ? 'arts' : Math.floor(east / 5)) + ':' + row)
        : (o.material.envMap ? o.material.uuid : '') + o.geometry.uuid + ':' + east + ':' + south + slice
    const items = byGeo.get(key) || []
    items.push(o)
    byGeo.set(key, items)
  })
  const solids = new Map()
  const flat = new Set(mats.values())
  for (const items of byGeo.values()) {
    const geo = items[0].geometry
    if (items.length < 2) {
      // Unique floor outlines and cut panels can't be instanced. Merge nearby
      // extrusions, preserving custom materials and the boxes and cylinders
      // that the walking index needs to see as individual obstacles.
      const m = items[0]
      if ((geo.type === 'ExtrudeGeometry' || geo.type === 'PlaneGeometry') && flat.has(m.material)) {
        const e = m.matrixWorld.elements
        const key = Math.floor(e[12] / 80) * 100 + Math.floor(e[14] / 80)
        if (!solids.has(key)) solids.set(key, [])
        solids.get(key).push(m)
      }
      continue
    }
    const material = items[0].material.envMap ? items[0].material : finish
    const opaque = faces && geo === cube && material === finish
    const batch = new T.InstancedMesh(opaque ? solid : geo, opaque ? faces : material, items.length)
    if (opaque) {
      batch.onBeforeRender = frontFaces
      batch.onAfterRender = fullBox
    }
    if (items.some((m) => m.userData.detailDistance))
      batch.userData.detailDistances = items.map((m) => m.userData.detailDistance)
    items.forEach((m, i) => {
      batch.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, m.matrixWorld))
      if (material === finish) batch.setColorAt(i, m.material.color)
      m.removeFromParent()
    })
    fitBounds(batch)
    p.add(batch)
  }
  for (const items of solids.values()) if (items.length > 1) mergeParts(p, items, inv, basic)
}
export function combine(p, material = basic) {
  const items = []
  p.updateWorldMatrix(true, true)
  p.traverse((o) => {
    if (o.isMesh && !o.material.map && !o.material.transparent) items.push(o)
  })
  if (items.length) return mergeParts(p, items, p.matrixWorld.clone().invert(), material)
}
// The main wings share a material but often only one is in view.
// Index the unshared triangle soup so fixedBatches can trim its draw.
export function combinePanels(root) {
  const panels = combine(root)
  const { geometry } = panels
  geometry.setIndex(Array.from({ length: geometry.attributes.position.count }, (_, i) => i))
  panels.userData.staticPanels = true
  return panels
}
// Keep attached, non-colliding facade parts together only where they
// are seen together. Use the transformed corner, since many profile
// vertices already have a world-space offset from their local origin.
export function combineZones(root, parts, zone) {
  const regions = new Map()
  root.updateWorldMatrix(true, true)
  const box = new T.Box3()
  const inverse = root.matrixWorld.clone().invert()
  for (const part of parts) {
    if (!part.geometry.boundingBox) part.geometry.computeBoundingBox()
    box.copy(part.geometry.boundingBox).applyMatrix4(part.matrixWorld).applyMatrix4(inverse)
    const key = zone(box.min.x, box.min.z)
    if (!regions.has(key)) regions.set(key, [])
    regions.get(key).push(part)
  }
  for (const region of regions.values()) mergeParts(root, region, inverse, basic)
}
function mergeParts(p, items, inv, material) {
  const parts = items.map((o) => {
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    const colors = new Float32Array(geo.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) o.material.color.toArray(colors, i)
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    return geo
  })
  const merged = new T.Mesh(mergeGeometries(parts), material)
  p.add(merged)
  for (const o of items) o.removeFromParent()
  return merged
}
export function roary(p, driver) {
  const r = group(p),
    fur = 0xce853b,
    tan = 0xffd894
  oval(r, navy, 0, 0.81, 0, 0.39, 0.48, 0.29)
  label(r, 'FIU', 0, 0.86, 0.285, 0.5, 0.225, 0, null, '#fff4c8')
  label(r, '12', 0, 0.88, -0.29, 0.38, 0.41, Math.PI, null)
  oval(r, fur, 0, 1.56, 0, 0.53, 0.55, 0.48)
  oval(r, tan, 0, 1.35, 0.27, 0.39, 0.34, 0.3)
  oval(r, black, 0, 1.35, 0.51, 0.27, 0.18, 0.07)
  oval(r, 0xfb6664, 0, 1.25, 0.55, 0.15, 0.07, 0.04)
  if (!driver) p.arms = []
  for (const s of [-1, 1]) {
    oval(r, fur, 0.36 * s, 1.92, 0, 0.19, 0.2, 0.1)
    oval(r, tan, 0.36 * s, 1.93, 0.05, 0.13, 0.14, 0.08)
    oval(r, white, 0.21 * s, 1.69, 0.402, 0.118, 0.128, 0.055)
    oval(r, black, 0.19 * s, 1.68, 0.45, 0.069, 0.078, 0.04)
    oval(r, white, 0.175 * s, 1.7, 0.48, 0.018, 0.02, 0.02)
    oval(r, white, 0.16 * s, 1.4, 0.575, 0.035, 0.086, 0.033)
    oval(r, tan, 0.123 * s, 1.535, 0.509, 0.18, 0.134, 0.132)
    if (driver) {
      oval(r, navy, s * 0.36, 0.96, 0.045, 0.16, 0.175, 0.2)
      oval(r, fur, s * 0.385, 0.85, 0.24, 0.13, 0.13, 0.22)
    } else {
      const arm = group(p, s * 0.36, 1, 0)
      oval(arm, navy, 0, -0.06, 0, 0.16, 0.185, 0.165)
      oval(arm, yellow, 0, -0.16, 0, 0.148, 0.045, 0.151)
      oval(arm, fur, s * 0.045, -0.28, 0.05, 0.115, 0.195, 0.125).rotation.x = -0.37
      oval(arm, tan, s * 0.047, -0.39, 0.14, 0.122, 0.125, 0.13)
      combine(arm)
      p.arms.push(arm)
    }
  }
  oval(r, black, 0, 1.606, 0.623, 0.13, 0.077, 0.06)
  if (!driver) {
    oval(r, navy, 0, 0.47, 0, 0.34, 0.19, 0.27)
    const legs = []
    for (const s of [-1, 1]) {
      const leg = group(p, s * 0.177, 0.45, 0)
      oval(leg, fur, 0, -0.16, 0, 0.125, 0.22, 0.14)
      oval(leg, white, 0, -0.35, 0.05, 0.16, 0.11, 0.22)
      combine(leg)
      legs.push(leg)
    }
    p.legs = legs
    oval(r, fur, 0, 0.53, -0.39, 0.07, 0.07, 0.38).rotation.x = 0.3
  }
  combine(r)
  return r
}
// Cross-sections describe a tapered sill, shoulder and rolled belt line.
// Lofting through each profile avoids vertical, square-ended body panels.
function loft(rings) {
  const points = [],
    indices = [],
    uv = []
  for (const [z, w, b, t] of rings) {
    const h = t - b
    for (const [x, y] of [
      [-0.8, 0],
      [-0.96, 0.16],
      [-1, 0.55],
      [-0.96, 0.82],
      [-0.86, 0.96],
      [-0.6, 1],
      [0.6, 1],
      [0.86, 0.96],
      [0.96, 0.82],
      [1, 0.55],
      [0.96, 0.16],
      [0.8, 0],
    ]) {
      points.push(x * w, b + h * y, z)
      uv.push(x, z)
    }
  }
  for (let j = 0; j < rings.length - 1; j++)
    for (let i = 0; i < 12; i++) {
      const a = 12 * j + i,
        b = 12 * j + ((i + 1) % 12)
      indices.push(a, a + 12, b, b, a + 12, b + 12)
    }
  const last = 12 * (rings.length - 1)
  for (let i = 1; i <= 10; i++) indices.push(0, i, i + 1, last, last + i + 1, last + i)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
const shell = loft([
  [-2.16, 0.81, 0.42, 0.85],
  [-2.05, 0.96, 0.31, 0.98],
  [-1.68, 1.01, 0.24, 1.01],
  [-0.8, 1, 0.23, 1.05],
  [0.8, 1, 0.23, 1.01],
  [1.56, 0.99, 0.26, 0.97],
  [1.98, 0.93, 0.3, 0.86],
  [2.16, 0.74, 0.39, 0.75],
])
const cabin = loft([
  [-1.69, 0.8, 0.85, 0.98],
  [-1.07, 0.86, 0.88, 1.43],
  [-0.77, 0.87, 0.88, 1.55],
  [0.34, 0.876, 0.9, 1.54],
  [0.63, 0.87, 0.91, 1.39],
  [1.24, 0.82, 0.92, 0.99],
])
const cabRoof = loft([
  [-1.06, 0.66, 1.42, 1.48],
  [-0.72, 0.76, 1.48, 1.6],
  [0.31, 0.76, 1.48, 1.59],
  [0.53, 0.68, 1.425, 1.48],
])
const sport = loft([
  [-2.29, 0.95, 0.42, 0.88],
  [-2.19, 1.11, 0.34, 1.08],
  [-1.7, 1.19, 0.29, 1.13],
  [-1.1, 1.18, 0.25, 1.1],
  [-0.4, 1.1, 0.24, 0.99],
  [0.5, 1.12, 0.23, 1.04],
  [1.36, 1.2, 0.24, 1.09],
  [1.79, 1.15, 0.29, 1.01],
  [2.1, 1.07, 0.29, 0.93],
  [2.32, 0.79, 0.36, 0.8],
])
export function convertible() {
  const p = new T.Group()
  rounded(p, black, 0, 0.39, 0, 2.04, 0.31, 4.25, 0.14)
  mesh(p, sport, blue, 0, 0, 0)
  rounded(p, blue, 0, 0.982, 1.39, 2.17, 0.27, 1.62, 0.12)
  rounded(p, blue, 0, 1, -1.61, 2, 0.25, 1.22, 0.12)
  rounded(p, black, 0, 1.024, -0.21, 1.92, 0.18, 1.74, 0.08)
  rounded(p, black, 0, 0.741, -2.243, 1.98, 0.33, 0.155, 0.077)
  rounded(p, blue, 0, 0.52, -2.189, 2.08, 0.168, 0.287, 0.082)
  rounded(p, black, 0, 0.347, -2.119, 2.05, 0.188, 0.276, 0.09)
  for (let i = -3; i <= 3; i++) box(p, 0x24314a, i * 0.158, 0.3, -2.24, 0.056, 0.146, 0.22)
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.095
    rounded(
      p,
      blue,
      1.83 * Math.sin(a),
      1.121 + 0.07 * Math.abs(a),
      -2.164 + 1.3 * (1 - Math.cos(a)),
      0.199,
      0.084,
      0.13,
      0.04,
    ).rotation.y = -a * 0.74
  }
  rounded(p, black, 0, 0.61, 2.265, 1.38, 0.38, 0.12, 0.05)
  for (let y = 0.48; y < 0.81; y += 0.065) box(p, 0x27354a, 0, y, 2.332, 1.31, 0.024, 0.02)
  label(p, 'ROARY', 0, 0.603, 2.35, 0.65, 0.234, 0, 'white', '#071f44')
  rounded(p, yellow, 0, 0.345, 2.23, 2.13, 0.051, 0.21, 0.022)
  for (const s of [-1, 1]) {
    rounded(p, black, s * 0.51, 1.215, -0.773, 0.68, 0.69, 0.25)
    rounded(p, 0x334360, s * 0.51, 1.56, -0.78, 0.48, 0.3, 0.23)
    box(p, yellow, s * 0.207, 1.14, -1.61, 0.307, 0.012, 1.05)
    box(p, yellow, s * 0.207, 1.118, 1.39, 0.307, 0.01, 1.46)
    box(p, yellow, s * 0.207, 0.975, 2.199, 0.307, 0.24, 0.022)
    box(p, yellow, s * 1.146, 0.495, 0, 0.038, 0.105, 2.09)
    box(p, blue, s * 0.969, 1.365, 0.573, 0.08, 0.82, 0.08).rotation.x = -0.51
    rounded(p, blue, s * 1.2, 1.135, 0.55, 0.31, 0.18, 0.19, 0.074)
    rounded(p, 0x9a0822, s * 0.696, 0.758, -2.317, 0.56, 0.164, 0.047, 0.02).rotation.z = s * 0.108
    for (const h of [0.715, 0.791])
      rounded(p, 0xff614d, s * 0.697, h, -2.346, 0.484, 0.035, 0.022, 0.009).rotation.z = s * 0.108
    rounded(p, 0xeaffff, s * 0.791, 0.875, 2.24, 0.508, 0.186, 0.09, 0.05)
    cyl(p, 0xb7c8d9, s * 0.81, 0.364, -2.234, 0.113, 0.25).rotation.x = Math.PI / 2
    for (const z of [-1.427, 1.427]) {
      cyl(p, black, s * 1.058, 0.449, z, 0.45, 0.292).rotation.z = Math.PI / 2
      cyl(p, 0x9baec4, s * 1.21, 0.449, z, 0.31, 0.024).rotation.z = Math.PI / 2
      cyl(p, black, s * 1.23, 0.449, z, 0.25, 0.024).rotation.z = Math.PI / 2
      for (let i = 0; i < 4; i++)
        box(p, 0xdce3ef, s * 1.25, 0.449, z, 0.02, 0.06, 0.56).rotation.x = i * 0.7854
      cyl(p, yellow, s * 1.27, 0.449, z, 0.096, 0.02).rotation.z = Math.PI / 2
    }
  }
  box(p, blue, 0, 1.705, 0.374, 2, 0.075, 0.091)
  box(
    p,
    new T.MeshBasicMaterial({ color: 0xaadaff, transparent: true, opacity: 0.38 }),
    0,
    1.36,
    0.58,
    1.92,
    0.78,
    0.034,
  ).rotation.x = -0.51
  label(p, 'ROARY', 0, 0.657, -2.34, 0.758, 0.265, Math.PI, 'white', '#071f44')
  for (const s of [-1, 1]) {
    oval(p, blue, s * 0.94, 0.91, -1.44, 0.26, 0.27, 0.73)
    oval(p, blue, s * 0.94, 0.89, 1.42, 0.26, 0.24, 0.75)
    oval(p, 0x182036, s * 0.804, 0.36, -2.264, 0.17, 0.128, 0.036)
    oval(p, black, s * 0.827, 0.367, -2.36, 0.082, 0.078, 0.033)
    oval(p, 0x1655c4, s * 0.95, 0.83, -0.1, 0.18, 0.186, 1)
  }
  combine(p)
  const body = p.children.find((o) => o.material === basic)
  body.material = new T.MeshPhongMaterial({ vertexColors: true, shininess: 45, specular: 0x8397b4 })
  const driver = group(p, 0.476, 0.583, -0.32)
  p.driver = driver
  p.brakeLamps = group(p)
  const red = new T.MeshBasicMaterial({ color: 0xff3821 })
  for (const side of [-1, 1])
    box(p.brakeLamps, red, 0.697 * side, 0.752, -2.358, 0.51, 0.127, 0.027).rotation.z = side * 0.108
  box(p.brakeLamps, red, 0, 1.128, -2.236, 0.69, 0.048, 0.031)
  roary(driver, true)
  // The original model spans 2.71 m at the mirrors and 4.743 m end to end.
  // Keep the wheels round and scale the seated mascot uniformly in world space.
  const across = carWidth / 2.71
  const along = carLength / 4.743
  p.scale.set(across, along, along)
  const seated = (0.96 * across) / along
  driver.scale.set(0.96, seated, seated)
  return p
}
// One shared, vertex-colored model for the white vehicles behind CSCS.
export function serviceVan(distant = false) {
  const p = new T.Group()
  const enamel = 0xeaece7,
    trim = 0x373e45
  if (distant) {
    box(p, enamel, 0, 0.76, 0, 1.93, 0.9, 4.62)
    box(p, enamel, 0, 1.64, -0.48, 1.89, 0.96, 3.62)
    box(p, glass, 0, 1.56, 1.48, 1.84, 0.87, 0.42).rotation.x = -0.38
    box(p, glass, 0, 1.56, -2.3, 1.54, 0.66, 0.04)
    combine(p)
    return p.children[0]
  }
  rounded(p, enamel, 0, 0.78, 0, 1.93, 0.85, 4.62, 0.14)
  rounded(p, enamel, 0, 1.52, -0.72, 1.89, 1.21, 3.14, 0.14)
  rounded(p, glass, 0, 1.56, 1.1, 1.83, 0.89, 0.95, 0.13)
  box(p, glass, 0, 1.56, 1.58, 1.76, 0.97, 0.1).rotation.x = -0.43
  rounded(p, enamel, 0, 2.016, 0.94, 1.85, 0.17, 1.04, 0.08)
  box(p, trim, 0, 0.93, 2.303, 1.01, 0.36, 0.04)
  box(p, trim, 0, 1.27, -2.297, 0.026, 1.49, 0.039)
  for (const s of [-1, 1]) {
    box(p, trim, 0, 0.52, 2.316 * s, 1.91, 0.22, 0.11)
    box(p, white, 0.707 * s, 0.98, 2.31, 0.33, 0.22, 0.044)
    box(p, trim, 1.017 * s, 1.48, 1.39, 0.17, 0.23, 0.13)
    box(p, 0xc72b23, 0.85 * s, 1.04, -2.285, 0.115, 0.57, 0.061)
    box(p, glass, 0.425 * s, 1.56, -2.292, 0.716, 0.66, 0.035)
    box(p, navy, 0.967 * s, 0.99, 1.1, 0.022, 0.19, 0.52)
    for (const z of [-1.47, 1.43]) {
      cyl(p, black, 0.93 * s, 0.385, z, 0.38, 0.23).rotation.z = Math.PI / 2
      cyl(p, 0xa7afae, 1.05 * s, 0.385, z, 0.223, 0.03).rotation.z = Math.PI / 2
    }
  }
  combine(p)
  return p.children[0]
}

// A flush twelve-sided face lies just outside the tire. Its perimeter
// follows the wheel exactly, avoiding 96 side triangles per parked sedan.
const hubcap = new T.CircleGeometry(0.238, 12)

export function sedan(parent, color, x = 0, z = 0, angle = 0) {
  const p = group(parent, x, 0, z)
  p.rotation.y = angle
  mesh(p, shell, color, 0, 0, 0)
  mesh(p, cabin, 0x22384c, 0, 0, 0)
  mesh(p, cabRoof, color, 0, 0, 0)
  box(p, 0xc2cfca, 0, 0.64, -2.17, 0.53, 0.19, 0.04)
  box(p, black, 0, 0.56, 2.12, 0.95, 0.24, 0.085)
  for (const s of [-1, 1]) {
    box(p, color, s * 0.856, 1.25, -0.29, 0.055, 0.54, 0.078)
    box(p, 0xff3125, 0.64 * s, 0.741, -2.16, 0.44, 0.14, 0.056)
    box(p, 0xfcfaff, 0.64 * s, 0.696, 2.154, 0.39, 0.127, 0.034)
    for (const f of [-1, 1]) {
      cyl(p, black, s * 0.96, 0.4, 1.36 * f, 0.398, 0.228).rotation.z = 1.571
      mesh(p, hubcap, 0xb5bec6, s * 1.078, 0.4, 1.36 * f).rotation.y = s * (Math.PI / 2)
    }
  }
  return p
}

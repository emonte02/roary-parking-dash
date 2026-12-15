import {
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  LOD,
  Mesh,
  Float32BufferAttribute,
  MeshLambertMaterial,
} from 'three'
import { batch, box, group } from '../../art.js'
import {
  at,
  origin,
  yaw,
  shoe,
  northPier,
  southPier,
  deck,
  soffit,
  stair,
  northTower,
  southTower,
  enclosure,
  bank,
} from './plan.js'

const cement = 0xb9b4a9,
  pale = 0xdad6c9,
  web = 0x626a70,
  flange = 0x404c55,
  frame = 0xd4dad9,
  timber = 0xab744c,
  scrim = 0x2b4649

function fence(root, ring, detail) {
  let [a, b] = ring.at(-1)
  for (const [x, z] of ring) {
    const length = Math.hypot(x - a, z - b)
    const panel = group(root, (x + a) / 2, 0, (z + b) / 2)
    panel.rotation.y = Math.atan2(b - z, x - a)
    box(panel, scrim, 0, 0.97, 0, length, 1.76, 0.07)
    // Keep a single collision box per panel. Thin posts and amber tape
    // sit just outside the fabric and disappear with the close details.
    const dx = (x - a) / length,
      dz = (z - b) / length
    const pt = (d, h, offset) => [a + d * dx - dz * offset, h, b + d * dz + dx * offset]
    function strip(color, d, w, h, u, offset) {
      detail(
        color,
        pt(d - w / 2, h, offset),
        pt(d + w / 2, h, offset),
        pt(d + w / 2, u, offset),
        pt(d - w / 2, u, offset),
      )
    }
    const out = ring === enclosure ? -1 : 1
    strip(0xa8b2ae, length / 2, length, 1.825, 1.9, out * 0.047)
    const count = Math.ceil(length / 3.6)
    for (let i = 0; i < count; i++) strip(0x9da69e, (i * length) / count, 0.073, 0, 1.98, out * 0.056)
    if (ring === enclosure && length > 8) {
      strip(0xecebd9, length / 2, 1.42, 1.09, 1.4, -0.072)
      for (const d of [-0.36, 0.36]) strip(0xf17c2a, length / 2 + d, 0.31, 1.09, 1.4, -0.087)
    }
    a = x
    b = z
  }
}

// A continuous plate girder on either side of the soffit. The narrow
// flanges and alternating light and dark planes are visible from SW 8.
function steelwork(p, portal, detail) {
  const start = northPier - 1.35,
    end = southPier + 1.1,
    length = end - start,
    center = (start + end) / 2
  box(p, cement, 0, deck - 0.17, center, 7.02, 0.34, length)
  box(p, flange, 0, 7.63, center, 5.4, 0.08, length)
  for (const side of [-1, 1]) {
    const x = side * 2.36
    box(p, web, x, 6.68, center, 0.16, 1.89, length)
    box(p, flange, x, soffit + 0.07, center, 0.68, 0.14, length)
    box(p, pale, side * 3.27, 8.31, center, 0.4, 0.62, length)
    box(p, timber, side * 3.31, 9.04, center, 0.105, 0.14, length)
    box(p, 0xc49768, side * 3.59, 7.86, center, 0.17, 0.32, length)
    box(p, frame, side * 3.1, 11.55, center, 0.22, 0.27, length)
  }
  // Erector photos show the chamfered portals and exposed central rail.
  box(p, frame, 0, 12.07, center, 0.17, 0.24, length)
  for (let i = 0; i <= 16; i++) {
    const z = start + 0.18 + (i * (length - 0.36)) / 16

    for (const side of [-1, 1]) {
      const point = (x, y, v) => {
        const [u, w] = at(side * x, v)
        return [u, y, w]
      }

      portal(
        frame,
        point(3.1, 8.55, z - 0.12),
        point(3.1, 11.54, z - 0.12),
        point(3.1, 11.54, z + 0.12),
        point(3.1, 8.55, z + 0.12),
      )
      portal(frame, point(2.98, 8.55, z), point(2.98, 11.54, z), point(3.22, 11.54, z), point(3.22, 8.55, z))

      portal(frame, point(3.1, 11.41, z), point(3.1, 11.69, z), point(1.9, 12.2, z), point(1.9, 11.94, z))
      detail(
        frame,
        point(3.1, 11.42, z - 0.11),
        point(3.1, 11.42, z + 0.11),
        point(1.9, 11.94, z + 0.11),
        point(1.9, 11.94, z - 0.11),
      )
      if (side > 0) {
        portal(frame, point(-1.9, 11.94, z), point(-1.9, 12.2, z), point(1.9, 12.2, z), point(1.9, 11.94, z))
        detail(
          frame,
          point(-1.9, 11.94, z - 0.11),
          point(-1.9, 11.94, z + 0.11),
          point(1.9, 11.94, z + 0.11),
          point(1.9, 11.94, z - 0.11),
        )
      }
      // A folded strip reads from below and along the road.
      if (i < 16)
        for (let j = 0; j < 3; j++) {
          const v = z + (j * (length - 0.36)) / 48
          detail(
            0x99a098,
            point(2.53, 6.17, v - 0.075),
            point(3.65, 7.78, v - 0.075),
            point(3.65, 7.78, v + 0.075),
            point(2.53, 6.17, v + 0.075),
          )
          detail(
            0x8a8d85,
            point(2.53, 6.17, v),
            point(3.65, 7.78, v),
            point(3.49, 7.78, v),
            point(2.53, 6.4, v),
          )
        }
      detail(web, point(2.42, 5.79, z), point(2.68, 5.79, z), point(2.68, 7.63, z), point(2.42, 7.63, z))
      detail(
        0xbd9063,
        point(3.33, 8.55, z - 0.065),
        point(3.33, 9.11, z - 0.065),
        point(3.33, 9.11, z + 0.065),
        point(3.33, 8.55, z + 0.065),
      )
      if (side > 0)
        detail(web, point(-2.3, 6, z), point(2.3, 6, z), point(2.3, 7.42, z), point(-2.3, 7.42, z))
    }
  }
}

function supports(p) {
  for (const z of [northPier, southPier]) {
    box(p, cement, 0, 2.55, z, 4.48, 5.1, 2.5)
    box(p, pale, 0, 5.32, z, 7, 0.66, 2.62)
    for (const s of [-1, 1]) box(p, cement, s * 2.42, 4.43, z, 1.24, 2.2, 2.48).rotation.z = -s * 0.56
  }
  box(p, cement, 0, 4.67, 0, shoe * 2, 1.96, 2.65)
  for (const side of [-1, 1]) {
    box(p, cement, side * shoe, 0.34, 0, 2.78, 0.68, 3.96)
    const leg = group(p, side * shoe, 0, 0)
    leg.rotation.x = -0.235
    leg.rotation.z = -side * 0.048
    box(leg, cement, 0, 4.96, 0, 2.18, 9.8, 2.6)
    box(leg, 0x50595b, 0, 20.8, 0, 1.26, 22.45, 1.56)
    for (const s of [-1, 1]) box(leg, 0x707879, 0, 20.8, s * 0.77, 1.39, 22.45, 0.11)
  }
  const tieHeight = 22
  box(p, 0x6a7171, 0, tieHeight, -tieHeight * Math.tan(0.235), 11.5, 0.48, 0.52)
}

function tower(root, [x, z], north, face, detail) {
  const p = group(root, x, 0, z)
  if (north) p.rotation.y = Math.PI / 2
  box(p, cement, 0, 6.44, 0, 3.7, 12.88, 8.1)
  box(p, pale, 0, 12.93, 0, 3.86, 0.22, 8.24)
  box(p, 0x858781, 0, 13.06, 0, 3.4, 0.09, 7.8)
  const point = (u, h, v) => (north ? [x + v, h, z - u] : [x + u, h, z + v])
  for (const side of [-1, 1]) {
    // Recessed, screened returns beneath exposed concrete lintels.
    for (const y of [3.46, 7.55, 11.6]) {
      const u = side * 1.864
      detail(0x928e83, point(u, y, -4), point(u, y, 4), point(u, y + 0.07, 4), point(u, y + 0.07, -4))
    }
    for (const v of [-3.82, 3.82]) {
      const u = side * 1.88
      detail(
        0xc9c4b9,
        point(u, 0, v - 0.14),
        point(u, 0, v + 0.14),
        point(u, 12.84, v + 0.14),
        point(u, 12.84, v - 0.14),
      )
    }
    function end(color, w, y, h, d, panel = face) {
      const v = side * d
      panel(color, point(-w, y, v), point(w, y, v), point(w, y + h, v), point(-w, y + h, v))
    }
    end(flange, 1.23, 5.32, 0.76, 4.07)
    for (const y of [0, deck]) {
      end(0x343a39, 1.27, y + 0.02, 2.88, 4.08)
      end(timber, 1.35, y + 0.92, 0.16, 4.15)
      end(0x918c80, 1.28, y + 2.76, 0.14, 4.12, detail)
    }
  }
}

function landings(root) {
  // The two towers are on opposite sides. The north flight returns west
  // in the narrow space between the apartment frontage and canal.
  box(root, cement, 1276.53, 7.49, 74.87, 3.86, 0.99, 6.46)
  box(root, cement, 1279, 7.47, 71.92, 1.7, 0.98, 1.12)
  box(root, cement, 1283.3, 7.49, -13.81, 14.2, 0.99, 3.95)
  box(root, cement, 1278.41, 7.49, -10.11, 4.42, 0.99, 3.64)
  box(root, pale, 1276.76, 0.05, 82.2, 5.75, 0.1, 10.4)
  box(root, pale, 1286.7, 0.05, -10.8, 11, 0.1, 7)
  box(root, pale, 1299.4, 0.06, 88.9, 8.3, 0.12, 2.65).rotation.y = 1.17
}

const finish = new MeshLambertMaterial({ vertexColors: true })
const trim = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide })

// Color batches keep the stairs in the skyline while culling small
// steel and timber details by distance and individual panel bounds.
function surfaces() {
  const vertices = [],
    colors = [],
    indices = []
  const tint = new Color()
  function quad(color, a, b, c, d) {
    const first = vertices.length / 3
    tint.setHex(color)
    for (const v of [a, b, c, d]) {
      vertices.push(...v)
      colors.push(tint.r, tint.g, tint.b)
    }
    indices.push(first, first + 1, first + 2, first, first + 2, first + 3)
  }
  function install(material) {
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    g.setAttribute('color', new Float32BufferAttribute(colors, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    const part = new Mesh(g, material)
    part.userData.staticPanels = true
    return part
  }
  return { quad, install }
}

function flights(root, quad) {
  const point = ([x, z], y) => [x, y, z]
  function build(path, curved) {
    const { quad: tread, install } = surfaces()
    const steps = 45
    let t = 0
    let last = 0,
      height = deck
    for (let i = 0; i < steps; i++) {
      // Two flat landings interrupt the concrete runs.
      const rest = i === 14 || i === 29
      const high = t + (rest ? 5 : 1) / (steps + 8)
      const y = deck * (1 - i / steps),
        next = deck * (1 - (i + 1) / steps)
      const a = path(t, -1),
        b = path(t, 1),
        c = path(high, 1),
        d = path(high, -1)
      tread(pale, point(a, y), point(d, y), point(c, y), point(b, y))
      if (!rest) tread(cement, point(d, y), point(d, next), point(c, next), point(c, y))
      // The continuous form sits just behind the tread noses. Keep the
      // two long rests flat even when individual steps go out of range.
      if (rest || i === 13 || i === 28 || i === 44 || (curved && i % 15 === 6)) {
        const edge = (u, side, h) => point(path(u, side), h)
        const top = (rest ? y : next) - 0.035
        quad(
          pale,
          edge(last, -1, height - 0.035),
          point(d, top),
          point(c, top),
          edge(last, 1, height - 0.035),
        )
        if (rest) quad(cement, point(d, y), point(d, next - 0.035), point(c, next - 0.035), point(c, y))
        quad(
          0x908c80,
          edge(last, -1, height - 0.72),
          edge(last, 1, height - 0.72),
          edge(high, 1, next - 0.72),
          edge(high, -1, next - 0.72),
        )
        for (const side of [-1, 1]) {
          const strip = (fn, color, bottom, top) => {
            const v = [
              edge(last, side, height + bottom),
              edge(high, side, next + bottom),
              edge(high, side, next + top),
              edge(last, side, height + top),
            ]
            if (side > 0) v.reverse()
            fn(color, ...v)
          }
          strip(quad, 0xb5afa0, -0.72, 0.26)
          strip(quad, timber, 1, 1.13)
          strip(tread, 0xbb8a60, 0.56, 0.67)
          quad(
            timber,
            edge(last, side, height + 0.14),
            edge(last, side, height + 1.13),
            edge(last + 0.006, side, height + 1.13),
            edge(last + 0.006, side, height + 0.14),
          )
        }
        last = high
        height = next
      }
      t = high
    }
    // Switch all treads on one flight together. The two near ranges do
    // not overlap, so the bridge needs at most one close stair draw.
    const [x, z] = path(0.5, 0)
    const detail = new LOD()
    detail.position.set(x, 4, z)
    const part = install(finish)
    part.position.copy(detail.position).negate()
    part.userData.distant = true
    part.receiveShadow = true
    detail.addLevel(new Group().add(part), 0)
    detail.addLevel(new Group(), 29, 0.05)
    root.add(detail)
  }
  build(stair, true)
  build((t, side) => [1276.3 - 16.6 * t, -12 + 3.42 * side], false)
}

// Beyond the intersection retain the two separate inclined cores, the
// long air gap under the bridge, both tower turns and the stair profiles.
// These broad faces have no collision. The boxes below stay in the index.
function silhouette() {
  const { quad, install } = surfaces()
  const pt = (x, h, z) => {
    const [a, b] = at(x, z)
    return [a, h, b]
  }
  const a = northPier - 1.35,
    b = southPier + 1.1
  quad(pale, pt(-3.5, 7.92, a), pt(3.5, 7.92, a), pt(3.5, 7.92, b), pt(-3.5, 7.92, b))
  for (const side of [-1, 1]) {
    const x = side * 3.1
    const band = (color, lower, upper) =>
      quad(color, pt(x, lower, a), pt(x, upper, a), pt(x, upper, b), pt(x, lower, b))
    band(web, soffit, 7.68)
    band(pale, 7.68, 8.6)
    band(frame, 11.4, 11.85)
    for (let i = 0; i <= 4; i++) {
      const z = a + ((b - a) * i) / 4
      quad(frame, pt(x, 8.6, z), pt(x, 11.6, z), pt(x, 11.6, z + 0.34), pt(x, 8.6, z + 0.34))
    }
    const u = side * shoe,
      v = side * 6.15
    quad(cement, pt(u, 0, -1.3), pt(u, 0, 1.3), pt(side * 5.1, 9, -1.1), pt(side * 5.1, 9, -3.4))
    quad(0x555e5e, pt(u - 1, 0, 0), pt(u + 1, 0, 0), pt(v + 0.72, 31.3, -7.5), pt(v - 0.72, 31.3, -7.5))
    quad(0x555e5e, pt(side * 5.1, 9, -3.4), pt(side * 5.1, 9, -1.1), pt(v, 31.3, -6.7), pt(v, 31.3, -8.2))
  }
  quad(web, pt(-5.8, 22, -5.25), pt(5.8, 22, -5.25), pt(5.8, 22.5, -5.25), pt(-5.8, 22.5, -5.25))
  quad(cement, pt(-shoe, 3.69, 0), pt(shoe, 3.69, 0), pt(shoe, soffit, 0), pt(-shoe, soffit, 0))
  for (const z of [southPier, northPier]) {
    quad(cement, pt(-2, 0, z), pt(2, 0, z), pt(2, soffit, z), pt(-2, soffit, z))
    quad(cement, pt(0, 0, z - 1.25), pt(0, 0, z + 1.25), pt(0, soffit, z + 1.25), pt(0, soffit, z - 1.25))
  }
  for (const [x, z] of [northTower, southTower]) {
    const w = z < 0 ? 4 : 1.85,
      d = z < 0 ? 1.85 : 4
    for (const side of [-1, 1]) {
      const u = x + side * w,
        v = z + side * d
      quad(cement, [u, 0, z - d], [u, 0, z + d], [u, 13, z + d], [u, 13, z - d])
      quad(cement, [x - w, 0, v], [x + w, 0, v], [x + w, 13, v], [x - w, 13, v])
    }
    quad(pale, [x - w, 13, z - d], [x - w, 13, z + d], [x + w, 13, z + d], [x + w, 13, z - d])
  }
  quad(pale, [1276, deck, -15.5], [1290, deck, -15.5], [1290, deck, -11.9], [1276, deck, -8.5])
  quad(pale, [1276, deck, -15.5], [1276, deck, -8.5], [1260, 0, -8.5], [1260, 0, -15.5])
  quad(pale, [1275, 7.98, 72], [1279, 7.98, 72], [1279, 7.98, 78], [1275, 7.98, 78])
  const edge = (t, side) => {
    const [x, z] = stair(t, side)
    return [x, (deck - 0.25) * (1 - t), z]
  }
  for (let i = 0; i < 4; i++)
    quad(pale, edge(i / 4, -1), edge(i / 4, 1), edge((i + 1) / 4, 1), edge((i + 1) / 4, -1))
  let [u, v] = enclosure.at(-1)
  for (const [x, z] of enclosure) {
    quad(scrim, [u, 0, v], [x, 0, z], [x, 1.85, z], [u, 1.85, v])
    u = x
    v = z
  }
  return install(trim)
}

export function streetBridge(root, _plant, exteriorFaces, exterior) {
  // Batch before adding to campus so the distance switch owns all boxes.
  // The walking index still reads the complete group at both distances.
  const near = new Group()
  const p = group(near, origin[0], 0, origin[1])
  p.rotation.y = yaw
  const close = surfaces(),
    portals = surfaces()
  supports(p)
  steelwork(p, portals.quad, close.quad)
  tower(near, southTower, false, portals.quad, close.quad)
  tower(near, northTower, true, portals.quad, close.quad)
  landings(near)
  fence(near, enclosure, close.quad)
  fence(near, bank, close.quad)
  fence(
    near,
    [
      [1258, -18],
      [1258, -3],
      [1294, -3],
      [1294, -18],
    ],
    close.quad,
  )
  batch(near, exterior, exteriorFaces)
  flights(near, portals.quad)
  const details = close.install(trim)
  details.userData.range = 28
  details.userData.distant = true
  details.receiveShadow = true
  near.add(portals.install(trim), details)
  const lod = new LOD()
  lod.position.set(1281, 7, 38)
  const far = new Group().add(silhouette())
  for (const layer of [near, far]) layer.position.copy(lod.position).negate()
  lod.addLevel(near, 0)
  lod.addLevel(far, 116, 0.04)
  root.add(lod)
}

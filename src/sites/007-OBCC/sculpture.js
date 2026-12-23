import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CircleGeometry,
  CylinderGeometry,
  DataTexture,
  DoubleSide,
  Float32BufferAttribute,
  LinearFilter,
  LOD,
  MeshPhongMaterial,
  RepeatWrapping,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { group, mesh } from '../../art.js'
import { sky } from '../../materials.js'
import levels from './bronze.json' with { type: 'json' }

// Original sculpt in three resolutions. Each little-endian vertex stores
// signed tenths of a millimetre (XYZ) and a baked patina/occlusion weight.
// The remainder is the indexed triangle list, with 16-bit vertex indices.
function body([count, data]) {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
  const values = new DataView(bytes.buffer)
  const tint = new Color(0x8e5e39)
  const points = [],
    colors = []
  for (let i = 0; i < count * 8; i += 8) {
    for (let j = 0; j < 6; j += 2) points.push(values.getInt16(i + j, true) / 10000)
    const light = values.getInt16(i + 6, true) / 160
    colors.push(tint.r * light ** 2, tint.g * light ** 2, tint.b * light ** 2)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(points, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  const indices = []
  for (let i = count * 8; i < bytes.length; i += 2) indices.push(values.getUint16(i, true))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// Local profile coordinates keep the tips of the claws on the ledges
// when the entire sculpture rotates to face the southeast walk.
const scale = 0.00535
const point = (x, y, z) => new Vector3(380 - x, 515 - y, -z).multiplyScalar(scale)
function finish(geo, color) {
  const rgb = new Color(color).toArray()
  const colors = []
  for (let i = 0; i < geo.attributes.position.count; i++) colors.push(...rgb)
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.deleteAttribute('uv')
  return geo
}

function casting(level) {
  const parts = [body(levels[level])]
  const dark = 0x311e18,
    gold = 0xd89b52,
    bronze = 0x835634
  function form(color, x, y, z, w, h, d, slant = 0) {
    const geo = new SphereGeometry(1, 5, 3)
    geo
      .scale(w * scale, h * scale, d * scale)
      .rotateZ(slant)
      .translate(...point(x, y, z).toArray())
    parts.push(finish(geo, color))
  }
  function curve(color, coords, radius, segments = 6, taper = 0) {
    const path = new CatmullRomCurve3(coords.map((a) => point(...a)))
    const sides = taper > 0.5 ? 4 : 5
    if (taper > 0.5) segments = 2
    const geo = new TubeGeometry(path, segments, radius * scale, sides)
    if (taper) {
      const pos = geo.attributes.position
      for (let i = 0; i <= segments; i++) {
        const center = path.getPointAt(i / segments)
        for (let j = i * (sides + 1); j < (i + 1) * (sides + 1); j++) {
          const v = new Vector3().fromBufferAttribute(pos, j).lerp(center, (taper * i) / segments)
          pos.setXYZ(j, v.x, v.y, v.z)
        }
      }
      geo.computeVertexNormals()
    }
    parts.push(finish(geo, color))
  }
  curve(
    bronze,
    [
      [500, 221, 0],
      [550, 239, 3],
      [590, 263, 7],
      [635, 314, 15],
      [669, 339, 21],
      [685, 339, 24],
      [689, 325, 25],
      [684, 312, 25],
    ],
    8,
    level === 2 ? 11 : 19,
    0.44,
  )
  if (level < 2) {
    form(bronze, 684, 312, 25, 5, 6, 5)
    form(dark, 141, 267, 0, 12, 26, 30, -0.22)
    form(0x714332, 120, 290, 0, 20, 5, 22)
    form(0x613c24, 62, 233, 0, 7, 9, 16)
    for (const s of [-1, 1]) {
      form(0x1c1411, 98, 213, s * 39, 12, 4.5, 10, -0.3)
      form(0x966230, 88, 212, s * 40, 3.5, 2.4, 3, -0.3)
      form(dark, 56, 230, s * 10, 3, 2, 4)
      form(dark, 181, 163, s * 78, 14, 6, 9, -0.5)
      curve(
        gold,
        [
          [84, 252, s * 24],
          [85, 265, s * 23],
          [90, 280, s * 22],
        ],
        7.3,
        6,
        0.95,
      )
      curve(
        0xb78448,
        [
          [118, 291, s * 19],
          [115, 284, s * 20],
          [114, 277, s * 20],
        ],
        3.5,
        4,
        0.92,
      )
      if (level === 0) for (let j = 0; j < 3; j++) form(0xb9864e, 87, 256, s * (3 + j * 6), 4, 5, 3)
    }
    if (level === 0)
      for (const [x, y, z] of [
        [309, 261, 89],
        [152, 321, -69],
        [598, 354, 54],
        [456, 327, -63],
      ]) {
        const hind = x > 420
        for (let i = 0; i < 4; i++) {
          const a = x - (hind ? 27 : 16) + Math.abs(i - 1.5) * 2,
            b = z + (i - 1.5) * (hind ? 9 : 12)
          curve(
            0xbe8646,
            [
              [a, y, b],
              [a - 4, y + 6, b],
              [a - 3, y + 14, b],
            ],
            3.7,
            4,
            0.9,
          )
        }
      }
  }
  const geo = mergeGeometries(parts)
  return geo
}

// Fractured rock, with separate near and far ridges supporting the
// staggered stance. The front edge projects over a narrower foot.
function outcrop() {
  const pts = [],
    faces = [],
    colors = []
  let seed = 7
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647 - 0.5
  }
  const ridges = [
    [122, 357, 355, 78],
    [151, 341, 333, 107],
    [191, 327, 329, 109],
    [248, 295, 313, 117],
    [293, 273, 308, 119],
    [333, 273, 300, 124],
    [385, 303, 317, 116],
    [452, 334, 334, 113],
    [509, 352, 346, 106],
    [561, 362, 359, 96],
    [604, 366, 372, 85],
    [641, 405, 404, 76],
    [682, 458, 459, 49],
  ]
  for (const [i, [x, y, back, w]] of ridges.entries()) {
    const end = i === 0 || i === ridges.length - 1
    const row = []
    for (const s of [-1, 1]) {
      const top = s > 0 ? y : back
      const side = [
        [x + rand() * 26, 518, w * 1.15],
        [x + rand() * 35, top * 0.25 + 385 + rand() * 34, w * 1.1],
        [x + rand() * 31, top * 0.58 + 215 + rand() * 37, w * 0.99],
        [x + rand() * 20, top + 33 + rand() * 21, w * 1.05],
        [x, top + rand() * 5, w * 0.82],
        [x, top - 3 + rand() * 5, w * 0.42],
      ]
      const half = side.map(([u, v, d], j) =>
        point(u + (i === 0 && j < 3 ? 24 : 0), Math.min(518, v), s * (d + rand() * 13)),
      )
      row.push(...(s === 1 ? half.reverse() : half))
    }
    const start = pts.length
    pts.push(...row)
    if (i)
      for (let j = 0; j < 11; j++) {
        const k = start + j
        faces.push([k - 12, k, k + 1], [k - 12, k + 1, k - 11])
      }
    if (end)
      for (let j = 0; j < 5; j++) {
        const a = start + j,
          b = start + 11 - j
        faces.push([a, a + 1, b], [b, a + 1, b - 1])
      }
  }
  const positions = []
  for (const tri of faces) {
    const c = new Color(0x61534d).multiplyScalar(1 + rand() * 0.64)
    for (const i of tri) {
      positions.push(...pts[i].toArray())
      colors.push(...c.toArray())
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return geo
}

// Fine casting grain on the cat and coarser, layered clefts in the rock.
function grain(shine) {
  const size = shine ? 64 : 128
  const pixels = new Uint8Array(size * size * 4)
  let seed = 3511
  for (let i = 0; i < size * size; i++) {
    seed = (seed * 16807) % 2147483647
    const x = (2 * Math.PI * (i % size)) / size,
      y = (2 * Math.PI * Math.floor(i / size)) / size
    const grit = seed / 2147483647
    const vein = Math.sin(
      4 * y +
        2 * Math.sin(3 * x + y) +
        1.1 * Math.sin(7 * x + 4 * y) +
        0.72 * Math.cos(13 * y - 9 * x) +
        0.7 * grit,
    )
    const value = shine ? 216 + grit * 22 + 14 * vein : 116 + grit * 46 + 86 * Math.pow(Math.abs(vein), 0.4)
    pixels.set([value, value, value, 255], 4 * i)
  }
  const map = new DataTexture(pixels, size, size)
  map.magFilter = map.minFilter = LinearFilter
  map.wrapS = map.wrapT = RepeatWrapping
  map.needsUpdate = true
  return map
}

function coordinates(geo) {
  const p = geo.attributes.position,
    uv = []
  for (let i = 0; i < p.count; i++)
    uv.push(p.getX(i) * 1.2 + p.getZ(i) * 0.8, p.getY(i) * 1.4 - p.getZ(i) * 0.6)
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  return geo
}

function surface(shine) {
  const map = grain(shine)
  const material = new MeshPhongMaterial({
    map,
    vertexColors: true,
    bumpMap: map,
    bumpScale: shine ? 0.0017 : 0.021,
    envMap: sky,
    reflectivity: shine ? 0.22 : 0.09,
    shininess: shine ? 26 : 9,
    specular: shine ? 0xe5b87b : 0x433b37,
    side: DoubleSide,
  })
  // Broad reflected sky above the plaza and narrow highlights on polished edges.
  if (shine)
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 r = reflect(-normalize(vViewPosition),normal);
      float band = smoothstep(-.05,.22,r.y);
      float glint = pow(max(0.,dot(r, normalize(vec3(-.34,.52,.7)))),9.);
      float rim = pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
      outgoingLight = outgoingLight*(.35+.55*band) + diffuseColor.rgb*(.88*glint+.49*rim+.12*band);
      outgoingLight += vec3(.12,.096,.073)*pow(band,3.)*max(0.,normal.y);
      outgoingLight *= .26 + .74 * smoothstep(.008, .064, diffuseColor.r);
      #include <opaque_fragment>
    `,
      )
    }
  return material
}

export function panther(root) {
  const base = group(root, 660, 0, 504.25)
  const drum = new CylinderGeometry(1, 1, 1, 40)
  const disc = (color, x, y, z, r, h) => mesh(base, drum, color, x, y, z, r, h, r)
  disc(0xb3a696, 0, 0.206, 0, 2.71, 0.345)
  disc(0xe6ded0, 0, 0.406, 0, 2.8, 0.105)
  const inset = new CircleGeometry(1, 40).rotateX(-Math.PI / 2)
  const lamp = new CircleGeometry(1, 10).rotateX(-Math.PI / 2)
  mesh(base, inset, 0xb2a698, 0, 0.459, 0, 2.19, 1, 2.19)
  mesh(base, inset, 0xdcd1c2, 0, 0.462, 0, 2.17, 1, 2.17)
  for (let i = 0; i < 6; i++) {
    const x = 1.94 * Math.cos((i * Math.PI) / 3),
      z = 1.94 * Math.sin((i * Math.PI) / 3)
    mesh(base, lamp, 0x82766a, x, 0.465, z, 0.113, 1, 0.113)
    mesh(base, lamp, 0x38363a, x, 0.469, z, 0.082, 1, 0.082)
  }
  const cat = group(base, 0, 0.464, 0)
  cat.rotation.y = -1.02
  const rock = outcrop()
  mesh(cat, coordinates(rock), surface(false), 0, 0, 0).name = 'Panther Plaza outcrop'
  const bronze = surface(true)
  const lod = new LOD()
  lod.name = 'Panther Plaza bronze'
  cat.add(lod)
  for (const [i, distance] of [0, 5.45, 13].entries()) {
    const geo = casting(i)
    lod.addLevel(mesh(cat, coordinates(geo), bronze, 0, 0, 0), distance, 0.08)
  }
}

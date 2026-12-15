import { BufferGeometry, Color, Float32BufferAttribute, Group, LOD, MeshLambertMaterial } from 'three'
import { mesh } from '../../art.js'
import {
  center,
  deck,
  distantFloors,
  doors,
  floors,
  ground,
  guards,
  halfLength as l,
  halfWidth as w,
  inset,
  opening,
  yaw,
} from './plan.js'

const finish = new MeshLambertMaterial({ vertexColors: true })
const skirt = 0xb0b4ae,
  wall = 0xe2e0d7,
  trim = 0xf6f5ef,
  shade = 0x686f70,
  roof = 0xdbe6ef,
  glass = 0x354f5f,
  leaf = 0x637988,
  concrete = 0xe0e2de,
  metal = 0xbac3c5
const eave = 3.53,
  ridge = 3.69,
  reach = w + 0.11,
  end = l + 0.11,
  head = eave - 0.1

// Stations increase toward the right as viewed from the outside. Narrow
// lights remain opaque. Only the two closed leaves reach the landing.
function elevation(face, at, half, lights, leaves, near) {
  function panel(tint, left, right, bottom, top, out = 0) {
    face(tint, at(left, bottom, out), at(right, bottom, out), at(right, top, out), at(left, top, out))
  }
  panel(skirt, -half, half, -0.055, deck)
  if (!near) panel(wall, -half, half, deck, head)
  let last = -half
  for (const u of [...lights, ...leaves].sort((a, b) => a - b)) {
    const door = leaves.includes(u)
    const span = door ? opening / 2 : 0.305,
      a = u - span,
      b = u + span,
      bottom = door ? deck : 1.76,
      top = door ? 2.91 : 2.8,
      back = door ? -inset : -0.068
    if (!near) {
      panel(door ? leaf : glass, a, b, bottom, top, 0.018)
      continue
    }
    panel(wall, last, a, deck, head)
    if (!door) panel(wall, a, b, deck, bottom)
    panel(wall, a, b, top, head)
    last = b
    face(shade, at(a, bottom, 0), at(a, bottom, back), at(a, top, back), at(a, top, 0))
    face(skirt, at(b, bottom, back), at(b, bottom, 0), at(b, top, 0), at(b, top, back))
    face(shade, at(a, top, 0), at(a, top, back), at(b, top, back), at(b, top, 0))
    const sill = door ? 0 : 0.055
    face(trim, at(a, bottom, sill), at(b, bottom, sill), at(b, bottom, back), at(a, bottom, back))
    panel(trim, a - 0.053, a, bottom, top, 0.012)
    panel(trim, b, b + 0.053, bottom, top, 0.012)
    panel(trim, a - 0.057, b + 0.057, top, top + 0.065, 0.02)
    panel(shade, a - 0.057, b + 0.057, top + 0.065, top + 0.082, 0.008)
    if (door) {
      panel(0x374756, a, b, bottom, top, back)
      panel(leaf, a + 0.025, b - 0.025, bottom + 0.025, top - 0.022, back + 0.006)
      panel(metal, a + 0.045, b - 0.045, bottom + 0.035, bottom + 0.235, back + 0.016)
      panel(0x435158, a + 0.08, a + 0.163, 1.65, 1.87, back + 0.016)
      panel(trim, a + 0.108, a + 0.244, 1.748, 1.785, -0.014)
      panel(shade, u - 0.225, u + 0.225, 3.02, 3.14, 0.026)
      panel(0xffefc8, u - 0.175, u + 0.175, 3.037, 3.115, 0.048)
    } else {
      panel(glass, a, b, bottom, top, back)
      panel(0x617e8a, a + 0.025, b - 0.025, 2.28, top - 0.035, back + 0.006)
      panel(trim, a, b, 2.255, 2.293, back + 0.019)
      panel(skirt, a - 0.04, b + 0.04, bottom - 0.053, bottom, 0.054)
      panel(shade, a - 0.035, b + 0.035, bottom - 0.077, bottom - 0.053, 0.01)
    }
  }
  if (!near) return
  panel(wall, last, half, deck, head)
  // Folded corners, skirt cap, shadow under the drip edge and sparse
  // standing joints break the otherwise long pale runs at walking scale.
  panel(shade, -half, half, head - 0.059, head, 0.006)
  panel(shade, -half, half, deck - 0.079, deck - 0.036, 0.014)
  panel(trim, -half, half, deck - 0.036, deck, 0.023)
  for (const u of [-half, half - 0.083]) panel(trim, u, u + 0.083, 0.02, head, 0.02)
  for (let u = -half + 1.21; u < half - 0.35; u += 1.21) {
    panel(0x858c86, u - 0.011, u + 0.011, 0.01, deck - 0.08, 0.008)
    if (lights.some((q) => Math.abs(q - u) < 0.4) || leaves.some((q) => Math.abs(q - u) < 0.6)) continue
    panel(0xbbbcb4, u - 0.018, u, deck, head - 0.06, 0.008)
    panel(trim, u, u + 0.018, deck, head - 0.06, 0.012)
  }
}

function shell(face, near) {
  for (const s of [-1, 1]) {
    const x = s * reach,
      z = s * end
    const top = [
      [0, ridge, -z],
      [0, ridge, z],
      [x, eave, z],
      [x, eave, -z],
    ]
    const soffit = top.map(([u, y, v]) => [u, y - 0.115, v])
    face(roof, ...top)
    if (near) face(shade, ...soffit.toReversed())
    for (let i = 1; i < 4; i++) {
      const j = (i + 1) % 4
      face(trim, soffit[i], soffit[j], top[j], top[i])
    }
    const short = (u, y, out = 0) => [s * u, y, s * (l + out)]
    face(wall, short(-w, head), short(w, head), short(0, ridge - 0.115))
    elevation(face, short, w, s > 0 ? [0] : [], [], near)
    const long = (u, y, out = 0) => [s * (w + out), y, -s * u]
    if (s > 0)
      elevation(
        face,
        long,
        l,
        [-2.52, 5.33],
        doors.map((z) => -z),
        near,
      )
    else elevation(face, long, l, [-5.33, -1.98, 5.7], [], near)
  }
}

function paving(face) {
  // The apron narrows into the oblique end of the south walk. Leave the
  // garage-side path, parking stripes and the east aisle to the shared site.
  const p = (x, z, y = 0.038) => [x, y, z]
  face(concrete, p(1.64, -0.84), p(1.64, 8.15), p(5.31, 8.15), p(5.31, -0.84))
  face(concrete, p(1.64, 8.15), p(0.61, 10.53), p(4.56, 10.53), p(5.31, 8.15))
  face(concrete, p(0.61, 10.53), p(-1.95, 12.87, -0.008), p(-0.49, 13.58, -0.008), p(2.14, 10.53))
}

function approaches(face, barriers, near) {
  for (const [a, b, n, f, h, k] of near ? floors : distantFloors) {
    const top = [
      [a, h, n],
      [a, k, f],
      [b, k, f],
      [b, h, n],
    ]
    face(metal, ...top)
    for (let i = 0; i < 4; i++) {
      const p = top[i],
        q = top[(i + 1) % 4]
      // A run butts into the turn or a landing. Keep the exposed
      // north ends of the turn and the separate southern platform.
      if (i === 0 && a === w) continue
      if (i === 3 && n !== floors[0][2] && !(a === w && n > 0)) continue
      face(shade, [p[0], -0.04, p[2]], [q[0], -0.04, q[2]], q, p)
    }
  }
  for (const [x, z, X, Z, h, k] of guards) {
    const length = Math.hypot(X - x, Z - z)
    const dx = ((z - Z) * 0.031) / length,
      dz = ((X - x) * 0.031) / length
    const p = (t, y, side = 0) => [
      x + (X - x) * t + side * dx,
      h + (k - h) * t + y,
      z + (Z - z) * t + side * dz,
    ]
    if (!near) {
      // A thin two-sided profile keeps the raised turn and sloping rails
      // visible from the road. Omit the short stair rails at this distance.
      if (length < 3 && z > -l) continue
      function strip(start, stop, low, high) {
        const corners = [p(start, low), p(stop, low), p(stop, high), p(start, high)]
        face(metal, ...corners)
        face(metal, ...corners.toReversed())
      }
      strip(0, 1, 0.93, 1.02)
      if (length >= 3) {
        strip(0, 0.09 / length, 0, 0.93)
        strip(1 - 0.09 / length, 1, 0, 0.93)
      }
      continue
    }
    const [a, b] = ground(x, z),
      [c, d] = ground(X, Z)
    barriers.push([(a + c) / 2, (b + d) / 2, length, Math.atan2(b - d, c - a), 0, Math.max(h, k) + 1.02])
    function bar(start, stop, low, high, color) {
      const top = [p(start, high, 1), p(stop, high, 1), p(stop, high, -1), p(start, high, -1)]
      const bottom = [p(start, low, 1), p(stop, low, 1), p(stop, low, -1), p(start, low, -1)]
      face(trim, ...top)
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4
        face(color, bottom[i], bottom[j], top[j], top[i])
      }
    }
    bar(0, 1, 0.96, 1.02, metal)
    bar(0, 1, 0.43, 0.47, metal)
    const count = Math.ceil(length / 1.79),
      t = 0.031 / length
    for (let i = 0; i <= count; i++) {
      const mid = t + ((1 - 2 * t) * i) / count
      bar(mid - t, mid + t, -0.045, 0.96, metal)
    }
  }
}

function envelope(near) {
  const positions = [],
    colors = [],
    indices = [],
    barriers = [],
    tint = new Color()
  function face(color, ...points) {
    const i = positions.length / 3
    tint.setHex(color)
    for (const p of points) {
      positions.push(...p)
      colors.push(tint.r, tint.g, tint.b)
    }
    indices.push(i, i + 1, i + 2)
    if (points.length === 4) indices.push(i, i + 2, i + 3)
  }
  shell(face, near)
  paving(face)
  approaches(face, barriers, near)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const layer = new Group()
  const body = mesh(layer, geometry, finish, 0, 0, 0)
  body.userData.staticPanels = true
  body.receiveShadow = body.castShadow = true
  layer.visible = near
  if (near) body.userData.barriers = barriers
  else body.raycast = () => {}
  return layer
}

export function empowerment(root, plant) {
  const lod = new LOD()
  lod.position.set(center[0], 0, center[1])
  lod.rotation.y = yaw
  lod.addLevel(envelope(true), 0)
  lod.addLevel(envelope(false), 55, 0.08)
  root.add(lod)
  // Leave the paved spur through the trees west of the module clear.
  plant(1, 1484.65, 181.48, 6.4)
  plant(1, 1478.75, 197.34, 6.1)
}

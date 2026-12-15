import { BufferGeometry, Color, Float32BufferAttribute, Group, LOD } from 'three'
import { box, mesh } from '../../art.js'
import { finish, grille, lap, leaf, plate, sash, skirt } from './finish.js'
import { approaches } from './approaches.js'
import { deck, east, front, halfDoor, inset, north, rear, south, units, west } from './plan.js'

const center = (east + west) / 2,
  middle = (north + south) / 2
const reach = 3.91,
  ridge = 4,
  eave = 3.62,
  fascia = 0.14
const siding = 0xe3e3d9,
  trim = 0xf4f3ea,
  shadow = 0x536165,
  base = 0xadafa5,
  white = 0xffffff,
  head = ridge - fascia - ((ridge - eave) * (east - center)) / reach

// Stations increase to the right as seen from outside. Cut the siding
// around the sashes, so the jambs and threshold have real depth.
function elevation(face, at, l, r, windows, door, close) {
  function panel(color, a, b, low, high, out = 0, uv) {
    face(color, [at(a, low, out), at(b, low, out), at(b, high, out), at(a, high, out)], uv)
  }
  function wall(a, b, low = deck, high = head) {
    panel(siding, a, b, low, high, 0, lap(low, high))
  }
  panel(base, l, r, -0.06, deck, 0, skirt(r - l))
  if (!close) wall(l, r)
  let start = l
  const openings = door ? [...windows, door].sort((a, b) => a - b) : windows
  for (const u of openings) {
    const entry = u === door,
      half = entry ? halfDoor : 0.34,
      bottom = entry ? deck : 1.64,
      top = entry ? 3.01 : 2.8,
      depth = entry ? -inset : -0.073
    const a = u - half,
      b = u + half
    panel(white, a, b, bottom, top, close ? depth : 0.016, entry ? leaf : sash)
    if (!close) continue
    wall(start, a)
    if (!entry) wall(a, b, deck, bottom)
    wall(a, b, top, head)
    start = b
    const lip = entry ? 0.04 : 0
    face(shadow, [at(a, bottom, lip), at(a, bottom, depth), at(a, top, depth), at(a, top, lip)])
    face(base, [at(b, bottom, depth), at(b, bottom, lip), at(b, top, lip), at(b, top, depth)])
    face(shadow, [at(a, top, lip), at(a, top, depth), at(b, top, depth), at(b, top, lip)])
    face(trim, [at(a, bottom, depth), at(a, bottom, 0.04), at(b, bottom, 0.04), at(b, bottom, depth)])
    // The sash already carries a trim band. Only doors need projecting jambs.
    if (entry) {
      panel(trim, a - 0.055, a, bottom, top, lip)
      panel(trim, b, b + 0.055, bottom, top, lip)
      panel(trim, a - 0.055, b + 0.055, top, top + 0.066, lip)
    }
    panel(base, a - 0.055, b + 0.055, bottom - 0.05, bottom, 0.04)
  }
  if (close) {
    wall(start, r)
    panel(trim, l, l + 0.09, deck, head, 0.012)
    panel(trim, r - 0.09, r, deck, head, 0.012)
    panel(shadow, l, r, deck - 0.04, deck, 0.01)
    panel(trim, l, r, deck, deck + 0.04, 0.012)
    panel(0x989f95, l, r, head - 0.075, head, 0.009)
  }
  if (door === -front) {
    panel(white, door - 0.75, door + 0.75, 3.09, 3.46, 0.065, plate)
  }
}

function trailer(face, close) {
  const a = 348.94,
    b = 361.56
  elevation(face, (u, y, d = 0) => [east + d, y, -u], -south, -north, [-b, -352.64, -a], -front, close)
  elevation(face, (u, y, d = 0) => [west - d, y, u], north, south, [a, b], rear, close)
  elevation(face, (u, y, d = 0) => [u, y, south + d], west, east, units, null, close)
  elevation(face, (u, y, d = 0) => [-u, y, north - d], -east, -west, [], null, close)

  // The two projections on the short north wall interrupt the skirt.
  for (const x of units) {
    const l = x - 0.51,
      r = x + 0.51,
      z = north - 0.53
    const top = 3.24
    face(base, [
      [r, 0, z],
      [l, 0, z],
      [l, top, z],
      [r, top, z],
    ])
    face(trim, [
      [l, top, z],
      [l, top, north],
      [r, top, north],
      [r, top, z],
    ])
    for (const [u, v, w] of [
      [l, z, north],
      [r, north, z],
    ])
      face(base, [
        [u, 0, v],
        [u, 0, w],
        [u, top, w],
        [u, top, v],
      ])
    for (const [low, high] of [
      [0.54, 0.98],
      [1.99, 3.08],
    ])
      face(
        white,
        [
          [r - 0.07, low, z - 0.01],
          [l + 0.07, low, z - 0.01],
          [l + 0.07, high, z - 0.01],
          [r - 0.07, high, z - 0.01],
        ],
        grille,
      )
  }

  // Dark membrane falls to both long sides. Wrap the fascia down the
  // rake and return the soffit to the top of the wall.
  for (const s of [-1, 1]) {
    const end = middle + s * 8.85,
      other = middle - s * 8.85,
      edge = center + s * reach
    const z = s > 0 ? south : north
    face(siding, [
      [center - s * (east - center), head, z],
      [center + s * (east - center), head, z],
      [center, ridge - fascia, z],
    ])
    const plane = [
      [center, ridge, other],
      [center, ridge, end],
      [edge, eave, end],
      [edge, eave, other],
    ]
    const under = plane.map(([x, y, z]) => [x, y - fascia, z])
    face(0x424345, plane)
    face(0x8e948c, under.toReversed())
    for (let i = 1; i < 4; i++) {
      const j = (i + 1) % 4
      face(trim, [under[i], under[j], plane[j], plane[i]])
    }
    const fold = center + s * 0.086
    face(0x585a5a, [
      [center, 4.019, other],
      [center, 4.019, end],
      [fold, 4.005, end],
      [fold, 4.005, other],
    ])
  }
}

function build(close) {
  const positions = [],
    colors = [],
    uv = [],
    indices = []
  const tint = new Color()
  function face(color, points, [u, v, w, h] = [181, 110, 0, 0]) {
    const i = positions.length / 3
    tint.setHex(color)
    for (const [j, [x, y, z]] of points.entries()) {
      positions.push(x - center, y, z - middle)
      const light = y < 0 ? 0.58 : 1
      colors.push(tint.r * light, tint.g * light, tint.b * light)
      uv.push((u + (j === 1 || j === 2 ? w : 0)) / 256, 1 - (v + (j < 2 ? h : 0)) / 256)
    }
    indices.push(i, i + 1, i + 2)
    if (points.length === 4) indices.push(i, i + 2, i + 3)
  }
  trailer(face, close)
  const barriers = approaches(face, close)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const group = new Group()
  const skin = mesh(group, geometry, finish(), 0, 0, 0)
  skin.receiveShadow = true
  skin.userData.staticPanels = true
  if (close) skin.userData.barriers = barriers
  else skin.raycast = () => {}
  return group
}

export function bikeShop(root, plant) {
  // Use the opaque core for the sun pass. The two skins can then discard
  // back-facing trim without changing the shadow as the camera moves.
  box(root, shadow, center, 1.83, middle, east - west - 0.22, 3.64, south - north - 0.22)
  const lod = new LOD()
  lod.position.set(center, 0, middle)
  lod.addLevel(build(true), 0)
  lod.addLevel(build(false), 32, 0.08)
  root.add(lod)
  // Dense court hedge opens beside the rear stair. Keep the middle of
  // the narrow return free of trunks, including on the shoulder line.
  for (const [x, z, height] of [
    [488.6, 344.9, 3.9],
    [488.77, 347.66, 3],
    [488.71, 350.18, 2.46],
    [488.64, 352.54, 2.2],
    [488.58, 354.5, 1.73],
    [488.38, 355.98, 1.39],
    [488.34, 360.86, 1.27],
    [488.59, 362.73, 1.25],
  ])
    plant(2, x, z, height)
}

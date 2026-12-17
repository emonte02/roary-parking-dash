// Open stair under the transverse block. Local +Z points toward the lake.
import * as T from 'three'
import { box, group, mesh, combinePanels } from '../../art.js'
import { courtStone } from '../../materials.js'
import { face, mass } from '../../core-art.js'
import { bridge, caseX as X, caseZ as Z, courtPalms, northStair as n } from './plan.js'

const concrete = 0xcac5b9,
  tread = 0xd8d1c3,
  shade = 0x918c83,
  rail = 0xf9faf7
const sides = [-1, 1]
const court = n.rise * 7,
  landing = n.rise * 10
const { height } = bridge

// Rails and concrete stringers share a slope, measured from the nosings.
function slope(g, finish, x, z0, y0, z1, y1, w, h = w) {
  box(g, finish, x, (y0 + y1) / 2, (z0 + z1) / 2, w, h, Math.hypot(z1 - z0, y1 - y0)).rotation.x = -Math.atan(
    (y1 - y0) / (z1 - z0),
  )
}

function handrail(g, x, z0, y0, z1, y1) {
  const up = Math.sign(z1 - z0)
  slope(g, rail, x, z0, y0 + 0.92, z1, y1 + 0.92, 0.055)
  for (const [z, y, dir] of [
    [z0, y0, -up],
    [z1, y1, up],
  ]) {
    box(g, rail, x, y + 0.45, z, 0.055, 0.96, 0.055)
    // The projecting grip turns down and back into the upright.
    for (const h of [0.92, 0.64]) box(g, rail, x, y + h, z + dir * 0.15, 0.055, 0.055, 0.35)
    box(g, rail, x, y + 0.78, z + dir * 0.3, 0.055, 0.29, 0.055)
  }
}

function steps(g, x, width, first, count, y, dir) {
  for (let i = 0; i < count; i++) {
    const top = y + (i + 1) * n.rise
    const z = first + dir * (i + 0.5) * n.tread
    box(g, i % 2 ? tread : 0xd3ccbf, x, top - n.rise, z, width, 2 * n.rise, n.tread)
    // A fine wear line makes the edge legible while looking down the run.
    box(g, 0xa7a297, x, top + 0.003, z - dir * 0.109, width, 0.007, 0.04)
  }
}

function curvedLanding(g) {
  for (let i = 0; i < 3; i++) {
    const radius = n.radius - i * n.tread,
      half = 3.4 - i * n.tread
    const ring = [
      [-half, n.foot],
      [half, n.foot],
    ]
    for (let j = 0; j <= 24; j++) {
      const x = half * (1 - j / 12)
      ring.push([x, n.center + Math.sqrt(radius * radius - x * x)])
    }
    mass(g, ring, court + i * n.rise, court + (i + 1) * n.rise, tread)
  }
  for (const s of sides) handrail(g, s * n.fanRail, 11.02, court, 10.06, landing)
}

function gallery(g, guard, stone) {
  // Recess the doors behind a continuous balcony. Its leading edge
  // stops at the top riser so there is no lintel across the flight.
  box(g, 0xaaa89f, 0, 4.03, 1.96, 21.46, 0.74, 3.58)
  box(g, 0x9a9996, 0, 3.63, -4.02, 21.34, 0.12, 15.52)
  box(g, concrete, 0, 3.87, -11.64, 21.34, 0.62, 0.25)
  box(g, 0xbab7ae, 0, 8.55, 1.94, 21.46, 0.16, 3.8)
  box(g, 0x383b3c, 0, 6.44, 0.21, 3.14, 4.1, 0.44)
  for (const s of sides) {
    const wall = face(g, s * 6.04, 0.08)
    box(wall, s < 0 ? 0xc9bfa4 : 0x999688, 0, 6.47, 0.09, 8.96, 4.14, 0.32)
    for (const h of [5.49, 6.61, 7.73]) box(wall, shade, 0, h, 0.26, 8.96, 0.021, 0.012)
    box(g, 0x292f32, s * 0.67, 5.66, 0.456, 1.25, 2.54, 0.046)
    box(g, 0xa9aba6, s * 0.18, 5.45, 0.497, 0.04, 0.44, 0.04)
    const door = face(g, s * 10.68, 2.08, (-s * Math.PI) / 2)
    box(door, 0x343939, 0, 5.73, 0.09, 2.62, 2.69, 0.19)
    for (const side of sides) {
      box(door, 0x344850, 0.628 * side, 5.76, 0.19, 1.15, 2.4, 0.04)
      box(door, rail, 0.58 * side, 5.39, 0.25, 0.94, 0.058, 0.05)
    }
    guard(g, s * 6.08, height, n.top - 0.035, 8.72)
    guard(g, s * 2.31, landing, n.foot - 0.04, 1.12)
    box(g, concrete, s * 3.12, 4.25, 7.83, 0.56, 8.5, 2.84)
    for (const y of [1.77, 4.4, 7.03]) box(g, shade, s * 3.12, y, 7.83, 0.571, 0.026, 2.853)
    // A projecting concrete edge carries both the guard and handrail.
    const x = s * (n.half + 0.09)
    slope(g, concrete, x, n.foot, landing, n.top, height, 0.19, 0.52)
    for (const t of [0, 0.5, 1])
      box(
        g,
        rail,
        x,
        landing + (height - landing) * t + 0.65,
        n.foot + (n.top - n.foot) * t,
        0.052,
        0.91,
        0.052,
      )
    for (const h of [0.38, 0.6, 0.82, 1.06]) slope(g, rail, x, n.foot, landing + h, n.top, height + h, 0.047)
  }
  box(g, 0x2d3339, -3.27, 6.27, 0.32, 1.75, 1.14, 0.12)
  box(g, 0x4c7b86, -3.27, 6.27, 0.39, 1.54, 0.9, 0.038)
  box(g, 0x163550, 3.23, 6.15, 0.3, 1.45, 0.83, 0.08)
  for (let i = 0; i < 3; i++) box(g, 0x7b919e, 3.26, 6.27 - i * 0.123, 0.35, 0.86 - i * 0.13, 0.043, 0.019)
  for (let i = 0; i < 4; i++)
    box(g, 0xa2bbb5, -3.72 + i * 0.3, 6.24, 0.42, 0.2, 0.35 + 0.24 * Math.sin(i), 0.024)
  for (const z of [-9.2, -5.6, -2, 1.6]) {
    box(g, 0x656663, 0, 3.561, z, 21.32, 0.02, 0.024)
    for (const x of [-8, -4, 0, 4, 8]) box(g, 0x575955, x, 3.555, z + 0.43, 0.23, 0.046, 0.23)
  }
  for (const z of [1.8, 5.2, 8.6])
    for (const x of [-8, -4.5, 0, 4.5, 8]) box(g, 0x555450, x, 8.46, z, 0.23, 0.045, 0.23)
  slope(g, 0xb5afa1, 0, n.foot, landing - 0.44, n.top, height - 0.44, 3.46, 0.4)
  // The last riser of each straight run belongs to the receiving slab.
  steps(g, 0, n.half * 2, n.foot, 13, landing, -1)
  curvedLanding(stone)
}

// A continuous strip keeps the small square grout joints aligned around
// the curves. Every tiled face in the passage shares this one material.
function blueTile(g, stone) {
  const pos = [],
    uv = [],
    index = [],
    barriers = []
  function band(path, low, high) {
    let along = 0
    for (let i = 0; i < path.length; i++) {
      const [x, z] = path[i],
        j = pos.length / 3
      if (i) {
        along += Math.hypot(x - path[i - 1][0], z - path[i - 1][1])
        index.push(j - 2, j, j - 1, j - 1, j, j + 1)
      }
      pos.push(x, low, z, x, high, z)
      uv.push(along, low, along, high)
    }
  }
  const tile = 0x252949
  box(g, tile, 0, 0.86, 7.76, 5.76, 1.72, 2.62)
  box(g, tile, 0, 0.86, 6.18, 3.72, 1.72, 0.56)
  box(g, concrete, 0, 1.77, 6.16, 3.79, 0.12, 0.66)
  box(g, concrete, 0, 1.77, 6.94, 5.75, 0.12, 0.94)
  band(
    [
      [-2.87, 6.44],
      [-1.87, 6.44],
      [-1.87, 5.89],
      [1.87, 5.89],
      [1.87, 6.44],
      [2.87, 6.44],
    ],
    0.08,
    1.71,
  )
  box(g, 0x777a78, 0, 0.89, 5.85, 0.65, 1.12, 0.105)
  box(g, 0x44494d, 0, 1.07, 5.78, 0.41, 0.13, 0.057)
  for (const s of sides) {
    const bin = s * 1.33
    box(g, 0x3b4141, bin, 0.48, 5.45, 0.51, 0.91, 0.55)
    box(g, s < 0 ? 0x294563 : 0x596266, bin, 0.95, 5.45, 0.56, 0.12, 0.59)
    box(g, 0x22282c, bin, 1.015, 5.45, 0.3, 0.02, 0.34)
  }
  // The elevator faces the breezeway. Its opposite face is a planter.
  for (const x of [-2.89, -1.21]) {
    box(g, 0x545454, x, 1.24, -5.07, 1.37, 2.48, 0.09)
    for (const s of sides) box(g, 0x898d8b, x + s * 0.305, 1.22, -5, 0.59, 2.36, 0.07)
  }
  for (const h of [1.04, 2.11, 3.16]) box(g, shade, -2.05, h, -5.087, 5.4, 0.022, 0.025)
  for (const [cx, cz, r, a] of [
    [-2.3, -6.1, 4.58, 0.65],
    [0, 2.84, 4.12, 0.92],
  ]) {
    const edge = (radius) =>
      Array.from({ length: 17 }, (_, i) => {
        const t = a * (i / 8 - 1)
        return [cx + radius * Math.sin(t), cz - radius * Math.cos(t)]
      })
    const ring = (width) => [...edge(r + width), ...edge(r - width).reverse()]
    mass(stone, ring(0.24), 0.04, 0.94, tile)
    mass(stone, ring(0.28), 0.04, 0.18, shade)
    mass(stone, ring(0.31), 0.94, 1.07, concrete)
    band(edge(r + 0.255), 0.18, 0.94)
    band(edge(r - 0.255), 0.18, 0.94)
    // Chords in the walking index leave the recess behind the seat open.
    let last
    for (const [x, z] of edge(r).filter((_, i) => i % 2 === 0)) {
      if (last) {
        const [u, v] = last
        barriers.push([
          X + (u + x) / 2,
          Z + (v + z) / 2,
          Math.hypot(x - u, z - v),
          Math.atan2(v - z, x - u),
          0,
          1.07,
          0.62,
        ])
      }
      last = [x, z]
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const data = new Uint8Array(32 * 32 * 4)
  for (let i = 0; i < 1024; i++)
    data.set(i % 32 === 0 || i < 32 ? [103, 106, 136, 255] : [38, 42, 86, 255], i * 4)
  const map = new T.DataTexture(data, 32, 32)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(9, 9)
  map.colorSpace = T.SRGBColorSpace
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  mesh(g, geo, new T.MeshLambertMaterial({ map, side: T.DoubleSide }), 0, 0, 0).userData.barriers = barriers
}

function terrace(g, plant, pavement) {
  box(pavement, 0xc8c1b4, 0, court / 2, (n.court + n.end) / 2, 2 * n.outer, court, n.end - n.court)
  box(pavement, 0xa09f9c, 0, 0.042, -4.16, 21.3, 0.012, 15.2)
  for (const s of sides) {
    const x = s * n.middle
    steps(g, x, n.outer - n.inner, n.start, 6, 0, 1)
    for (const u of [n.inner + 0.08, n.middle, n.outer - 0.1]) handrail(g, s * u, n.start, 0, n.court, court)
    box(g, concrete, s * (n.outer + 0.09), 0.82, 10.15, 0.22, 1.64, 6.1)
    for (const u of [n.rearRail, n.rear - 0.08]) handrail(g, s * u, n.exit, 0, n.end, court)
    box(g, concrete, s * (n.rear + 0.14), 0.82, 26.29, 0.28, 1.64, 1.97)
    // Sheltered beds have a dark recessed foot below the seat.
    const center = s * (n.bed + 1.16)
    const length = 25.3 - n.bedStart,
      mid = n.bedStart + length / 2
    box(g, shade, center, court + 0.13, mid, 1.85, 0.26, length - 0.4)
    box(g, tread, center, court + 0.36, mid, 2.32, 0.2, length)
    box(g, 0x655746, center, court + 0.47, mid, 1.79, 0.03, length - 0.5)
    for (let j = 0; j < 15; j++)
      plant(
        j % 9 === 6 ? 3 : 2,
        X + center + s * 0.25 * Math.sin(j * 2),
        Z + n.bedStart + 0.64 + j * 0.83,
        1.09,
        court + 0.47,
      )
    for (const z of [14.14, 21.88]) plant(0, X + center, Z + z, 10.94 + Math.cos(z + s), court + 0.47)
    for (const [u, z] of courtPalms) {
      box(g, 0x776f61, s * u, court + 0.012, z, 1.41, 0.022, 1.41)
      plant(0, X + s * u, Z + z, 10.5 + s * 0.51, court)
    }
  }
  steps(g, 0, n.rear * 2, n.exit, 6, 0, -1)
}

export function northStaircase(g, plant, guard) {
  const stair = group(g)
  // Keep the curved trim out of the much larger roof batches. A distant
  // view of the northwest yard can then cull the entire courtyard.
  const stone = group(stair)
  blueTile(stair, stone)
  terrace(stair, plant, stone)
  gallery(stair, guard, stone)
  combinePanels(stone).material = courtStone
  // Above the walk, black louver strips sit high in the side walls.
  for (const s of sides) {
    for (const [x, z, length] of [
      [10.65, -5.26, 11.56],
      [s < 0 ? 10.65 : 13.65, 7.67, 6.98],
    ]) {
      const side = face(stair, s * x, z, (-s * Math.PI) / 2)
      box(side, 0xaaa9a1, 0, 1.72, 0.018, length, 3.42, 0.08)
      box(side, 0x303737, 0, 2.76, 0.07, length - 0.52, 0.73, 0.1)
      for (let i = 0; i < 4; i++) box(side, 0x646866, 0, 2.52 + i * 0.15, 0.14, length - 0.54, 0.046, 0.08)
      for (let i = -1; i <= 1; i++) box(side, 0x272c30, i * length * 0.235, 2.76, 0.15, 0.12, 0.74, 0.14)
      for (const y of [1.15, 2.36]) box(side, shade, 0, y, 0.062, length, 0.023, 0.024)
    }
    box(stair, concrete, s * 9.24, 0.45, 7.47, 2.51, 0.2, 0.72)
    box(stair, shade, s * 9.24, 0.21, 7.47, 2.33, 0.42, 0.38)
  }
  stair.traverse((part) => {
    if (part.geometry?.type === 'BoxGeometry' && Math.min(part.scale.x, part.scale.y, part.scale.z) < 0.1)
      part.userData.detailDistance = 46
  })
  for (const x of [-4.1, -2.6, -1, 0.1]) plant(2, X + x, Z - 9.29, 1.71)
  for (const s of sides) {
    const x = s > 0 ? 2 : -7.54
    for (const z of [-16.4, -13.6, -10.8]) {
      box(g, 0xd8d7d1, x, 0.43, z, 0.2, 0.83, 0.2)
      box(g, shade, x, 0.78, z, 0.245, 0.12, 0.245)
      box(g, rail, x, 0.89, z, 0.24, 0.095, 0.24)
    }
  }
  for (const s of sides) box(g, concrete, s * 2.91, 1.81, 0.41, 0.47, 3.62, 0.63)
}

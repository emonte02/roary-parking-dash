import { box } from '../../art.js'
import { east, north, south, span, west } from './plan.js'
import { endFrame } from './ends.js'
import { skin } from './skin.js'

const courses = [
  [0, 8],
  [8, 10],
  [10, 22],
]
const eave = 2.57,
  pitch = (south - north) / 22,
  metal = 0xb0b7b4,
  channel = 0x747a72

// Interpolate the measured crown and spring heights with a circular arc.
const rise = 4.79 - eave
const radius = (span ** 2 / 4 + rise ** 2) / (2 * rise)
const angle = Math.asin(span / (2 * radius))
const steps = 12
const bow = Array.from({ length: steps + 1 }, (_, j) => {
  const t = angle * ((2 * j) / steps - 1)
  return [radius * Math.sin(t), eave + rise + radius * (Math.cos(t) - 1)]
})

// Eight pale pitches, two under dark shade cloth, twelve pale again.
function cover({ vertex, quad }, center) {
  for (const [first, last] of courses) {
    const dark = first === 8
    let prev
    for (const [j, [x, y]] of bow.entries()) {
      const tone = dark ? 0x4b4d49 : j === 0 || j === steps ? 0xb9c5bf : 0xddecfd
      const pair = [first, last].map((i) =>
        vertex(center + x, y, north + i * pitch, i, 2 + (j * 59) / steps, tone),
      )
      if (prev) quad(prev[0], prev[1], pair[1], pair[0])
      prev = pair
    }
  }
}

function endWall({ vertex, quad }, center, sign) {
  const z = sign < 0 ? north : south
  let prev
  for (const [x, y] of bow) {
    const u = (x / span + 0.5) * 6
    const pair = [
      vertex(center + sign * x, -0.07, z, u, 130, 0x65746a),
      vertex(center + sign * x, y, z, u, 130 + y * 12, 0xd4e1e3),
    ]
    if (prev) quad(prev[0], pair[0], pair[1], prev[1])
    prev = pair
  }
}

function side(root, { vertex, quad }, sign) {
  const x = sign === 1 ? east : west
  for (const [first, last] of courses) {
    const a = north + first * pitch,
      b = north + last * pitch
    const dark = first === 8
    const low = dark ? 0x394641 : 0x657865
    const high = dark ? 0x677170 : 0xc1d2d3
    const face = (z, i) => [vertex(x, -0.07, z, i, 65, low), vertex(x, eave, z, i, 126, high)]
    const [p, q] = face(a, first),
      [r, s] = face(b, last)
    if (sign > 0) quad(p, q, s, r)
    else quad(r, s, q, p)
  }
  for (let i = 0; i <= 22; i += 2) box(root, metal, x, eave / 2, north + i * pitch, 0.087, eave, 0.064)
  box(root, channel, x, 0.09, (north + south) / 2, 0.1, 0.18, south - north)
}

export function glasshouse(root) {
  const surface = skin(root),
    roof = skin(root)
  for (let i = 0; i <= 3; i++)
    box(root, channel, west + i * span, 2.61, (north + south) / 2, 0.23, 0.18, south - north + 0.16)
  for (let i = 0; i < 3; i++) {
    const center = west + (i + 0.5) * span
    cover(roof, center)
    for (const sign of [-1, 1]) {
      endWall(surface, center, sign)
      endFrame(surface, center, sign, bow)
    }
  }
  for (const sign of [-1, 1]) side(root, surface, sign)
  // The one-sided membrane casts on the aprons. Keep the finer wall
  // triangles in a separate batch for back-face and frustum rejection.
  roof.install(true)
  surface.install()
}

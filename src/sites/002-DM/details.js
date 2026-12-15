import { box, group, label, mesh } from '../../art.js'
import { bronze, concrete, face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import * as T from 'three'

export const sand = 0xd9aa69
const blue = 0x193b69,
  gold = 0xe1b275,
  silver = 0xd6d9d6
const { PI, cos, sin } = Math
const sides = [-1, 1]
const pane = new T.PlaneGeometry()

// Thin curved edges share a single static mesh with the faceted halls.
// Keep the straight supports and low obstacles in the campus instance index.
function arc(g, color, radius, width, base, height, angle = PI / 2, divisions = 14) {
  const points = (r) =>
    Array.from({ length: divisions + 1 }, (_, i) => {
      const a = angle * ((2 * i) / divisions - 1)
      return [sin(a) * r, cos(a) * r]
    })
  const ring = [...points(radius), ...(width === radius ? [] : points(radius - width).reverse())]
  mass(g, ring, base, base + height, color)
}

export function doorway(parent, x, z) {
  const g = group(parent, x, 0, z)
  box(g, bronze, 0, 1.79, 0.045, 2.27, 3.58, 0.09)
  box(g, glazing, 0, 3.04, 0.1, 2.06, 0.8, 0.08)
  for (const s of sides) {
    box(g, glazing, 0.52 * s, 1.305, 0.115, 0.96, 2.45, 0.08)
    box(g, silver, 0.14 * s, 1.22, 0.204, 0.046, 0.6, 0.068)
  }
}

export function portals(g) {
  for (const s of sides) {
    doorway(g, 3.1 * s, 30.45)
    doorway(face(g, 17.75 * s, 20.5, (s * PI) / 2), 0, 0)
    // The end passages are open under the floor above. A dark header and
    // bright square downlight pick out the rear glass in the recess.
    box(g, bronze, 3.1 * s, 3.85, 32.31, 2.3, 0.28, 0.34)
    box(g, 0xfff2c9, 3.1 * s, 3.69, 32.31, 0.65, 0.042, 0.25)
    box(g, concrete, 18.98 * s, 3.77, 20.5, 0.24, 0.46, 2.34)
    // The recess at each corner faces the open walk beneath level two.
    box(g, 0x594839, 17.05 * s, 1.91, 29.025, 3.25, 3.82, 0.05)
    box(g, 0x725b44, 15.43 * s, 1.91, 30.73, 0.06, 3.82, 3.43)
    box(g, bronze, 17.02 * s, 3.94, 32.67, 3.76, 0.14, 0.24)
    box(g, 0xb78c58, 12.6 * s, 2, 32.53, 0.065, 4, 0.07)
  }
  label(g, 'DEUXIÈME MAISON', -6.65, 3.03, 32.56, 3.55, 0.37, 0, null, '#30251d')
  doorway(face(g, 0, 7, PI), 0, 0)
}

export function ribbon(g, curves, x, back, z, gap, y, step) {
  // Projecting dark frames and paired horizontal channels return around each
  // corner. The smaller glazing divisions come from the campus glass shader.
  const top = y + step,
    h = 2.32
  function run(px, pz, yaw, length) {
    const p = face(g, px, pz, yaw)
    const trim = face(curves, px, pz, yaw)
    const n = Math.round(length / 1.55)
    // Flush muntins only need the outward face. Batch them with the shell.
    for (let i = 0; i <= n; i++)
      mesh(trim, pane, bronze, length * (i / n - 0.5), top + h / 2, -0.056, 0.103, h + 0.035)
    box(p, bronze, 0, top + h - 0.06, -0.04, length, 0.23, 0.4)
    box(p, bronze, 0, top - 0.035, -0.025, length, 0.09, 0.26)
  }
  for (const s of sides) {
    run(x * s, (z + back) / 2, (s * PI) / 2, z - back)
    run((s * (x + gap)) / 2, z, 0, x - gap)
    if (gap) run(s * gap, (z + 32.8) / 2, (-s * PI) / 2, z - 32.8)
  }
}

export function switchback(g, curves) {
  // The three half-landings stand clear of the terraces, exposing the
  // alternating flight soffits and the centre blade from below.
  box(g, sand, 0, 4.12, 39.81, 0.33, 8.24, 4.58)
  const nose = 42.02,
    run = 4.15,
    rise = 2.025
  for (let i = 0; i < 3; i++) {
    const base = 4.05 * i,
      mid = base + rise,
      deck = base + 2 * rise
    const landing = group(curves, 0, mid, nose)
    arc(landing, gold, 2.15, 2.15, -0.28, 0.32)
    arc(landing, gold, 2.15, 0.17, 0, 1.18)
    arc(landing, blue, 2.08, 0.1, 1.34, 0.095)
    for (let j = -5; j <= 5; j++) {
      const a = (j * PI) / 10
      box(g, blue, sin(a) * 2.03, mid + 1.26, nose + cos(a) * 2.03, 0.06, 0.21, 0.06)
    }
    for (const s of sides) {
      const y = mid + (s * rise) / 2,
        z = nose - run / 2
      const slope = Math.atan2(rise, run) * s,
        len = Math.hypot(run, rise)
      box(g, sand, s * 1.12, y - 0.13, z, 2, 0.29, len).rotation.x = slope
      box(g, gold, s * 2.055, y + 0.49, z, 0.19, 1.49, len).rotation.x = slope
      box(g, blue, s * 2.055, y + 1.34, z, 0.095, 0.09, len).rotation.x = slope
      for (let j = 0; j < 12; j++) {
        const t = (j + 0.5) / 12
        box(
          g,
          0xc9b291,
          s * 1.05,
          y + s * rise * (0.5 - t) + 0.065,
          nose - run * (1 - t),
          1.75,
          0.19,
          run / 12 + 0.012,
        )
      }
    }
    const width = i === 0 ? 13.45 : 8.44
    box(g, concrete, 0, deck - 0.12, 35.72, width, 0.32, 6.12)
    for (const s of sides) {
      const w = width / 2 - 2.14
      box(g, gold, s * (2.14 + w / 2), deck + 0.55, 38.71, w, 1.16, 0.21)
      box(g, blue, s * (2.14 + w / 2), deck + 1.23, 38.71, w, 0.09, 0.11)
      for (const x of [2.2, width / 2 - 0.1]) box(g, blue, s * x, deck + 1.16, 38.71, 0.07, 0.19, 0.07)
    }
  }
  // Bottom of the first run and the return from the upper flight.
  box(g, sand, -1.09, 0.58, 39.72, 2.1, 1.16, 4.64)
  box(g, sand, 1.08, 0.86, 41.13, 2.05, 1.72, 1.82)
  for (const s of sides) box(g, concrete, s * 4.2, 10.13, 38.45, 0.62, 12.4, 0.62)
}

function seat(g, curves, x, z, angle) {
  const base = face(g, x, z, angle),
    slats = face(curves, x, z, angle)
  const span = 2
  for (let i = 0; i < 4; i++) arc(slats, silver, 1.91 - i * 0.26, 0.194, 0.53 - i * 0.044, 0.1, span, 13)
  for (let i = -4; i <= 4; i++) {
    const a = (i * span) / 4
    const leg = face(base, 0, 0, a)
    box(leg, 0x626b72, 0, 0.21, 1.38, 0.28, 0.42, 0.83)
    box(leg, 0x858990, 0, 0.36, 1.42, 0.75, 0.075, 0.98).rotation.x = -0.17
  }
}

// Low-poly rosettes for hanging epiphytes and trailing greenery. Each blade
// is folded along its midrib so both halves catch the light independently.
function leaves(g, clusters) {
  const points = []
  for (const [x, y, z, r] of clusters) {
    for (let i = 0; i < 4; i++) {
      const a = i * 2.4 + x + z,
        dx = cos(a) * r,
        dz = sin(a) * r
      const h = (i % 2 ? 0.74 : 1.22) * r
      const tip = [x + dx, y + h, z + dz],
        base = [x, y, z]
      const mid = [x + dx * 0.43, y + h * 0.69, z + dz * 0.43]
      for (const s of sides) {
        const edge = [mid[0] + s * dz * 0.29, mid[1] - 0.12 * r, mid[2] - s * dx * 0.29]
        const [p, q] = s === (i % 2 ? 1 : -1) ? [tip, edge] : [edge, tip]
        points.push(...base, ...p, ...q)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('uv', new T.BufferAttribute(new Float32Array((points.length / 3) * 2), 2))
  geo.computeVertexNormals()
  mesh(g, geo, 0x609741, 0, 0, 0)
}

export function skyLounge(g, curves) {
  box(g, 0x2541a0, 0, 0.044, 0, 18.2, 0.025, 8.5)
  for (const s of sides) {
    box(g, concrete, 0, 0.057, s * 4.3, 18.4, 0.016, 0.15)
    doorway(face(g, s * 10.35, 0, (-s * PI) / 2), 0, 0)
    seat(g, curves, s * 5.65, -2.27, PI + s * 0.14)
  }
  seat(g, curves, 2.55, 2.27, -0.09)

  const plants = []
  for (const x of [-5.65, 0, 5.65]) {
    const bell = group(curves, x, 0, 0)
    // Three open cable baskets flare out below the gridded skylight.
    for (const [y, r] of [
      [3.53, 2.1],
      [7.25, 0.83],
      [12.05, 0.87],
      [16.15, 0.95],
    ])
      arc(bell, silver, r, 0.05, y, 0.065, PI - 0.001, 12)
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      const wire = face(g, x, 0, a)
      box(wire, silver, 0, 5.4, 1.46, 0.028, 3.95, 0.028).rotation.x = -0.33
      box(wire, silver, 0, 11.92, 0.89, 0.028, 9.4, 0.028)
      for (const t of [((i * 7) % 13) / 13, 1.2 + ((i * 5) % 11) / 6]) {
        const r = 0.85 + Math.max(0, 1 - t) * 1.24
        plants.push([x + r * sin(a), 3.55 + t * 3.7, r * cos(a), 0.14 + 0.06 * (i % 3)])
      }
    }
  }
  for (const s of sides) {
    for (const y of [4, 8.05, 12.1]) {
      box(g, blue, 0, y + 1.44, 4.36 * s, 18.5, 0.084, 0.095)
      box(g, blue, 9.24 * s, y + 1.44, 0, 0.095, 0.084, 8.65)
      for (let j = -4; j <= 4; j++) {
        const length = 0.55 + 0.91 * (1 + sin(j * 4 + y))
        box(g, 0x496933, j * 2.05, y + 1.37 - length * 0.5, 4.18 * s, 0.19, length, 0.16)
        plants.push([j * 2.05, y + 1.24, 4.12 * s, 0.49], [j * 2.05, y + 1.26 - length, 4.12 * s, 0.29])
      }
    }
    for (const x of [-8.25, 8.25]) plants.push([x, 0.12, s * 3.24, 0.83])
  }
  leaves(curves, plants)
}

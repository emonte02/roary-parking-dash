import { box, cyl } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { photo } from '../../facades.js'
import { bowl, beam } from './bowl.js'
import { printing, field } from './paint.js'
import { bearing, center, gates, kiosks, landon, ramps, mix } from './plan.js'

const pi = Math.PI
const navy = 0x102d50,
  steel = 0x969fa7,
  trim = 0xd0d6d9,
  chalk = 0xeeeae1,
  gold = 0xe6b549,
  dark = 0x465564
const walk = 0xc9c4b9

function fieldhouse(p, panel) {
  for (const [l, r, n, s, h] of landon) {
    const w = r - l,
      d = s - n,
      x = (r + l) / 2,
      z = (n + s) / 2
    box(p, h > 9 ? navy : chalk, x, h / 2, z, w, h, d)
    box(p, 0x898987, x, h - 0.05, z, w - 0.5, 0.19, d - 0.5)
    box(p, trim, x, h - 0.2, z, w + 0.28, 0.38, d + 0.25)
    box(p, dark, l - 0.07, 0.37, z, 0.2, 0.74, d)
  }
  // Projecting north ticket bay, recessed west-facing lobby with a
  // glazed double-height strip, then the lower strength wing to the south.
  const entry = face(p, -106.7, -28, -pi / 2)
  box(entry, glazing, 0, 4.41, 0.08, 5.9, 8.7, 0.22)
  box(entry, trim, 0, 3.28, 1.5, 7, 0.34, 3.3)
  for (const x of [-2.8, -1.37, 0, 1.37, 2.8]) box(entry, steel, x, 1.55, 0.24, 0.095, 3.1, 0.15)
  const west = face(p, -108, -18, -pi / 2)
  panel('fieldhouse', west, 0, 7.5, 0.12, 13.5, 1.62)
  for (let j = -2; j <= 2; j++) {
    box(west, glazing, j * 2.38, 3.7, 0.04, 1.87, 4.6, 0.24)
    box(west, steel, j * 2.38, 5.99, 0.26, 2, 0.13, 0.64)
  }
  const desk = face(p, -100, -38.5, pi)
  box(desk, trim, 0, 3.44, 1, 14, 0.27, 2.7)
  panel('office', desk, 0, 4.55, 0.12, 13.7, 1.65)
  for (let j = -2; j <= 2; j++) {
    box(desk, glazing, j * 2.48, 1.83, 0.05, 1.94, 1.42, 0.18)
    box(desk, trim, j * 2.48, 1.08, 0.27, 2.2, 0.15, 0.66)
  }
  const weight = face(p, -107.4, 17.5, -pi / 2)
  for (let j = -7; j <= 7; j++) {
    const x = j * 3.5
    box(weight, dark, x, 3, 0.04, 1.62, 3.96, 0.19)
    box(weight, glazing, x, 3, 0.145, 1.27, 3.64, 0.08)
    box(weight, trim, x, 5, 0.14, 1.74, 0.13, 0.59)
  }
  box(weight, trim, 0, 6.75, 0.05, 56.8, 0.18, 0.3)
  for (const [z, h] of [
    [-19, 10.9],
    [3, 7.7],
    [24, 7.7],
  ]) {
    box(p, steel, -98, h + 0.46, z, 3.6, 0.95, 3.2)
    box(p, trim, -98, h + 1, z, 3.72, 0.18, 3.32)
  }
  const porch = face(p, -74, 0, pi / 2)
  box(porch, glazing, 0, 6.25, -0.82, 45, 2.32, 1.5)
  box(porch, navy, 0, 7.5, 0.1, 46, 0.81, 0.58)
  panel('porch', porch, 0, 7.5, 0.41, 16, 0.78)
  box(porch, chalk, 0, 5.13, 2, 46, 0.22, 5)
  panel('rail', porch, 0, 5.73, 4.56, 45, 1.13)
}

function decks(p, panel) {
  // Each half changes direction near the 25s. The long north shade deck
  // ends short of the corner ramps. South suites project over the walk.
  for (const s of [-1, 1]) {
    const north = face(p, s * 30, -65.55, -s * 0.039)
    box(north, 0xb9bfc3, 0, 10.05, 0, 60.4, 0.6, 10.75)
    box(north, dark, 0, 9.65, -4.79, 60.5, 0.6, 0.56)
    box(north, trim, 0, 11.52, -5.31, 60.2, 0.11, 0.14)
    for (let i = -2; i <= 2; i++) {
      const x = i * 12
      panel('rail', north, x, 10.92, -5.31, 12, 1.16, pi)
      box(north, steel, x, 4.88, -4.35, 0.37, 9.76, 0.42)
      box(north, steel, x, 9.53, 0, 0.34, 0.6, 10.66)
      for (const sign of [-1, 1]) {
        box(north, trim, x + sign * 2.13, 7.76, -4.35, 5.55, 0.22, 0.28).rotation.z = 0.72 * sign
      }
    }
    box(p, chalk, s * 20, 11.62, -59.4, 5.25, 2.58, 4.4)
    box(p, glazing, s * 20, 12, -57.15, 4.88, 1.29, 0.24)
    box(p, trim, s * 20, 12.98, -59.4, 5.78, 0.24, 5.15)

    const club = face(p, s * 29.7, 68.15, s * 0.043)
    box(club, 0xbcbebd, 0, 10, 0, 59.9, 0.82, 17)
    box(club, 0xe6e3d8, 0, 12.98, -1.56, 59.6, 5.38, 11.14)
    box(club, 0x918e89, 0, 15.7, -1.56, 59.7, 0.14, 11.3)
    box(club, trim, 0, 15.81, 4.03, 59.8, 0.25, 0.52)
    box(club, glazing, 0, 13.13, -7.2, 59, 3.56, 0.26)
    box(club, trim, 0, 15.56, -7.62, 59.9, 0.38, 1.47)
    box(club, navy, 0, 10.99, -7.18, 59.8, 1.03, 0.53)
    box(club, glazing, 0, 13.17, 4.03, 58.9, 2.43, 0.18)
    box(club, navy, 0, 10.14, 8.51, 59.9, 1.17, 0.3)
    for (let j = -2; j <= 2; j++) {
      panel('rail', club, j * 11.94, 11.24, 8.43, 11.94, 1.19)
      const x = j * 11.9
      box(club, steel, x, 4.88, 6.2, 0.49, 9.76, 0.53)
      box(club, steel, x, 9.32, 0.6, 0.39, 0.64, 16)
      box(club, chalk, x, 13.03, -7.33, 0.35, 4.39, 0.69)
      box(club, trim, x, 12.94, 4.39, 0.4, 4.98, 0.97)
      if (j % 2 === 0) {
        box(club, steel, x, 16.25, -2, 3.4, 0.94, 2.2)
        box(club, trim, x, 16.76, -2, 3.53, 0.19, 2.39)
      }
    }
  }
  box(p, navy, 0, 12.51, 77.98, 25, 3.6, 0.58)
  panel('stadium', p, 0, 12.5, 78.3, 24.7, 3.32)
  box(p, glazing, 0, 4.71, 74.4, 16.6, 9.4, 6.4)
  panel('club', p, 0, 3.8, 77.71, 13.7, 1.55)
  for (const x of [-7, -3, 0, 3, 7]) box(p, trim, x, 1.51, 77.73, 0.15, 3.02, 0.19)
  for (const s of [-1, 1]) {
    box(p, navy, s * 23, 10.26, -71.34, 34, 2.67, 0.45)
    panel('team', p, s * 23, 10.25, -71.58, 33, 2.47, pi)
  }
}

function switchbacks(p, panel) {
  for (const [x, z, a] of ramps) {
    const g = face(p, x, z, a)
    const top = 10.9,
      w = 26
    // Open steel switchback banks. Alternate the landings and slope rather
    // than filling the diagonal elevation with a solid staircase block.
    for (const dx of [-13, 0, 13]) {
      for (const dz of [-2.65, 2.65]) box(g, steel, dx, top / 2, dz, 0.28, top, 0.31)
    }
    for (let i = 0; i < 4; i++) {
      const s = i % 2 ? -1 : 1
      const rise = top / 4,
        y = (i + 0.5) * rise
      box(g, 0xabb0af, 0, y, s * 1.4, 22.6, 0.29, 2.61).rotation.z = Math.atan2(s * rise, 22.4)
      box(g, trim, 0, y + 1, s * 2.68, 22.7, 0.095, 0.12).rotation.z = Math.atan2(s * rise, 22.4)
      box(g, 0xb7bdbc, s * 12.1, y + rise / 2, 0, 2.1, 0.37, 5.6)
      panel('rail', g, s * 12.1, y + rise / 2 + 0.68, 2.87, 2.28, 1)
    }
    box(g, trim, 0, top - 0.14, 0, w, 0.28, 5.89)
    panel('rail', g, 0, top + 0.56, 2.91, w, 1.12)
    // The exposed ends of the metal stair cages carry full-height scrims.
    panel('banner', g, 0, 6.48, 2.99, 8, 5.2)
    for (const dx of [-6.5, 6.5])
      for (const s of [-1, 1]) {
        box(g, dark, dx, top / 2, 2.84, 16.85, 0.155, 0.16).rotation.z = s * 0.69
      }
  }
}
// Individual fence runs stop at the jambs. The NE promenade enters
// diagonally between a pair of screens under the flags.
function screens(p, panel) {
  const jamb = (name, dir) => {
    const [, x, z, a] = gates.find(([id]) => id === name)
    return [x + dir * 3.57 * Math.cos(a), z - dir * 3.57 * Math.sin(a)]
  }
  const runs = [
    [[-104, 46], [-91, 61], [-58, 80], jamb('1', -1)],
    [jamb('4', 1), [58, 80], [91, 60], jamb('5', -1)],
    [jamb('5', 1), jamb('AUX', -1)],
    [jamb('AUX', 1), [98, -24], [98, -37], jamb('6', -1)],
    [jamb('6', 1), jamb('6A', -1)],
    [jamb('6A', 1), [65, -69], jamb('7', -1)],
    [jamb('10', 1), [-68, -68], [-89, -51], jamb('11', -1)],
  ]
  for (const row of runs) {
    for (let i = 1; i < row.length; i++) {
      const a = row[i - 1],
        b = row[i]
      const w = Math.hypot(a[0] - b[0], a[1] - b[1])
      const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
      beam(p, 0x475364, a, b, 0.87, 1.73, 0.17)
      beam(p, trim, a, b, 2.46, 0.1, 0.18)
      const segments = Math.ceil(w / 9)
      for (let j = 0; j < segments; j++) {
        const [x, z] = mix(a, b, (j + 0.5) / segments)
        panel('rail', p, x, 2.04, z, w / segments, 0.83, yaw)
        if (w > 12)
          panel(
            j % 2 ? 'banner' : 'team',
            p,
            x + 0.1 * Math.sin(yaw),
            0.94,
            z + 0.1 * Math.cos(yaw),
            w / segments - 0.32,
            1.34,
            yaw,
          )
      }
    }
  }
  const flags = face(p, 76.5, -50.1, pi * 0.75)
  for (const i of [-1, 0, 1]) {
    box(flags, trim, i * 6, 13.3, 0, 0.1, 6, 0.1)
    box(flags, i === 0 ? gold : navy, i * 6 + 1.25, 15.21, 0, 2.5, 1.5, 0.065)
  }
  // Short returns close the narrow spaces between service blocks and
  // gates, without putting a single continuous collision wall across them.
  for (const [s, outer, inner] of [
    [-1, '10', '9'],
    [1, '7', '8'],
  ]) {
    beam(p, steel, jamb(outer, s), [s * 44, -79.3], 1.08, 2.16, 0.2)
    beam(p, steel, jamb(inner, -s), [s * 21.6, -83.1], 1.08, 2.16, 0.2)
    beam(p, steel, jamb(inner, s), [s * 9.9, -83.5], 1.08, 2.16, 0.2)
  }
  for (const [s, outer, inner] of [
    [-1, '1', '2'],
    [1, '4', '3'],
  ]) {
    beam(p, steel, jamb(outer, -s), [s * 43.3, 84], 1.08, 2.16, 0.2)
    beam(p, steel, jamb(inner, s), [s * 21.3, 87], 1.08, 2.16, 0.2)
    beam(p, steel, jamb(inner, -s), [s * 9.9, 87], 1.08, 2.16, 0.2)
  }
}
function entrances(p, panel) {
  for (const [x, z, w, d, a] of kiosks) {
    const g = face(p, x, z, a)
    const s = z > 0 ? 1 : -1
    box(g, 0xe0dccf, 0, 1.8, 0, w, 3.6, d)
    box(g, navy, 0, 3.5, 0, w + 0.5, 0.32, d + 0.61)
    box(g, 0xa89d89, 0, 0.26, 0, w + 0.24, 0.52, d + 0.24)
    for (const dir of [-1, 1]) {
      box(g, trim, dir * (w / 2 - 0.33), 1.82, (s * d) / 2, 0.54, 3.36, 0.34)
      box(g, navy, dir * 1.34, 3.94, s * (d / 2 - 0.63), 3, 0.19, 2.4).rotation.z = -dir * 0.34
      box(g, 0x646a71, 0, 4, (dir * d) / 4, w + 0.5, 0.24, d * 0.56).rotation.x = dir * 0.3
      box(g, 0x798187, dir * w * 0.32, 1.28, (-s * d) / 2, 2.7, 2.4, 0.25)
      box(g, navy, dir * w * 0.32, 2.6, (-s * d) / 2, 3.4, 0.3, 0.54)
    }
    const central = x === 0
    box(g, navy, 0, 1.94, (s * d) / 2, w * 0.73, 2.62, 0.21)
    panel(
      central ? (s < 0 ? 'stadium' : 'club') : 'team',
      g,
      0,
      1.95,
      s * (d / 2 + 0.12),
      w * 0.7,
      2.23,
      s > 0 ? 0 : pi,
    )
    panel(
      central ? (s < 0 ? 'garden' : 'club') : 'concessions',
      g,
      0,
      2.52,
      -s * (d / 2 + 0.1),
      10,
      1.21,
      s > 0 ? pi : 0,
    )
  }
  for (const [n, x, z, a] of gates) {
    const gate = face(p, x, z, a)
    box(gate, 0xbeb7a9, 0, 0.023, -2.5, 9.7, 0.096, 8)
    box(gate, 0x908c86, 0, 0.073, -0.02, 7.3, 0.015, 0.86)
    for (const s of [-1, 1]) {
      box(gate, navy, 3.57 * s, 1.96, 0, 0.49, 3.92, 0.63)
      box(gate, steel, 3.57 * s, 0.27, 0, 0.77, 0.54, 0.82)
      box(gate, gold, 3.57 * s, 2.92, 0, 0.53, 0.19, 0.69)
    }
    box(gate, navy, 0, 3.87, 0, 8.25, 1.58, 0.63)
    panel(n, gate, 0, 3.88, 0.337, 6.36, 1.51)
    box(gate, trim, 0, 4.7, 0, 8.4, 0.13, 1.08)
    panel(n, gate, 0, 3.88, -0.337, 6.36, 1.51, pi)
  }
  for (const [x, z, a] of [
    [78, -51.5, pi * 0.75],
    [48, 76.5, 0.3],
  ]) {
    const stand = face(p, x, z, a)
    for (const dx of [-5.8, 5.8]) box(stand, steel, dx, 8.6, -0.26, 0.18, 4.42, 0.16)
    panel('season', stand, 0, 6.97, 0, 12, 2.93)
    box(stand, navy, 0, 6.97, -0.1, 12.4, 3.14, 0.17)
  }
  // Shade and fixtures inside the gates. Keep the longitudinal walk
  // between the kiosk tables and the structure free of obstructions.
  for (const s of [-1, 1]) {
    const x = s * 6.7
    box(p, dark, x, 0.45, -76.6, 2.3, 0.9, 1.36)
    box(p, 0x598142, x, 1.07, -76.6, 2, 0.5, 1.07)
    box(p, steel, x, 0.52, -74.8, 3, 0.23, 0.75)
    for (const dir of [-1, 1]) box(p, dark, x + dir, 0.23, -74.8, 0.22, 0.46, 0.53)
  }
  for (const [x, z, key] of [
    [-26, -65, 'shop'],
    [21, -65, 'corner'],
    [41, 72, 'shop'],
  ]) {
    box(p, navy, x, 1.39, z, 6.9, 2.78, 2.9)
    const dir = z < 0 ? -1 : 1
    box(p, gold, x, 2.9, z + dir, 7.3, 0.22, 3.4)
    panel(key, p, x, 2, z + dir * 1.52, 6.8, 1.32, dir > 0 ? 0 : pi)
  }
}

function scoreboards(p, panel) {
  // The high east screen and smaller west timing board are independent.
  const g = face(p, 91.1, 0, pi / 2)
  for (const x of [-8, -2.65, 2.65, 8]) box(g, dark, x, 8.6, 0, 0.41, 17.2, 0.51)
  box(g, navy, 0, 22.1, 0, 20, 13.48, 1.66)
  // Rolled cap visible against the sky on the back of the east display.
  for (const s of [-1, 1]) {
    box(g, navy, s * 4.98, 28.91, 0, 10, 0.48, 1.64).rotation.z = -s * 0.046
    box(g, trim, s * 4.98, 29.18, 0, 10, 0.11, 1.68).rotation.z = -s * 0.046
    box(g, dark, s * 9.45, 12.95, 0, 0.15, 5.36, 1.24)
  }
  photo(g, 'PBST', 0, 22.1, 0.85, 19.91, 13.4)
  panel('stadium', g, 0, 27.1, -0.86, 19.9, 3.06, pi)
  panel('screen', g, 0, 20.51, -0.86, 19.95, 10.02, pi)
  const timer = face(p, -84.4, 0, pi / 2)
  for (const x of [-3.9, 3.9]) box(timer, steel, x, 12.76, 0, 0.26, 5, 0.29)
  box(timer, dark, 0, 16.76, 0, 10, 4.6, 0.45)
  panel('clock', timer, 0, 16.76, 0.24, 9.96, 4.5)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const pole = face(p, s * 63.5, t * 68, t > 0 ? pi + s * 0.42 : -s * 0.42)
      cyl(pole, steel, 0, 17, 0, 0.34, 34)
      cyl(pole, dark, 0, 1.4, 0, 0.52, 2.8)
      box(pole, steel, 0, 34, 0, 8.96, 5.22, 0.55)
      panel('lights', pole, 0, 34, 0.29, 8.94, 5.21)
    }
}

export function pitbullStadium(root, plant) {
  // External planting and paving belong to the shared stadium approaches.
  const p = face(root, ...center, bearing)
  const { panel, install } = printing(p)
  mass(
    p,
    [
      [-108, -40],
      [-97, -48],
      [-70, -68],
      [-49, -79],
      [-33, -83],
      [33, -83],
      [49, -79],
      [73, -61],
      [96, -38],
      [96, 40],
      [74, 62],
      [48, 83],
      [32, 87],
      [-32, 87],
      [-48, 83],
      [-77, 60],
      [-107, 45],
    ],
    -0.05,
    0.049,
    walk,
  )
  box(p, 0xb0aea7, 84, 2.72, 2, 10, 5.44, 19)
  box(p, navy, 84, 5.44, 2, 10.44, 0.35, 19.6)
  for (const z of [-4, 8]) box(p, dark, 89, 1.61, z, 0.18, 3.22, 2.2)
  panel('team', p, 89.12, 3.67, 2, 9, 1.85, pi / 2)
  field(p)
  bowl(p, panel)
  fieldhouse(p, panel)
  decks(p, panel)
  entrances(p, panel)
  screens(p, panel)
  switchbacks(p, panel)
  scoreboards(p, panel)
  install()
}

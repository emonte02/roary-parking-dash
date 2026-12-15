import { screens } from './nets.js'
import { box, group } from '../../art.js'
import { lettering, paint, region } from './paint.js'
import { field } from './field.js'
import { apron, diagonal, wing, bullpen } from './plan.js'
import { stands } from './stands.js'
import { fittings, surfaces, wall } from './surfaces.js'

const navy = 0x39435d,
  slate = 0x616e87,
  cream = 0xede3cf,
  white = 0xf7eedc

function tower(root, sheet) {
  const g = group(root, 426, 0, 833)
  g.rotation.y = -Math.PI / 4
  // The field side of the press room spans the public stair. The
  // plaza side has two rows of openings and a shallow segmental crown.
  box(g, navy, 0, 8.62, -0.12, 9.46, 4.24, 8.52)
  box(g, navy, 0, 11.12, 0.09, 9.42, 1.28, 8.56)
  box(g, white, 0, 11.74, -0.12, 9.84, 0.18, 8.97)
  for (const side of [-1, 1]) {
    const west = side < 0
    const hip = west ? 10.71 : 10.91
    const edge = wing.bind(null, west)
    const wingTop = [
      diagonal(4.7 * side, 4.8),
      diagonal(12.55 * side, 4.8),
      edge(-2.7, 14.7),
      edge(-2.7, 7.7),
      diagonal(4.7 * side, -4),
    ]
    sheet.ground(cream, wingTop, hip)
    for (let j = 1; j < wingTop.length - 1; j++)
      wall(sheet, j === 1 ? cream : navy, wingTop[j], wingTop[j + 1], j === 1 ? 0 : 6.47, hip)
    wall(sheet, cream, edge(-2.7, 14.7), edge(0, 14.7), 0, 7.21)
    box(g, navy, side * 7.71, 8.5, -0.38, 6.01, 4.06, 7.18)
    box(g, cream, side * 8.63, (hip + 6.44) / 2, 4.23, 7.89, hip - 6.44, 1.12)
    box(g, white, side * 8.67, hip, 4.74, 8.34, 0.23, 0.78)
    box(g, cream, side * 10.92, 5.49, 4.45, 3.18, 2.07, 0.65)
    box(g, slate, side * 7.44, 1.68, 4.45, 10.05, 3.36, 0.7)
    box(g, cream, side * 8.58, 3.95, 4.44, 7.8, 1.24, 0.71)
    box(g, slate, side * 3.61, 3.14, 4.64, 2.32, 6.28, 0.48)
    box(g, 0xbeb9aa, side * 2.53, 1.58, 0.95, 0.2, 3.16, 7.51)
    // The covered side galleries meet the top of the stair. Close the
    // soffit and the side walls beneath them without sealing the archways.
    box(g, 0xbdb8aa, side * 7.09, 1.82, 0.31, 9.34, 3.64, 7.67)
    box(g, 0x575d64, side * 10.6, 5.07, 0.23, 0.28, 2.87, 7.12)
    box(g, navy, side * 10.56, 3.32, -3.54, 0.37, 6.64, 0.38)
    box(g, navy, side * 4.6, 4.88, -3.47, 0.29, 3.34, 0.3)
  }
  box(g, white, 0, 3.94, 4.98, 5.75, 1.12, 0.7)
  box(g, 0x999389, 0, 3.26, 3.98, 5.16, 0.25, 2.04)
  box(g, 0xeee2cc, 0, 4.44, 4.4, 5.1, 0.13, 1.06)
  // Open face below the segmental arch. Square off the back of the
  // crown at the roof so that the raised profile also reads from the field.
  const front = surfaces()
  for (let i = 0; i < 12; i++) {
    const a = i / 6 - 1,
      b = a + 1 / 6
    const p = (u, h) => [4.75 * u, h, 4.91]
    const top = (u) => 12.92 - 1.56 * u * u
    const lower = (u) => 6.09 - 1.04 * u * u
    const q = (u, h) => [u * 2.45, h, 4.91]
    front.quad(slate, p(a, 6.09), p(b, 6.09), p(b, top(b)), p(a, top(a)))
    front.quad(slate, q(a, lower(a)), q(b, lower(b)), q(b, 6.09), q(a, 6.09))
    front.quad(0x454a56, p(a, top(a)), p(b, top(b)), [4.75 * b, top(b), 4.18], [4.75 * a, top(a), 4.18])
    front.quad(
      0x272f46,
      q(a, lower(a)),
      q(b, lower(b)),
      [b * 2.45, lower(b), 4.32],
      [a * 2.45, lower(a), 4.32],
    )
  }
  for (const s of [-1, 1]) {
    box(g, 0xede5d1, 12.55 * s, 5.38, 4.81, 0.22, 10.76, 0.25)
    box(g, 0x818384, 12.51 * s, 5.38, 4.97, 0.09, 10.76, 0.09)
  }
  box(g, slate, 9.825, 5.96, 4.9, 3.95, 11.92, 0.56)
  box(g, cream, 9.825, 7.67, 5.19, 0.78, 6.42, 0.12)
  box(g, white, 9.825, 11.85, 4.85, 4.07, 0.16, 1.05)
  box(g, slate, 9.825, 1.88, 5, 4.33, 3.76, 0.53)
  for (const u of [8.59, 11.06]) {
    box(g, 0x24303a, u, 1.55, 5.292, 0.93, 1.26, 0.055)
    box(g, white, u, 0.89, 5.285, 1.12, 0.12, 0.21)
    for (const x of [u - 0.49, u + 0.49]) box(g, white, x, 1.56, 5.317, 0.065, 1.35, 0.06)
    for (const y of [1.54, 2.2]) box(g, white, u, y, 5.317, 1.02, 0.058, 0.08)
    box(g, cream, u, 0.47, 5.28, 0.85, 0.85, 0.14)
  }
  // Three recessed square lights to the west and one beside the ticket pier.
  for (const u of [-11.48, -8.88, -6.28, 6.28]) {
    box(g, 0x665f52, u, 8.93, 4.809, 0.94, 0.97, 0.045)
    box(g, 0x485466, u, 8.94, 4.844, 0.82, 0.84, 0.034)
    box(g, white, u, 8.45, 4.88, 1.02, 0.095, 0.22)
    for (const x of [u - 0.44, u + 0.44]) box(g, 0xe0d7c4, x, 8.94, 4.882, 0.072, 0.96, 0.2)
  }
  for (const side of [-1, 1]) {
    box(g, white, side * 3.65, 3.31, 4.99, 0.32, 0.32, 0.2)
    box(g, 0x1b2636, side * 5.57, 1.26, 4.83, 1.13, 2.52, 0.11)
    box(g, 0x87929a, side * 5.57, 2.55, 4.91, 1.22, 0.08, 0.11)
    box(g, 0xdfcf98, side * 5.87, 1.16, 4.94, 0.07, 0.34, 0.08)
    box(g, 0xc5c1ae, side * 7.64, 6.49, -3.91, 5.5, 0.12, 0.96)
    box(g, 0x32384a, side * 7.57, 4.16, -3.33, 4.63, 1.04, 0.32)
    // Side rail and the recessed light line just inside the entry.
    box(g, 0xffedbe, side * 1.39, 3.09, 3.72, 0.35, 0.075, 0.33)
    box(g, 0x505b74, side * 4.64, 5.59, 4.48, 0.18, 2.04, 0.74)
  }
  pressBox(g, front)
  for (const s of [-1, 1]) {
    const u = s * 4.74
    front.quad(slate, [u, 6.09, 4.18], [u, 6.09, 4.91], [u, 11.36, 4.91], [u, 11.36, 4.18])
  }
  front.install(g)
}

function pressBox(g, front) {
  // Continuous glass ribbon, raised centre arch and a separate metal drip edge.
  for (const s of [-1, 1]) {
    box(g, 0x293750, s * 7.64, 8.54, -3.79, 5.89, 4.11, 1.05)
    box(g, white, s * 7.77, 10.67, -4.1, 6.14, 0.18, 0.9)
  }
  const at = (u, y, v = -4.408) => [u, y, v]
  const crown = (u) => 9.34 + 0.89 * Math.max(0, 1 - (u / 3.2) ** 2)
  const jambs = [
    -10.45, -9.26, -8.12, -6.98, -5.84, -4.7, -3.2, -2.14, -1.07, 0, 1.07, 2.14, 3.2, 4.7, 5.84, 6.98, 8.12,
    9.26, 10.45,
  ]
  for (let i = 1; i < jambs.length; i++) {
    const a = jambs[i - 1],
      b = jambs[i],
      l = crown(a),
      r = crown(b)
    front.quad([0x597485, 0x405869, 0x657987, 0x4b6777][i % 4], at(a, 7.84), at(b, 7.84), at(b, r), at(a, l))
    front.quad(0x96aeb3, at(a, 7.92, -4.422), at(b, 7.92, -4.422), at(b, 8.1, -4.422), at(a, 8.1, -4.422))
    front.quad(white, at(a, l, -4.45), at(b, r, -4.45), at(b, r + 0.062, -4.45), at(a, l + 0.062, -4.45))
  }
  for (const u of jambs) {
    front.quad(
      0xdcdedc,
      at(u - 0.037, 7.82, -4.47),
      at(u + 0.037, 7.82, -4.47),
      at(u + 0.037, crown(u), -4.47),
      at(u - 0.037, crown(u), -4.47),
    )
  }
  box(g, white, 0, 7.81, -4.439, 21.06, 0.105, 0.15)
  box(g, 0x111e34, 0, 6.43, -4.14, 9.37, 0.12, 0.64)
  for (const u of [-3.02, 0, 3.02]) {
    box(g, 0xf2deac, u, 6.34, -4.02, 0.29, 0.12, 0.29)
  }
  for (const s of [-1, 1]) {
    box(g, navy, s * 4.6, 10.39, -4.36, 0.23, 2.68, 0.32)
    box(g, 0xc9c6ba, s * 4.6, 10.39, -4.53, 0.03, 2.68, 0.05)
  }
  for (const u of [-8.91, -1.65, 1.65, 8.91]) {
    box(g, 0x151f29, u, 10.39, -4.61, 0.57, 0.37, 0.41)
  }
}

function plaza(root, plant, sheet, art) {
  const g = group(root, 411.2, 0, 847)
  // Plaza light just in front of the ticket wing.
  const [x, z] = diagonal(6.08, 7.12)
  box(root, 0x586067, x, 1.77, z, 0.11, 3.54, 0.11)
  box(root, 0x95917f, x, 0.29, z, 0.3, 0.58, 0.3)
  box(root, 0xd0cfc7, x, 3.59, z, 0.64, 0.12, 0.64)
  box(root, 0xffefc6, x, 3.45, z, 0.41, 0.16, 0.41)
  g.rotation.y = -Math.PI / 4
  box(g, 0xaaa999, 0, 0.144, 0, 3.23, 0.28, 0.51)
  box(g, navy, 0, 1.12, 0, 3.09, 1.86, 0.43)
  const loc = (u, v) => [411.2 + (u - v) * Math.SQRT1_2, 847 + (u + v) * Math.SQRT1_2]
  wall(art, 0xffffff, loc(-1.53, 0.23), loc(1.53, 0.23), 0.19, 2.05, region('sign'))
  sheet.ground(
    0x956549,
    [
      loc(-6, -1),
      loc(-4, -2.3),
      loc(0, -3.45),
      loc(5, -2.35),
      loc(6, 0.64),
      loc(2, 0.95),
      loc(-2, 0.95),
      loc(-5, 0.73),
    ],
    0.056,
  )
  for (const u of [-5.1, -2.86, 2.86, 5.1]) {
    const [x, z] = loc(u, -1.25)
    plant(0, x, z, Math.abs(u) > 4 ? 4.6 : 3.85)
    plant(0, x + 0.64, z - 0.18, 3.45)
    plant(3, x - 0.7, z + 0.21, 0.59)
  }
}

export function baseballPark(root, plant) {
  const sheet = surfaces(),
    detail = fittings()
  const art = surfaces()
  tower(root, sheet)
  plaza(root, plant, sheet, art)
  lettering(art)
  sheet.ground(0xd2cbb9, apron, 0.071)
  sheet.ground(
    0xb3aea1,
    [diagonal(-2.48, 5), diagonal(2.48, 5), diagonal(2.48, 2.5), diagonal(-2.48, 2.5)],
    0.073,
  )
  for (const [l, r] of [
    [413.5, bullpen.x - bullpen.width / 2],
    [bullpen.x + bullpen.width / 2, 428.5],
  ])
    box(root, navy, (l + r) / 2, 1.1, bullpen.z, r - l, 2.2, 0.12)
  stands(root, sheet, detail, art)
  screens(root, detail)
  field(root, sheet, art)
  art.install(root, paint())
  sheet.install(root)
  detail.install(root)
}

// The press box now shares the actual home-plate axis and entry stairs.
export function baseballTower() {}

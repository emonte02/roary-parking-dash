// Ground-level details from the FIU Campus Photos album and the county orthophoto.
import * as T from 'three'
import { box, cyl, group, mesh, label, navy, white, yellow } from './art.js'
import { glazing } from './materials.js'
import { scale } from './streets.js'
import { clearForProp } from './route.js'

export function paving(g, x, z, w, d) {
  box(g, 0xddd3c0, x, 0.005, z, w, 0.046, d)
  for (let i = 2; i < w; i += 2) box(g, 0xb5ab9e, x - w * 0.5 + i, 0.03, z, 0.036, 0.009, d)
  for (let i = 2; i < d; i += 2) box(g, 0xb5ab9e, x, 0.03, z - d * 0.5 + i, w, 0.009, 0.036)
}
export function doors(g, x, z, n = 3) {
  for (let i = 0; i < n; i++) {
    const center = x + (i - (n - 1) / 2) * 3.28
    box(g, 0x9faeb0, center, 1.66, z, 3.2, 3.32, 0.26)
    for (const side of [-1, 1]) {
      box(g, glazing, center + 0.77 * side, 1.65, z + 0.17, 1.43, 2.99, 0.15)
      box(g, white, center + 0.19 * side, 1.45, z + 0.36, 0.07, 0.66, 0.075)
    }
  }
}
export function benches(g, x, z) {
  for (const side of [-1, 1]) {
    for (const f of [-1, 1]) box(g, 0x444d53, x * side + f * 1.38, 0.29, z, 0.18, 0.58, 0.73)
    for (let j = -2; j <= 2; j++) box(g, 0x915835, x * side, 0.61, z + j * 0.15, 3.63, 0.11, 0.135)
    box(g, 0x955c35, x * side, 1.07, z - 0.31, 3.63, 0.43, 0.1).rotation.x = -0.2
  }
}
export function planter(g, plant, x, z, r) {
  const world = g.localToWorld(new T.Vector3(x, 0, z))
  if (!clearForProp(world.x, world.z, r + 1)) return
  cyl(g, 0xe8dfd0, x, 0.31, z, r, 0.62)
  cyl(g, 0x564439, x, 0.63, z, r - 0.23, 0.07)
  plant(0, world.x, world.z, 11 + r)
  for (let j = 0; j < 10; j++)
    plant(
      j % 3 ? 2 : 3,
      world.x + (r - 0.45) * Math.sin(j * 0.628),
      world.z + (r - 0.45) * Math.cos(j * 0.628),
      1.61,
    )
}
export function welcomePlaza(ss, plant) {
  paving(ss, 0, 13, 46, 23)
  // Raised letters and a deep limestone portal surround the glazed entrance.
  for (const s of [-1, 1]) {
    box(ss, 0xede5d6, s * 16.69, 8.9, 2.42, 1.46, 17.8, 4.8)
    box(ss, white, s * 16.69, 9.08, 4.91, 1.57, 18.14, 0.33)
    planter(ss, plant, s * 18.65, 9.4, 2.12)
    planter(ss, plant, s * 18.65, 19.4, 2.12)
    for (let k = 0; k < 4; k++) box(ss, 0xd5c8af, s * 13.98, 0.084, 9.3 + k * 3.9, 5, 0.17, 2.8)
  }
  box(ss, 0xf7f4ec, 0, 16.95, 2.8, 34.92, 2.4, 4.61)
  box(ss, 0xb2a18c, 0, 15.72, 3.14, 32, 0.17, 3.82)
  for (let i = 0; i < 4; i++) box(ss, 0x718989, 0, 3.76 + i * 2.92, 1.86, 32, 0.094, 0.21)
  doors(ss, 0, 1.94, 4)
  for (let i = -3; i <= 3; i++) {
    cyl(ss, 0xbbb8ad, i * 3.52, 0.54, 7.41, 0.21, 1.08)
    cyl(ss, white, i * 3.52, 1.04, 7.41, 0.22, 0.1)
  }
  benches(ss, 10.7, 13)
  const wing = group(ss, -26.2, 0, 3.86)
  wing.rotation.y = 0.35
  box(wing, glazing, 0, 8.12, 0, 18, 16.24, 0.6)
  for (let i = -2; i <= 2; i++) box(wing, 0xebe2cd, i * 3.5, 8, 1.61, 1.17, 16, 3.75).rotation.y = 0.31
  box(wing, white, 0, 16.18, 0.5, 19, 1, 5.7)
}
export function artsCenter(entry, plant) {
  paving(entry, 0, 6.18, 36, 8)
  box(entry, glazing, -3.12, 7.58, 3.28, 10.19, 14.84, 0.3)
  for (let i = -3; i <= 3; i++) box(entry, white, -3.12 + i * 1.64, 7.72, 3.52, 0.086, 14.8, 0.15)
  for (let j = 1; j < 9; j++) box(entry, 0xc9d1cc, -3.12, j * 1.61, 3.59, 10.12, 0.1, 0.1)
  doors(entry, -3.1, 3.67, 3)
  for (let j = 0; j < 10; j++) box(entry, 0xd0c4ac, 8.94, 1.7 * j + 1, 3.26, 11.97, 0.048, 0.12)
  const wing = group(entry, -15.5, 0, 0)
  wing.rotation.y = 0.54
  box(wing, 0xece6d5, -6, 9, 0, 15, 18, 8)
  for (let j = 0; j < 10; j++) box(wing, 0xc8bfae, -6, 1.7 * j + 1, 4.04, 14.92, 0.051, 0.11)
  box(entry, 0xfaf7ed, -3.15, 14.9, 4.14, 10.7, 0.37, 4.17)
  box(entry, 0xfaf7ed, -3.15, 14.35, 4.1, 10.7, 0.95, 1.93)
  label(entry, 'FROST ART MUSEUM', -3.15, 14.35, 5.09, 10.66, 0.94, 0, null, '#202b3e')
  for (const side of [-1, 1])
    box(entry, 0xe2ded3, -3.15 + side * 2.75, 15.75, 4.26, 5.8, 0.28, 4.27).rotation.z = -side * 0.31
  for (const side of [-1, 1]) planter(entry, plant, side * 13, 6, 1.81)
}
export function fountain(root, x = 1217, z = 839) {
  const p = group(root, x, 0, z)
  for (const r of [2.2, 4.2, 6.9])
    mesh(p, new T.RingGeometry(r - 0.12, r, 48), 0x97d8de, 0, 0.061, 0).rotation.x = -Math.PI / 2
  const jet = new T.TubeGeometry(
    new T.QuadraticBezierCurve3(
      new T.Vector3(0, 0.4, 0),
      new T.Vector3(0.72, 6.9, 0),
      new T.Vector3(3.85, 0.13, 0),
    ),
    10,
    0.043,
    4,
  )
  for (let j = 0; j < 18; j++) {
    const a = (j * Math.PI) / 9
    const spray = group(p)
    spray.rotation.y = a
    mesh(spray, jet, 0xd9f2f6, 0, 0, 0)
  }
  cyl(p, 0xeaeeee, 0, 2.53, 0, 0.14, 5.06)
}

export function collegeDetails(at, plant) {
  const marc = group(at(0, 0), 1246.5, 0, 794.9)
  box(marc, glazing, 1.46, 5.16, -12, 13.8, 10.32, 10.2)
  box(marc, white, 1.46, 10.44, -12, 14.21, 0.37, 10.8)
  cyl(marc, 0xf5c370, 0, 6, 0, 12.6, 12)
  cyl(marc, white, 0, 12, 0, 12.92, 0.33)
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.232
    box(marc, glazing, 12.64 * Math.sin(a), 2.48, 12.64 * Math.cos(a), 2.97, 4.92, 0.27).rotation.y = a
  }
  const facade = group(at(0, 0), 1221.46, 0, 779)
  box(facade, glazing, 0, 5.33, 0.76, 39.1, 10.66, 1.7)
  for (let i = -10; i <= 10; i++) box(facade, white, i * 1.95, 5.33, 1.65, 0.13, 10.66, 0.21)
  for (const y of [3.72, 7.44, 10.66]) box(facade, white, 0, y, 1.65, 39.31, 0.36, 0.25)
  doors(facade, -1.5, 1.77)
  box(facade, 0xf2f0e9, 0, 17.43, 0.53, 18.24, 2.53, 0.54)
  label(facade, 'FIU Foundation', 0, 17.43, 0.83, 16.2, 1.89, 0, null, '#162d45', 'Georgia')

  // Paul Cejas. The two tiled volumes flank the palm court. Above the
  // paving, narrow catwalks reach the studios at both ends.
  const court = group(at(0, 0), 1018, 0, 293)
  paving(court, 0, 0, 21, 32)
  benches(court, 6.1, 0)
  for (const x of [-6.2, 6.2]) for (const z of [-9, -4.7, 4.7, 9]) planter(court, plant, x, z, 1.16)
  for (const [x, z, length] of [
    [-22, -11.6, 11],
    [-22, 12, 10],
    [17, -11.6, 11],
    [17, 12.7, 9],
  ]) {
    for (const y of [4.06, 8.13]) {
      box(court, white, x, y, z, 2.38, 0.28, length)
      for (const sign of [-1, 1]) {
        const edge = x + sign * 1.11
        for (const dy of [0.51, 1.05]) box(court, 0x454d50, edge, y + dy, z, 0.06, 0.058, length)
        for (let j = -2; j <= 2; j++)
          box(court, 0x454d50, edge, y + 0.53, z + (length * j) / 5, 0.071, 1.06, 0.071)
      }
    }
  }
  // Diagonal reflecting pool and crossed paths between the CBC wings.
  const quad = group(at(0, 0), 857, 0, 391)
  for (const angle of [0.74, -0.69]) box(quad, 0xd8c9b5, 0, 0.02, 0, 76, 0.08, 2.74).rotation.y = angle
  const pool = group(quad, 0, 0, -1.8)
  pool.rotation.y = -0.34
  box(pool, 0xbeb6a7, 0, 0.047, 0, 61, 0.12, 4.25)
  box(pool, 0x54bfc3, 0, 0.114, 0, 60.3, 0.04, 3.76)
  for (const angle of [0.74, -0.69]) box(quad, 0xe7dccc, 0, 0.13, 0, 19, 0.13, 2.84).rotation.y = angle
  for (const x of [-15, -7, 7, 15]) for (const z of [-16, 16]) planter(quad, plant, x, z, 1.33)
  const ryder = group(at(0, 0), 947.34, 0, 439.12)
  for (const side of [-1, 1]) {
    const face = group(ryder, 3.95 * side, 0, 3.92)
    face.rotation.y = Math.PI - (side * Math.PI) / 4
    box(face, glazing, 0, 6.16, 0.49, 11.45, 12.32, 1.11)
    for (const y of [0.33, 4.3, 8.16, 12.17]) box(face, 0x326576, 0, y, 1.14, 11.7, 0.29, 0.35)
    for (let i = -3; i <= 3; i++) box(face, 0x4f747a, i * 1.82, 6.12, 1.14, 0.11, 12.24, 0.27)
    doors(face, 0, 1.28, 2)
  }
  const residence = group(at(0, 0), 1621.34, 0, 652.86)
  residence.rotation.y = Math.PI
  box(residence, 0xddad66, 0, 4.54, -2.02, 6, 9.08, 4.5)
  doors(residence, 0, 0.26, 1)
  for (const x of [-5.4, -3.3, 3.3, 5.4]) cyl(residence, white, x, 4.1, 2.87, 0.27, 8.2)
  box(residence, white, 0, 8.43, 1.88, 13, 0.61, 4.4)
  box(residence, 0xcc9049, 0, 8.78, 1.88, 13.6, 0.2, 4.65)
  for (const x of [-8.7, 8.7]) planter(residence, plant, x, 4.2, 1.44)
  const studio = group(at(0, 0), 429, 0, 955.7)
  box(studio, 0xb3343b, 0, 4, 2, 24, 0.4, 4.58)
  for (let j = -3; j <= 3; j++)
    box(studio, 0xae2737, j * 3.45, 2, 3.96, 0.26, 4, 0.26).rotation.z = j % 2 ? 0.18 : -0.18
  for (const side of [-1, 1]) box(studio, side === 1 ? navy : yellow, side * 5.24, 6, 0.45, 3.92, 3.52, 0.47)
}

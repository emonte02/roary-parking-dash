// Ground-level details from the FIU Campus Photos album and the county orthophoto.
import * as T from 'three'
import { box, cyl, group, mesh, label, navy, white, yellow } from './art.js'
import { glazing } from './materials.js'
import { scale } from './streets.js'
import { clearForProp } from './route.js'

function paving(g, x, z, w, d) {
  box(g, 0xddd3c0, x, 0.005, z, w, 0.046, d)
  for (let i = 2; i < w; i += 2) box(g, 0xb5ab9e, x - w * 0.5 + i, 0.03, z, 0.036, 0.009, d)
  for (let i = 2; i < d; i += 2) box(g, 0xb5ab9e, x, 0.03, z - d * 0.5 + i, w, 0.009, 0.036)
}
function doors(g, x, z, n = 3) {
  for (let i = 0; i < n; i++) {
    const center = x + (i - (n - 1) / 2) * 3.28
    box(g, 0x9faeb0, center, 1.66, z, 3.2, 3.32, 0.26)
    for (const side of [-1, 1]) {
      box(g, glazing, center + 0.77 * side, 1.65, z + 0.17, 1.43, 2.99, 0.15)
      box(g, white, center + 0.19 * side, 1.45, z + 0.36, 0.07, 0.66, 0.075)
    }
  }
}
function benches(g, x, z) {
  for (const side of [-1, 1]) {
    for (const f of [-1, 1]) box(g, 0x444d53, x * side + f * 1.38, 0.29, z, 0.18, 0.58, 0.73)
    for (let j = -2; j <= 2; j++) box(g, 0x915835, x * side, 0.61, z + j * 0.15, 3.63, 0.11, 0.135)
    box(g, 0x955c35, x * side, 1.07, z - 0.31, 3.63, 0.43, 0.1).rotation.x = -0.2
  }
}
function planter(g, plant, x, z, r) {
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
export function libraryPlaza(root, plant) {
  const arch = new T.Shape()
  arch.moveTo(-6.2, 12)
  arch.bezierCurveTo(-5.55, 18.35, 5.55, 18.35, 6.2, 12)
  arch.lineTo(6.2, 19.2)
  arch.lineTo(-6.2, 19.2)
  arch.closePath()
  const stone = 0xe8e3d7
  const soffit = new T.ExtrudeGeometry(arch, { depth: 4.6, bevelEnabled: false })
  const mall = group(root, 1172, 0, 510)
  mall.rotation.y = Math.PI / 2
  paving(mall, 0, 0, 12.5, 126)
  box(mall, 0xbd937a, 0, 0.038, 0, 7, 0.012, 126)
  for (const side of [-1, 1]) {
    box(mall, 0x80796d, side * 6.19, 3.53, 0, 0.2, 7.06, 71)
    for (let j = -6; j <= 6; j++) {
      box(mall, glazing, side * 6, 2.83, 2.5 + j * 5, 0.18, 5.52, 4.51)
      box(mall, 0x615947, side * 5.94, 0.36, 2.5 + j * 5, 0.22, 0.72, 4.51)
    }
  }
  box(mall, 0x69655c, 0, 7.29, 0, 12.5, 0.14, 73)
  for (let i = -12; i <= 12; i++) {
    box(mall, 0xeee2d4, 0, 0.048, 5 * i, 7, 0.016, 0.28)
    if (Math.abs(i) > 7) continue
    box(mall, stone, 0, 7.12, 5 * i, 12.6, 0.48, 0.6)
    box(mall, 0xffebbf, 0, 6.86, 5 * i, 2.4, 0.06, 0.31)
    for (const side of [-1, 1]) box(mall, stone, 5.83 * side, 3.6, 5 * i, 0.69, 7.2, 0.66)
  }
  // The two portals share one tower, whose long faces overlook the mall.
  box(root, stone, 1172, 32.8, 510, 66, 18, 23.8)
  for (const side of [-1, 1]) {
    const face = group(root, 1172 + side * 37.6, 0, 510)
    face.rotation.y = (side * Math.PI) / 2
    mesh(face, soffit, stone, 0, 0, 0.4)
    box(face, stone, 0, 24.5, -2, 15.2, 34.4, 5.4)
    box(face, glazing, 0, 11.72, 0.94, 12.48, 8.63, 0.39)
    for (let i = -3; i <= 3; i++) box(face, 0x889291, i * 1.73, 11.5, 1.19, 0.1, 8.27, 0.12)
    box(face, 0xc4bbaa, 0, 7.63, 2.7, 12.5, 0.74, 5.19)
    label(face, 'Steven and Dorothea Green Library', 0, 7.65, 5.31, 10, 0.55, 0, null, '#222932')
    for (const sign of [-1, 1]) {
      const x = sign * 10
      box(face, stone, x, 18.7, -1.04, 7.52, 37.4, 12)
      box(face, white, x, 37.42, -1, 7.95, 0.38, 12.34)
      box(face, stone, sign * 6.66, 6, 2.4, 1.02, 12, 5.2)
      for (let i = 0; i < 6; i++) {
        box(face, glazing, x, 6 + i * 5.36, 4.97, 1.58, 2.61, 0.22)
        box(face, white, x, 4.67 + i * 5.36, 5.04, 1.87, 0.21, 0.57)
      }
      for (let i = 0; i < 3; i++) {
        const x = 1172 + side * (46 + i * 7.8)
        plant(0, x, 510 + sign * 7.5, 13 + 0.72 * i)
        for (let j = -2; j <= 2; j++) plant(2, x + j, 510 + sign * 7.5, 1.14)
      }
    }
    for (let f = 0; f < 6; f++) {
      box(face, glazing, 0, 20.74 + 3.05 * f, 1.09, 12.48, 2.7, 1.1)
      box(face, white, 0, 19.26 + 3.05 * f, 1.37, 13.1, 0.41, 1.22)
    }
    for (let i = -3; i <= 3; i++) box(face, white, i * 2.13, 28.31, 1.61, 0.37, 18.64, 0.87)
    label(face, 'FIU', 0, 39.5, 0.94, 11.44, 4.51, 0, null, '#112950', 'Georgia')
    for (let f = 0; f < 4; f++) box(root, glazing, 1172, 26 + f * 3.9, 510 + side * 12, 62, 2.36, 0.22)
    for (let j = -7; j <= 7; j++) box(root, stone, 1172 + j * 4.4, 32.76, 510 + side * 12.11, 1.53, 18, 0.48)
  }
  const south = group(root, 1174, 0, 554.5)
  box(south, 0xa33525, 0, 1.87, 0, 14, 3.74, 0.42)
  for (let x = -14; x <= 14; x += 3.5) cyl(south, stone, x, 3.7, 1.41, 0.24, 7.4)
  box(south, stone, 0, 7.14, 0.72, 30, 0.61, 2.44)
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) plant(0, 1174 + side * 11, 560 + i * 6, 12)
}

export function grahamPlaza(g, plant) {
  const front = group(g, 0, 0, -24.2)
  front.rotation.y = Math.PI
  paving(front, 0, 13, 35, 26)
  const landing = group(front, 0, 1.72, 0)
  doors(landing, 0, 0.04, 3)
  for (const s of [-1, 1]) {
    box(front, 0xf1ddc6, s * 7.35, 3.48, 0.12, 1.41, 6.96, 1.99)
    box(front, 0xfff5e2, s * 7.35, 6.21, 0.12, 1.77, 0.37, 2.33)
    box(front, 0xc79e78, s * 7.35, 1.26, 0.12, 1.79, 2.52, 2.28)
    for (const h of [3.25, 6.5, 10]) box(front, 0xddae8a, s * 9.54, h, -0.64, 2.91, 0.12, 0.33)
    box(front, 0xb99776, s * 5.5, 0.042, 15, 0.31, 0.025, 22)
    planter(front, plant, s * 12.4, 6.91, 2.31)
    planter(front, plant, s * 13.65, 19.1, 2.12)
  }
  for (const h of [11.47, 13.88]) box(front, 0xf1ddc6, 0, h, -0.28, 22.46, 0.39, 1.55)
  for (let j = -12; j <= 12; j++) {
    const a = j * 0.057
    box(front, 0xf8e6cd, 11.99 * Math.sin(a), 11.99 * Math.cos(a) - 2, 0.27, 0.66, 0.91, 1.81).rotation.z = -a
  }
  benches(front, 10.54, 13.67)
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

export function collegeDetails(at) {
  const marc = at(1025, 669)
  cyl(marc, 0xf5c370, 0, 6, 0, 11, 12)
  cyl(marc, white, 0, 12, 0, 11.2, 0.33)
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.232
    box(marc, glazing, 11 * Math.sin(a), 2.48, 11 * Math.cos(a), 2.39, 4.92, 0.27).rotation.y = a
  }
  const pca = group(at(0, 0), 1014, 0, 264)
  pca.rotation.y = 0.38
  for (const side of [-1, 1]) {
    const cube = group(pca, side * 7.83, 5.86, side * 6.68)
    cube.rotation.y = -side * 0.22
    box(cube, side > 0 ? 0xd55439 : 0xf59d19, 0, 0, 0, 15.6, 11.72, 13.42)
    for (let j = 0; j < 3; j++) box(cube, 0xffcd58, 0, 5.69 - j * 3.86, 0, 15.9, 0.31, 13.7)
    for (let j = -5; j < 6; j++) box(cube, 0xf5b338, j * 1.34, 0, -6.72, 0.12, 11.37, 0.21)
    box(cube, glazing, 0, 1.38, -6.86, 13.6, 2.12, 0.3)
  }
  const dome = at(1098, 340)
  cyl(dome, 0xdeceb3, 0, 7.7, 0, 5.87, 15.4)
  for (let i = 0; i < 8; i++) {
    const rib = mesh(dome, new T.TorusGeometry(6.03, 0.074, 4, 20, Math.PI), 0x7b909d, 0, 14, 0)
    rib.rotation.y = (i * Math.PI) / 8
  }
  box(dome, navy, 0, 17.31, 0, 1.37, 5.92, 4.36)
  const studio = group(at(0, 0), 431, 0, 953)
  box(studio, 0xb3343b, 0, 4, 2, 24, 0.4, 4.58)
  for (let j = -3; j <= 3; j++)
    box(studio, 0xae2737, j * 3.45, 2, 3.96, 0.26, 4, 0.26).rotation.z = j % 2 ? 0.18 : -0.18
  for (const side of [-1, 1]) box(studio, side === 1 ? navy : yellow, side * 5.24, 6, 0.45, 3.92, 3.52, 0.47)
}

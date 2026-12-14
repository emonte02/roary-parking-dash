import { libraryPlaza, grahamPlaza, welcomePlaza, artsCenter, fountain, collegeDetails } from './plazas.js'
import { scale } from './streets.js'
import * as T from 'three'
import { photo } from './facades.js'
import { glazing } from './materials.js'
import { box, cyl, group, mesh, navy, white, yellow, label, glass } from './art.js'
import { sky } from './landscape.js'
const pi = Math.PI,
  stone = 0xe4d6bb,
  teal = 0x2d738a
const pane = new T.MeshPhongMaterial({
  color: 0x206080,
  envMap: sky,
  combine: T.MixOperation,
  reflectivity: 0.36,
  shininess: 80,
})
function curtain(g, x, y, z, w, h, n) {
  mesh(g, new T.BoxGeometry(w, h, 0.3), pane, x, y, z)
  for (let i = 0; i <= n; i++) box(g, 0x9eb5b7, x - w / 2 + (w * i) / n, y, z - 0.24, 0.105, h, 0.17)
  for (let j = 1; j < h / 2.7; j++) box(g, 0x99aab4, x, y - h / 2 + j * 2.7, z - 0.24, w, 0.095, 0.17)
}
function arch(g, x, z, r, y, c) {
  const hoop = new T.TorusGeometry(r, 0.28, 5, 20, pi)
  mesh(g, hoop, c, x, y, z)
  for (const s of [-1, 1]) cyl(g, c, x + s * r, y / 2, z, 0.28, y)
}
function stadium(p, x, z) {
  const g = group(p, x, 0, z)
  box(g, 0x267549, 0, 0.018, 0, 93, 0.08, 44)
  for (let i = -5; i <= 5; i++) {
    if (i % 2 === 0) box(g, 0x308656, i * 7.4, 0.08, 0, 7.4, 0.03, 43)
    box(g, white, i * 7.4, 0.125, 0, 0.18, 0.02, 43)
  }
  for (const s of [-1, 1]) {
    for (let j = -49; j < 50; j++) {
      if (j % 10 === 0) continue
      const x = j * 0.74
      box(g, white, x, 0.127, 19.9 * s, 0.085, 0.022, 0.78)
      if (Math.abs(x) > 10) box(g, white, x, 0.127, 7.25 * s, 0.085, 0.022, 0.58)
    }
    for (let j = -4; j <= 4; j++) {
      const yard = label(g, String(50 - Math.abs(j) * 10), j * 7.4, 0.155, 14.6 * s, 3.6, 1.85, 0, null)
      yard.rotation.set(-pi / 2, 0, s === 1 ? 0 : pi)
    }
    cyl(g, yellow, 45 * s, 1.48, 0, 0.14, 2.96)
    box(g, yellow, 45 * s, 2.96, 0, 0.16, 0.17, 5.4)
    for (const end of [-1, 1]) cyl(g, yellow, 45 * s, 6.25, end * 2.63, 0.09, 6.7)
  }
  label(g, 'FIU', 0, 0.16, 0, 19, 10, 0, '#09265a', '#ffcf35', 'Georgia').rotation.x = -pi / 2
  for (const s of [-1, 1]) {
    for (const i of [-1, 1]) cyl(g, navy, 49 * s, 10, 24 * i, 0.34, 20)
    label(g, 'P A N T H E R S', s * 41, 0.16, 0, 41, 8, 0, '#102c56', '#ffffff').rotation.set(
      -pi / 2,
      0,
      (s * pi) / 2,
    )
    // Eight grandstands and their supporting rakers surround the pitch.
    for (const [dx, dz, len, a] of [
      [0, s * 34, 85, 0],
      [s * 56, 0, 39, pi / 2],
      [s * 49, 27, 19, (s * pi) / 4],
      [s * 49, -27, 19, (-s * pi) / 4],
    ]) {
      const stand = group(g, dx, 0, dz)
      stand.rotation.y = a
      const face = dx * Math.sin(a) + dz * Math.cos(a) > 0 ? 1 : -1
      const blocks = Math.ceil(len / 12)
      const span = len / blocks
      for (let i = 0; i < 12; i++) {
        const y = 2.2 + i * 0.85,
          z = face * (i * 1.04 - 5.7)
        box(stand, 0xc6ced0, 0, y, z, len, 1.2, 1.45)
        for (let j = 0; j < blocks; j++) {
          const x = (j + 0.5) * span - len / 2
          box(stand, i === 9 ? navy : 0x334e76, x, y + 0.69, z - face * 0.31, span - 1.12, 0.28, 0.72)
        }
      }
      for (let j = 1; j < blocks; j++) {
        const x = j * span - len / 2
        box(stand, 0x929da6, x, 8.56, 0, 0.09, 0.09, 15.3).rotation.x = -face * 0.686
        for (let i = 0; i < 12; i += 3)
          box(stand, 0x929da6, x, 3.19 + i * 0.85, face * (i * 1.04 - 5.7), 0.09, 1.49, 0.09)
      }
      for (let j = -len / 2; j < len / 2; j += 4) {
        box(stand, stone, j, 5.9, face * 5.2, 0.48, 11.8, 0.77)
        box(stand, 0xa7adb3, j, 6.1, 0, 0.32, 0.56, 16).rotation.x = -face * 0.69
      }
      box(stand, 0x777f8b, 0, 1.75, face * 4, len, 3.5, 3.5)
      for (let j = -len / 2 + 2; j < len / 2 - 2; j += 6) {
        box(stand, 0x204778, j, 2, face * 6, 4.8, 3.72, 0.38)
        box(stand, yellow, j, 3.89, face * 6.3, 4.84, 0.26, 0.4)
        for (let n = -1; n <= 1; n++) box(stand, 0x7c9aac, j + n * 1.3, 2, face * 6.25, 0.08, 3.5, 0.11)
      }
      for (const h of [4, 8, 11.7]) box(stand, h === 8 ? navy : stone, 0, h, face * 6, len, 1.04, 1)
    }
    for (const i of [-1, 1]) {
      const tower = group(g, s * 42, 0, i * 34)
      cyl(tower, 0x89909f, 0, 14, 0, 0.32, 28)
      box(tower, navy, 0, 28, 0, 8, 3, 0.6)
      for (let j = -3; j <= 3; j++)
        for (const k of [-0.65, 0.65]) box(tower, 0xfffbd0, j, 28 + k, -i * 0.4, 0.81, 0.81, 0.28)
    }
  }
  const suites = group(g, 0, 12.42, 39.24)
  box(suites, 0xe8e8dc, 0, 2.55, 0, 50, 5.1, 4.38)
  box(suites, glazing, 0, 2.83, -2.25, 49.7, 3.37, 0.22)
  for (let i = -8; i <= 8; i++) box(suites, white, i * 3, 2.8, -2.46, 0.14, 3.58, 0.37)
  box(suites, navy, 0, 4.94, 0, 51.52, 0.54, 6.32)
  box(suites, yellow, 0, 4.76, -3.19, 51.52, 0.12, 0.15)
  label(suites, 'FIU PANTHERS', 0, 0.56, -2.32, 22, 1.15, pi)
  for (let j = -24; j <= 24; j += 6) cyl(g, 0x8d98aa, j, 6, -42, 0.3, 12)
  box(g, navy, 0, 13, -41, 52, 7, 5)
  for (const s of [-1, 1]) box(g, yellow, 0, 13 + s * 3.15, -43.65, 52, 0.21, 0.35)
  label(g, 'PITBULL STADIUM', 0, 13, -43.68, 44, 5.2, pi)
  label(g, 'FIU PANTHERS', 0, 8, 40.6, 47, 4.5)
  box(g, navy, -61, 16, 0, 1, 11, 26)
  label(g, 'FIU', -60.39, 16, 0, 24, 10, pi / 2, null, '#ffcb20', 'Georgia')
}
export function landmarks(p, plant) {
  const at = (x, z) => group(p, x * scale, 0, z * scale)
  const stadiumSite = at(644, 844)
  stadiumSite.scale.set(1.6, 1.35, 1.56)
  stadium(stadiumSite, 0, 0)
  photo(stadiumSite, 'PBST', -60.26, 16, 0, 24, 11, pi / 2)
  sportsFields(at)
  collegeDetails(at)
  libraryPlaza(p, plant)
  fountain(p, 715, 539)
  fountain(p, 1196, 386)
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++) plant(0, (1088 + s * (17 + 4 * k)) * scale, (573 + k * 3) * scale, 9)
  const gc = at(1115, 517)
  cyl(gc, teal, 7, 8, 0, 14, 16)
  const curved = photo(gc, 'GC', 7, 8, 0, 39, 16)
  const vertices = curved.geometry.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const a = vertices.getX(i) / 14.2
    vertices.setXYZ(i, 14.2 * Math.sin(a), vertices.getY(i), 14.2 * Math.cos(a))
  }
  curved.geometry.computeBoundingSphere()
  for (let i = 0; i < 24; i++) {
    let a = (i * pi) / 12
    cyl(gc, navy, 7 + 14 * Math.sin(a), 8, 14 * Math.cos(a), 0.16, 16)
  }
  for (let j = 0; j < 4; j++) cyl(gc, navy, 7, 4 * j + 4, 0, 14.2, 0.25)
  entrance(p, plant)
  const chapel = at(1286, 487)
  box(chapel, white, 0, 12, 0, 3.6, 24, 2.4)
  for (const side of [-1, 1]) box(chapel, stone, side * 2.1, 12, 0, 0.6, 24, 3.4)
  for (let j = 0; j < 4; j++) box(chapel, navy, 0, 15 + j * 1.9, 1.24, 1.59, 1.29, 0.17)
  const ss = at(1170, 559)
  ss.rotation.y = -Math.PI / 4
  box(ss, stone, 0, 8, -3, 34, 16, 9)
  const turquoise = new T.MeshPhongMaterial({
    color: 0x1d807f,
    envMap: sky,
    reflectivity: 0.24,
    combine: T.MixOperation,
  })
  box(ss, turquoise, 0, 8, 1.57, 32, 15, 0.16)
  label(ss, 'W E L C O M E   T O', 0, 14.11, 2.02, 19.6, 1.86, 0, null, '#112c3a')
  label(ss, 'FIU', 0, 9.2, 2.04, 20.3, 11.66, 0, null, '#ead5a1', 'Georgia')
  label(ss, 'FIU', 0, 9.2, 2.12, 19.43, 10.82, 0, null, '#0d2e52', 'Georgia')
  for (let j = -5; j <= 5; j++) box(ss, navy, 3 * j, 8, 1.71, 0.073, 15, 0.13)
  for (let i = 0; i < 5; i++) box(ss, white, 0, 0.12 + i * 0.2, 6 - i * 0.82, 32, 0.24 + i * 0.4, 0.9)
  for (const s of [-1, 1]) plant(0, (1176 + s * 15) * scale, (562 + s * 15) * scale, 11)
  welcomePlaza(ss, plant)
  const frost = at(1049, 734)
  cyl(frost, stone, 0, 8, 0, 18, 16)
  for (let i = 0; i < 21; i++) cyl(frost, white, 18 * Math.cos(0.3 * i), 8, 18 * Math.sin(0.3 * i), 0.22, 16)
  const entry = group(frost, -12, 0, -11)
  entry.rotation.y = -2.28
  box(entry, stone, 0, 9, -1, 30, 18, 8)
  photo(entry, 'PPFAM', 0, 8.5, 3.1, 29, 17)
  for (let j = 0; j < 3; j++) cyl(frost, 0xe4dcca, 0, j * 0.27, 0, 24 - j * 1.4, 0.46)
  for (let j = 0; j < 6; j++) plant(0, 1023 * scale + j * 3, 759 * scale + j * 3, 9)

  artsCenter(entry, plant)
  fountain(p)
  const art = at(1011, 748)
  for (let j = 0; j < 3; j++) box(art, 0xe43623, 0, 5, 0, 1.55, 12, 1.5).rotation.x = j * 1.05
  const memorial = at(886, 854)
  cyl(memorial, 0xe1d9c3, 0, 0.25, 0, 16, 0.5)
  for (let j = 0; j < 16; j++)
    cyl(memorial, white, 13 * Math.sin((j * pi) / 8), 2, 13 * Math.cos((j * pi) / 8), 0.48, 4)
  const red = at(879, 1045)
  label(red, 'RED LOT', 0, 3, 0, 10, 2.4, pi, '#9a3131')
  for (const s of [-1, 1]) cyl(red, navy, 4.5 * s, 1.3, 0, 0.15, 2.6)
  const hall = at(1088, 805)
  cyl(hall, navy, 0, 7, 0, 15, 14)
  box(hall, navy, 0, 6, -12, 24, 12, 6)
  // The Wertheim's banners hang on the curve of the drum above glass doors.
  box(hall, glazing, 0, 2.5, -15.12, 21.4, 5.01, 0.37)
  for (let j = -5; j <= 5; j++) box(hall, 0xadb3b1, j * 2.04, 2.49, -15.41, 0.14, 5.01, 0.18)
  const banners = photo(hall, 'WPAC', 0, 7.85, -15.44, 22.28, 6.68, pi)
  const pos = banners.geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const angle = pos.getX(i) / 17
    pos.setXYZ(i, 17 * Math.sin(angle), pos.getY(i), 17 * (Math.cos(angle) - 0.79))
  }
  banners.geometry.computeBoundingSphere()
  for (const sign of [-1, 1]) {
    box(hall, 0x485260, sign * 11.03, 5.76, -15.29, 1, 11.52, 1.39)
    if (sign > 0)
      for (let i = 0; i < 4; i++)
        box(hall, 0xe0d7c8, 0, 0.08 + i * 0.14, -17.65 + i * 0.61, 22, 0.17 + i * 0.28, 0.68)
  }
  box(hall, navy, 0, 12, -16.61, 22.98, 2.46, 4.42)
  label(hall, 'The Wertheim', 0, 12, -18.85, 20, 2.29, pi, null, '#fffdfa', 'Georgia')
  for (const s of [-1, 1]) {
    box(hall, stone, s * 27, 6, 0, 25, 12, 16)
    for (let i = 0; i < 5; i++) box(hall, glass, s * (15 + i * 5), 4, -8.12, 4.4, 7.9, 0.19)
    for (let k = 0; k < 4; k++) plant(0, (1088 + s * (14 + k * 6)) * scale, 804 * scale, 9)
  }

  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) arch(hall, s * (15 + i * 5), -9, 2.45, 5, white)
  const arenaEntry = group(p, 641.5, 0, 510)
  arenaEntry.rotation.y = -pi / 2
  box(arenaEntry, stone, 0, 8, 3, 42, 16, 10)
  box(arenaEntry, glazing, 0, 6.23, -2.19, 39, 12.46, 0.42)
  for (let j = -16; j <= 16; j++) box(arenaEntry, white, j * 1.16, 6.2, -2.48, 0.087, 12.4, 0.21)
  for (const y of [3.15, 4.82, 12.57]) box(arenaEntry, white, 0, y, -2.57, 39.63, 0.21, 0.52)
  for (let j = -11; j <= 11; j++) box(arenaEntry, 0xadaca0, j * 1.57, 8.73, -2.8, 0.19, 7.66, 0.6)
  box(arenaEntry, 0xd5cdc1, 0, 0.01, -11.91, 42, 0.048, 20.58)
  for (let j = -10; j <= 10; j++) box(arenaEntry, 0xa89e90, j * 2, 0.039, -11.91, 0.033, 0.012, 20.58)
  for (let j = 0; j < 10; j++) box(arenaEntry, 0xb5ad9f, 0, 0.039, -2.77 - j * 2, 42, 0.012, 0.03)
  for (let j = -4; j <= 4; j++) {
    box(arenaEntry, 0xb6b8b5, j * 4.51, 1.57, -2.68, 3.77, 3.14, 0.18)
    for (const side of [-1, 1]) {
      box(arenaEntry, glazing, j * 4.51 + side * 0.9, 1.59, -2.82, 1.71, 2.91, 0.13)
      box(arenaEntry, white, j * 4.51 + side * 0.9, 1.43, -2.94, 1.77, 0.1, 0.08)
    }
  }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) plant(0, 649 + i * 6, 510 + s * 16, 10 + i)
  label(arenaEntry, 'OCEAN BANK CONVOCATION CENTER', 0, 14.1, -2.22, 27, 1.54, pi, null, '#11264a')
  for (let j = -4; j <= 4; j++) cyl(arenaEntry, white, 4.5 * j, 6, -2.42, 0.2, 12)
  const dome = at(1098, 340)
  mesh(dome, new T.SphereGeometry(6, 22, 10, 0, 2 * pi, 0, pi / 2), 0x284b69, 0, 14, 0)
  const arena = at(493, 426)
  mesh(arena, new T.SphereGeometry(1, 32, 10, 0, 2 * pi, 0, pi / 2), 0xb4bbbf, 0, 16, 0, 43, 6, 34)
  const pca = group(p, 988, 0, 295)
  for (let i = 0; i < 3; i++) {
    box(pca, 0xab3846, 0, 3.6 + i * 4.2, 0, 21, 1.8, 16)
    box(pca, stone, 0, 4.6 + i * 4.2, 0, 21.3, 0.18, 16.35)
  }
  for (let i = 0; i < 190; i++)
    plant(
      i % 7 === 0 ? 0 : 1,
      (547 + Math.sin(i * 2.4) * Math.sqrt(i) * 5.6) * scale,
      (690 + Math.cos(i * 2.4) * Math.sqrt(i) * 5.4) * scale,
      6 + (i % 7),
    )
}
function entrance(p, plant) {
  const g = group(p, 1088 * scale, 0, 548 * scale)
  g.rotation.y = pi
  const pink = 0xe9c6ad
  box(g, pink, 0, 6.35, 0, 54, 12.7, 43)
  box(g, stone, 0, 7, -18, 22, 14, 11)
  box(g, pink, 0, 14, -16, 16, 8, 12)
  mesh(g, new T.ConeGeometry(12, 2.35, 4), 0xba6044, 0, 19.1, -16).rotation.y = pi * 0.25
  curtain(g, 0, 4, -23.75, 12, 7.8, 6)
  for (let j = 0; j < 23; j++) {
    const a = (j - 11) * 0.061
    const r = 10.8
    box(g, navy, r * Math.sin(a), r * Math.cos(a) - 2, -24.4, 0.74, 1.57, 1.3).rotation.z = -a
  }
  const title = 'GRAHAM CENTER'
  for (let j = 0; j < title.length; j++) {
    const a = (j - 6) * 0.097
    const c = label(g, title[j], -10.8 * Math.sin(a), 10.8 * Math.cos(a) - 2, -25.12, 1.12, 1.28, pi, null)
    c.rotation.z = -a
  }
  for (const side of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      box(g, glass, (13 + 3.75 * k) * side, 4, -21.6, 3.34, 7.83, 0.3)
      box(g, white, (11.4 + 3.75 * k) * side, 4, -22, 0.62, 8, 0.83)
    }
    box(g, white, side * 19, 8, -22.25, 16, 0.56, 1.9)
  }
  const clock = group(g, 0, 15.93, -23.54)
  for (const [r, z, c] of [
    [1.68, 0, navy],
    [1.52, -0.11, white],
  ])
    cyl(clock, c, 0, 0, z, r, 0.18).rotation.x = pi * 0.5
  for (let i = 0; i < 12; i++)
    box(
      clock,
      navy,
      1.28 * Math.sin((i * pi) / 6),
      1.28 * Math.cos((i * pi) / 6),
      -0.26,
      0.085,
      0.24,
      0.1,
    ).rotation.z = (-i * pi) / 6
  box(clock, navy, 0.23, 0.29, -0.31, 0.12, 0.8, 0.09).rotation.z = -0.65
  box(clock, navy, -0.45, 0.27, -0.32, 1.09, 0.095, 0.09).rotation.z = -0.55
  grahamPlaza(g, plant)
  for (let j = 0; j < 6; j++) box(g, white, 0, 0.12 + j * 0.15, -28 + j * 0.55, 18, 0.19 + j * 0.28, 0.7)
}

// Home plates and foul lines follow the diamonds on the Navigate plan.
function sportsFields(at) {
  const turf = 0x37794a
  for (const [x, z, r, dir, code] of [
    [234, 343, 75, 0, 'SC'],
    [375, 683, 96, 0, 'BBS'],
    [379, 952, 98, -1],
    [409, 952, 98, 0],
    [409, 984, 98, 1],
    [379, 984, 98, 2],
  ]) {
    const g = at(x, z)
    g.rotation.y = (-dir * pi) / 2
    const radius = r * scale
    const arc = (start, end, c, y, offset = 0) => {
      const disk = new T.RingGeometry(start, end, 36, 1, 0, pi / 2)
      mesh(g, disk, c, offset, y, -offset).rotation.x = -pi / 2
    }
    arc(0, radius, turf, 0.024)
    arc(radius - 3.3, radius, 0xca9963, 0.04)
    const base = code === 'SC' ? 18.3 : 27.4
    arc(0, base * 1.72, 0xd69053, 0.047)
    if (code !== 'SC') box(g, turf, base / 2, 0.055, -base / 2, base - 4, 0.011, base - 4)
    cyl(g, 0xcd8448, base / 2, 0.071, -base / 2, 3.1, 0.02)
    for (const i of [0, base]) for (const j of [0, base]) box(g, white, i, 0.1, -j, 0.51, 0.04, 0.51)
    for (const j of [0, 1]) {
      box(
        g,
        white,
        (j * radius) / 2,
        0.082,
        (-(1 - j) * radius) / 2,
        j ? radius : 0.17,
        0.018,
        j ? 0.17 : radius,
      )
      cyl(g, yellow, j * radius, 3.5, -(1 - j) * radius, 0.11, 7)
    }
    if (!code) continue
    for (let i = 0; i < 28; i++) {
      const a = ((i + 0.5) * pi) / 56
      box(
        g,
        navy,
        radius * Math.cos(a),
        1.22,
        -radius * Math.sin(a),
        0.23,
        2.45,
        (radius * pi) / 56 + 0.1,
      ).rotation.y = a
    }
    const stand = group(g, -6, 0, 6)
    stand.rotation.y = (3 * pi) / 4
    const width = code === 'SC' ? 24 : 36
    for (let j = 0; j < 7; j++)
      box(stand, j % 2 ? navy : 0xc6cfd9, 0, 0.5 + j * 0.39, -j * 0.61, width, 1, 0.67)
    box(stand, navy, 0, 6, -4.6, width, 7, 1.4)
    photo(stand, code, 0, 6, -3.84, width - 0.2, 6.9)
    box(stand, white, 0, 9.6, -3, width + 0.5, 0.25, 4.8)
  }
  for (const [x, z] of [
    [411, 536],
    [482, 543],
    [448, 151],
    [517, 173],
    [567, 1047],
    [626, 1047],
    [686, 1047],
  ]) {
    const pitch = at(x, z),
      w = 55 * scale,
      d = 88 * scale
    for (let j = 0; j < 10; j++)
      box(pitch, j % 2 ? turf : 0x408656, 0, 0.011, ((j - 4.5) * d) / 10, w, 0.035, d / 10)
    for (const s of [-1, 1]) {
      box(pitch, white, s * (w / 2 - 1), 0.055, 0, 0.15, 0.02, d - 2)
      box(pitch, white, 0, 0.055, s * (d / 2 - 1), w - 2, 0.02, 0.15)
      box(pitch, white, 0, 0.055, s * (d / 2 - 15), 34, 0.02, 0.15)
      for (const k of [-1, 1]) box(pitch, white, 17 * k, 0.055, s * (d / 2 - 8), 0.15, 0.02, 14)
      box(pitch, white, 0, 2.44, s * (d / 2 - 1), 7.32, 0.13, 0.13)
      for (const k of [-1, 1]) cyl(pitch, white, 3.66 * k, 1.22, s * (d / 2 - 1), 0.07, 2.44)
    }
    box(pitch, white, 0, 0.055, 0, w - 2, 0.02, 0.15)
    mesh(pitch, new T.RingGeometry(9, 9.15, 32), white, 0, 0.056, 0).rotation.x = -pi / 2
  }
  for (const [x, z, turn] of [
    [265, 384, false],
    [343, 329, true],
  ]) {
    const courts = at(x, z)
    if (turn) {
      courts.rotation.y = pi / 2
      courts.scale.x = 0.76
    }
    box(courts, 0x439778, 0, 0.01, 0, 108, 0.055, 38)
    for (let j = -2; j <= 2; j++) {
      const x = j * 20
      box(courts, 0x337fba, x, 0.06, 0, 14, 0.02, 26)
      box(courts, navy, x, 0.53, 0, 13, 0.94, 0.075)
      for (const s of [-1, 1]) {
        for (const w of [4.12, 5.49]) box(courts, white, x + s * w, 0.08, 0, 0.1, 0.02, 23.8)
        box(courts, white, x, 0.08, 11.9 * s, 11, 0.02, 0.11)
        box(courts, white, x, 0.08, 6.4 * s, 8.25, 0.02, 0.11)
      }
    }
  }
}

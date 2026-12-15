import { group, box, cyl, label, navy, yellow, white } from '../../art.js'
import { glazing } from '../../materials.js'
import { scale } from '../../streets.js'
import { photo } from '../../facades.js'
const pi = Math.PI,
  stone = 0xe4d6bb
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
export function pitbullStadium(p, plant) {
  const at = (x, z) => group(p, x * scale, 0, z * scale)
  const stadiumSite = at(644, 844)
  stadiumSite.scale.set(1.6, 1.35, 1.56)
  stadium(stadiumSite, 0, 0)
  photo(stadiumSite, 'PBST', -60.26, 16, 0, 24, 11, pi / 2)
}

import { MeshBasicMaterial, SRGBColorSpace, TextureLoader } from 'three'
import { box, label, labelPanel, mesh } from '../../art.js'

const seal = new TextureLoader().load('./sites/041-NOAA/badge.svg')
seal.colorSpace = SRGBColorSpace
const badge = new MeshBasicMaterial({ map: seal, alphaTest: 0.45 })

const steel = 0x728c98,
  trim = 0xa5cee0,
  sill = 0x8f9392,
  shade = 0x3c484e,
  glass = 0x263741

function entrance(p, { front, panel }) {
  mesh(p, labelPanel, badge, 29.9, 5.47, 66.72, 1.37, 1.37)
  // Dark underside of the projecting medallion and the shallow round
  // relief on the National Weather Service wall to the right.
  for (const [x, y, z, r, paint] of [
    [29.89, 5.4, 66.62, 0.67, 0x8c8983],
    [34.33, 2.55, 58.63, 0.67, 0xb1b0a9],
  ]) {
    const rim = (a) => [x + r * Math.sin(a), y + r * Math.cos(a), z]
    for (let i = 0; i < 16; i++) panel(paint, [x, y, z], rim((i * Math.PI) / 8), rim(((i + 1) * Math.PI) / 8))
  }
  label(p, 'National Weather Service', 37.14, 3.06, 58.65, 5.03, 0.36, 0, null, '#777674')
  // Twin glass leaves, transom, sidelights, pulls and metal head.
  for (const x of [27.61, 28.86, 29.9, 30.94, 32.19]) front(steel, x - 0.045, x + 0.045, 0.07, 3, 56.85)
  for (const y of [0.09, 2.32, 2.94]) front(steel, 27.57, 32.23, y, y + 0.078, 56.86)
  for (const x of [29.74, 30.02]) front(0xd1d6d7, x, x + 0.055, 0.92, 1.41, 56.89)
  for (const x of [27.67, 30.99])
    for (let i = 0; i < 6; i++) front(0x586670, x, x + 1.15, 1.31 + i * 0.17, 1.36 + i * 0.17, 56.84)

  for (let i = 0; i < 8; i++) {
    const x = i === 7 ? 29.9 : 7.875 + 3.05 * i
    front(trim, x - 1.1, x + 1.1, 3.81, 3.91, 67.66)
    front(0x52728b, x - 1.06, x + 1.06, 3.6, 3.67, 67.65)
  }
  for (const x of [27.95, 31.85]) {
    for (const y of [1.3, 2.6, 5.22, 6.58]) front(0xb3aa9e, x - 0.62, x + 0.62, y, y + 0.024, 66.613)
  }
  for (const x of [27.66, 32.14]) box(p, steel, x, 3.54, 60.6, 0.14, 0.16, 7.86)
}

// The western windows form short triplets between deep concrete returns.
// The east elevation has much less glass, with hoods over separate groups.
function windows(faces, close) {
  function bank(x, z, width, count, dir) {
    const end = z + width,
      back = x + dir * 0.035,
      lip = x + dir * 0.51
    faces.side(glass, z, end, 1.31, 2.99, back)
    for (let i = 1; i < count; i++) {
      const v = z + (width * i) / count
      faces.side(0xbab8b0, v - 0.1, v + 0.1, 1.29, 3, back + 0.023 * dir)
    }
    faces.panel(steel, [x, 3.24, z], [lip, 2.98, z], [lip, 2.98, end], [x, 3.24, end])
    close.side(shade, z, end, 2.82, 2.99, lip)
    close.side(sill, z, end, 1.24, 1.36, x + dir * 0.16)
    for (const v of [z, end]) close.front(sill, x, x + dir * 0.18, 1.23, 3.16, v)
    for (let i = 0; i < 4; i++) close.side(0x586a71, z, end, 1.55 + i * 0.3, 1.6 + i * 0.3, x + dir * 0.087)
  }
  for (const z of [1.65, 11.4, 21.2, 31, 40.8]) bank(0, z, 7.89, 3, -1)
  for (const [z, width] of [
    [10.9, 3.65],
    [20.2, 8.12],
    [31.8, 4.5],
    [43.8, 5],
    [51.8, 3.96],
  ])
    bank(40.8, z, width, width > 6 ? 3 : 2, 1)
  for (const z of [9.62, 19.37, 29.12, 38.87, 48.62])
    for (const x of [-0.046, 40.846]) faces.side(0x9c988f, z, z + 0.11, 0.12, 5.46, x)
  for (const x of [11.9, 16.45, 21, 25.55]) {
    faces.front(shade, x - 1.54, x + 1.54, 1.14, 3.12, 57.24)
    for (let i = 0; i < 9; i++)
      close.front(0x879397, x - 1.54, x + 1.54, 1.35 + 0.18 * i, 1.39 + 0.18 * i, 57.28)
  }
}

export function elevations(p, faces, near) {
  entrance(p, faces)
  windows(faces, near)
}

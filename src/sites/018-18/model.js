import { box, group, label } from '../../art.js'
import { playingField } from './field.js'
import { panels } from './panels.js'
import { aisles, approaches, northEnd, press, southEnd } from './plan.js'
import { touchline } from './touchline.js'

const steel = 0x354451
const alloy = 0xd3d6d4
const blue = 0x102c52
const gold = 0xd9ad57
const half = Math.PI / 2

function grandstand(root, skin) {
  const length = southEnd - northEnd
  const step = (length - 0.2) / 10
  // The sloping soffit is open at the rear. Keep the uprights separate
  // so a walk under the last few rows can continue through both ends.
  skin.quad(steel, [439, 4.24, northEnd], [449, 0.02, northEnd], [449, 0.02, southEnd], [439, 4.24, southEnd])
  for (let i = 0; i <= 10; i++) {
    const z = northEnd + 0.1 + i * step
    box(root, steel, 439.08, 2.25, z, 0.19, 4.5, 0.16)
    // Each diagonal has a low tie bar. Its footprint also keeps players
    // from walking through the sheet-metal braces under the stand.
    box(root, steel, 441.8, 0.2, z, 5.45, 0.1, 0.12)
    skin.face(steel, 444.52, 0, z - 0.08, 2.1, 0.16)
    skin.quad(steel, [444.45, 0, z], [444.59, 0, z], [444.59, 2.1, z], [444.45, 2.1, z])
    skin.quad(0x697886, [439, 4.24, z], [444.52, 1.94, z], [444.52, 1.73, z], [439, 4.03, z])
    skin.quad(0x667684, [439, 0.3, z], [444.52, 1.87, z], [444.52, 2.03, z], [439, 0.46, z])
  }

  for (let i = 0; i < 10; i++) {
    const z = northEnd + 0.1 + i * step
    for (const side of [-1, 1]) {
      const y = side < 0 ? 2.65 : 4.17
      skin.quad(
        0x788490,
        [439, y, z],
        [439, y + 0.12, z],
        [439, y - 1.52 * side + 0.12, z + step],
        [439, y - 1.52 * side, z + step],
      )
    }
  }
  const breaks = [northEnd, ...aisles.flatMap((z) => [z - 0.55, z + 0.55]), southEnd]
  for (let row = 0; row < 16; row++) {
    const x = 448.69 - row * 0.615
    const y = 0.42 + row * 0.275
    for (const z of [northEnd + 0.02, southEnd - 0.02])
      skin.quad(steel, [x - 0.11, y, z], [x - 0.03, y, z], [x - 0.03, y + 0.32, z], [x - 0.11, y + 0.32, z])
    skin.flat(0x506171, x - 0.308, northEnd, y, 0.616, length)
    skin.face(0x1e3446, x + 0.307, y - 0.275, northEnd, 0.275, length)
    for (let j = 0; j < breaks.length; j += 2) {
      const z = breaks[j],
        d = breaks[j + 1] - z
      skin.flat(alloy, x - 0.27, z, y + 0.34, 0.32, d)
      skin.face(0xbfc6c6, x + 0.05, y + 0.235, z, 0.105, d)
    }
    for (const z of aisles) {
      skin.flat(0x909da6, x, z - 0.55, y + 0.13, 0.31, 1.1)
      skin.face(0x7d8a94, x + 0.31, y, z - 0.55, 0.13, 1.1)
    }
  }
  for (const z of [northEnd, southEnd]) {
    for (const h of [0.89, 1.4])
      skin.quad(steel, [439, h + 4.34, z], [449, h - 0.12, z], [449, h - 0.04, z], [439, h + 4.42, z])
    for (let i = 0; i < 6; i++) {
      const x = 439.2 + 1.91 * i,
        y = 4.46 - 0.854 * i
      skin.quad(steel, [x, y, z], [x + 0.08, y, z], [x + 0.08, y + 1.18, z], [x, y + 1.18, z])
    }
  }

  // White infill on either side of the timber-fronted filming platform.
  for (const [start, end] of [
    [northEnd, press - 3.85],
    [press + 3.85, southEnd],
  ]) {
    const center = (start + end) / 2
    box(root, 0xedece3, 438.92, 5.12, center, 0.07, 1.05, end - start)
    for (const y of [4.68, 5.68]) box(root, steel, 438.94, y, center, 0.12, 0.075, end - start)
    for (let i = 0; i <= 8; i++) {
      const z = start + ((end - start) * i) / 8
      skin.face(steel, 438.87, 4.59, z, 1.12, 0.075)
      skin.face(steel, 439, 4.59, z, 1.12, 0.075)
    }
  }
}

function mediaDeck(root) {
  const g = group(root, 0, 0, press)
  const skin = panels()
  for (const z of [-3.6, 3.6]) {
    box(g, steel, 436, 2.4, z, 0.18, 4.8, 0.18)
    skin.quad(steel, [436, 2.78, z], [439, 4.54, z], [439, 4.74, z], [436, 2.98, z])
  }
  box(g, blue, 437.5, 4.71, 0, 3.63, 0.34, 7.72)
  box(g, blue, 436.48, 5.95, 0, 1.6, 2.28, 7.56)
  box(g, 0x1a3440, 437.36, 6.27, 0, 0.14, 1.42, 7.28)
  box(g, gold, 435.59, 6.96, 0, 0.16, 0.21, 7.7)
  box(g, 0x102038, 435.64, 5.02, 0, 0.13, 0.18, 7.71)
  label(g, 'FIU', 435.61, 5.98, 0, 3.12, 1.88, -half, null, '#f6f0dd', 'Georgia')
  for (let k = -3; k <= 3; k++) skin.face(steel, 437.47, 5.59, k * 1.2, 1.45, 0.075)
  for (const s of [-1, 1]) {
    box(g, 0xb8b5a7, 439.08, 6.1, 3.76 * s, 0.084, 2.46, 0.084)
    box(g, 0x5b4b3e, 438.33, 5.44, 3.76 * s, 1.78, 1.04, 0.1)
  }
  for (let i = 0; i <= 36; i++)
    skin.face(
      i % 6 === 0 ? 0x665443 : 0x957c63,
      439.22,
      4.88,
      (i - 18) * 0.207,
      1.04,
      i % 6 === 0 ? 0.13 : 0.072,
    )
  for (const y of [4.95, 5.98]) box(g, 0x594431, 439.22, y, 0, 0.18, 0.11, 7.67)
  for (const s of [-1, 1]) {
    box(g, 0xf8f6e9, 437.32 + 0.9 * s, 7.64, 0, 1.91, 0.12, 8.04).rotation.z = -0.32 * s
    box(g, 0xeae7dc, 437.32 + 1.79 * s, 7.16, 0, 0.09, 0.31, 8.04)
  }
  skin.install(g)
}

function westApproach(root, plant, skin) {
  const { west, northwest, north } = approaches
  const walk = (x, z, w, d) => skin.flat(0xcac5b6, x - w / 2, z - d / 2, 0.058, w, d)
  walk(west.x + 1.3, west.z, 2.6, west.width)
  walk(northwest.x, (northwest.z + 613) / 2, northwest.width, 613 - northwest.z)
  walk(north.x, north.z + 1.35, north.width, 2.7)
  walk(436, 637, 6.8, 48)
  walk(444, 617.74, 9.2, 1.72)
  walk(444, 659.16, 9.2, 1.92)
  walk(438.2, 604, 6.4, 4.2)

  // The open west and northwest gates meet the gravel spur and the palm walk.
  function panel(x, z, w, d) {
    box(root, blue, x, 1.04, z, w, 2.08, d)
    box(root, steel, x, 2.12, z, w + 0.02, 0.065, d + 0.02)
  }
  for (const [a, b] of [
    [573.55, west.z - 1.6],
    [west.z + 1.6, 688.7],
  ])
    panel(432.35, (a + b) / 2, 0.09, b - a)
  for (const [a, b] of [
    [435.3, north.x - 2.15],
    [north.x + 2.15, 534.55],
  ])
    panel((a + b) / 2, 574, b - a, 0.09)
  for (const z of [580, 588, 596, 604, 612, 620, 628, 646, 654, 662, 670, 678, 686])
    skin.face(steel, 432.29, 0, z, 2.16, 0.085)
  for (const s of [-1, 1]) {
    const z = west.z + s * 1.69
    box(root, steel, 432.35, 1.28, z, 0.18, 2.56, 0.18)
    box(root, gold, 432.35, 2.53, z, 0.22, 0.13, 0.22)
    box(root, gold, 432.27, 1.04, z + s * 1.05, 0.025, 2.05, 0.54).rotation.x = 0.23
    box(root, 0xf1ecdf, 432.27, 1.04, z + s * 1.51, 0.025, 2.05, 0.12).rotation.x = 0.23
  }
  label(root, 'FIU SOCCER', 432.28, 1.2, 643.2, 3.82, 0.74, -half, null)
  for (const [z, h] of [
    [612.2, 6.8],
    [616.1, 6.1],
    [645.5, 5.9],
    [650.25, 6.8],
    [655, 6.1],
  ])
    plant(0, 433.03, z, h)

  // Clipped hedge wraps around the two ends, with paths behind the returns.
  const hedge = (x, z, w, d) => {
    box(root, 0x43582a, x, 0.67, z, w, 1.34, d)
    box(root, 0x759335, x, 1.45, z, w + 0.08, 0.26, d + 0.08)
  }
  hedge(450.36, 638.5, 1.58, 48.3)
  hedge(443.56, 615.65, 12, 2.31)
  hedge(443.56, 661.38, 12, 2.5)
  for (let j = 0; j < 27; j++) {
    const z = 614.45 + 1.78 * j
    skin.face([0x58732d, 0x57702b, 0x506c26][j % 3], 451.165, 0.19, z, 1.18, 1.78)
  }
}

export function soccerStadium(root, plant, wings, mainFaces) {
  const skin = panels()
  grandstand(root, skin)
  mediaDeck(root)
  westApproach(root, plant, skin)
  skin.install(root)
  playingField(root)
  touchline(root)
}

// Built once with the rest of the complex. Keep the skyline hook for callers.
export function soccerStand(root) {}

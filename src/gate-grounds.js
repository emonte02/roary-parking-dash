import { frame } from './gate-masonry.js'
import { finish } from './gate-finish.js'

const pale = 0xe6d4b2,
  white = 0xffffff

// Cream soldier courses between the diagonal paver fields. Follow the
// tapered median and stop at the curb, preserving the painted crossings.
function approach(sheet, p, sections) {
  for (let j = 1; j < sections.length; j++) {
    const [z, l, r] = sections[j - 1],
      [end, a, b] = sections[j]
    function strip(color, x, u, v, w, patch) {
      sheet.quad(color, p(x, 0.073, z), p(v, 0.073, end), p(w, 0.073, end), p(u, 0.073, z), patch)
    }
    strip(pale, l - 0.18, l + 0.16, a - 0.18, a + 0.16)
    strip(pale, r - 0.16, r + 0.18, b - 0.16, b + 0.18)
    strip(white, l + 0.16, r - 0.16, a + 0.16, b - 0.16, finish.brick)
  }
}

// Short square concrete foot, dark shaft, cap and projecting lamp.
export function lamp(sheet, x, z, angle, banner = false) {
  const p = frame(x, z, angle)
  sheet.course(p, 0xc4b8a3, 0.22, 0.22, 0, 0.68, true)
  sheet.course(p, 0x494344, 0.068, 0.068, 0.68, 8.1)
  sheet.barriers.push([x, z, 0.3, angle, 0, 8.1, 0.3])
  sheet.flat(p, 0x4b4541, -0.2, 0.2, -0.2, 1.23, 8.1)
  sheet.flat(p, 0xc9c6b7, -0.2, 0.2, -0.2, 1.23, 8.06, undefined, true)
  if (banner)
    for (const back of [true, false]) sheet.face(p, white, 0.07, 1.04, 4.66, 6.6, 0, finish.flag, back)
}

export function northGarden(sheet, plant) {
  const p = frame(0, 0, 0)
  const west = [],
    east = []
  for (let i = 0; i <= 7; i++) {
    const z = 80 + i * 4.95
    west.push([z, 930.61 + 0.01 * (z - 80), 939.24 + 0.004 * (z - 79)])
    east.push([
      z,
      940.66 + 0.014 * (z - 79) + Math.max(0, z - 93) * 0.13 + Math.max(0, z - 104) * 0.042,
      953.46 + (z - 80) * 0.02 - Math.max(0, z - 103) * 0.1,
    ])
  }
  approach(sheet, p, west)
  approach(sheet, p, east)
  for (const s of [-1, 1]) {
    const edge = s === 1 ? 958.9 : 925.5
    const pos = (d, t) => [edge + s * d, t - 0.02 * s * d]
    for (let j = 0; j < 4; j++) {
      const z = 78.9 + j * 8.78
      plant(0, edge, z, 11.6 + 1.05 * Math.sin(j * 4 + s))
      for (let k = -2; k <= 2; k++) plant(2, edge + s * 1.54, z + 0.85 * k, 0.8)
    }
    lamp(sheet, edge + s * 0.82, 92.4, (-s * Math.PI) / 2)
    // Three radiating rows of silver fans separated by low clipped
    // beds and narrow buff stone bands. Keep the central sightline open.
    function bed(d, z, drop) {
      return pos(d, z - drop * (d * 0.012 + d * d * 0.00048))
    }
    for (let j = 0; j < 3; j++) {
      const n = 4 + j
      const z = 84.9 + 7.58 * j
      for (let k = 0; k < n; k++) {
        const [x, v] = bed(3.25 + 5.38 * k, z, 18.5)
        plant(4, x, v, 8.9 + 0.71 * Math.sin(k * 4 + j + s))
      }
      for (let i = 0; i < 9 + j * 2; i++) {
        const [x, v] = bed(2.63 * i, z + 3.8, 18.5)
        const [a, b] = bed(2.63 * (i + 1), z + 3.8, 18.5)
        const angle = Math.atan2(v - b, a - x)
        const q = frame((x + a) / 2, (v + b) / 2, angle)
        const w = Math.hypot(a - x, b - v) / 2 + 0.025
        sheet.flat(q, pale, -w, w, -0.27, 0.27, 0.032)
        const color = [0x889641, 0x526b28, 0x983855][j]
        const low = j === 2 ? 0.41 : 0.32
        sheet.flat(q, color, -w, w, -1.29, -0.29, low, finish.hedge)
        sheet.face(q, color, -w, w, -0.05, low, -0.29, finish.hedge)
        sheet.face(q, color, -w, w, -0.05, low, -1.29, finish.hedge, true)
        if (!i || i === 8 + j * 2) {
          const end = frame(i ? a : x, i ? b : v, angle + Math.PI / 2)
          sheet.face(end, color, 0.29, 1.29, -0.05, low, 0, finish.hedge, !i)
        }
      }
    }
    // Oak canopy behind the wings, with a gap framing the two lanes.
    for (let j = 0; j < 8; j++) {
      const [x, v] = pos(2.8 + j * 4.65, 121.1 - j * j * 0.32)
      plant(1, x, v, 10.9 + Math.sin(j * 3.8))
    }
    // The inbound lane flares west to the booth at the end of the grove.
    for (let j = 0; j < (s < 0 ? 4 : 5); j++)
      plant(1, edge + s * (2.4 + j), 130 + j * 7, 11.8 + 0.95 * Math.cos(j))
    for (let j = 0; j < 6; j++) {
      const x = 942 + s * (9.88 + 0.07 * j)
      plant(0, x, 170.5 + j * 6.5, 10.36 + Math.sin(j))
    }
  }
  for (let i = 0; i < 5; i++) plant(0, 941.89 + i * 0.16, 121.1 + 6.8 * i, 7.25 + Math.sin(i) * 0.48)
}

export function eastGarden(sheet, plant) {
  // Looking west, positive local Z runs from 107th towards the circle.
  const p = frame(1711.7, 0, -Math.PI / 2)
  approach(sheet, p, [
    [0, 795.19, 806.98],
    [5.9, 794.95, 806.75],
    [11.8, 794.6, 806.15],
  ])
  approach(sheet, p, [
    [0, 809.92, 824.9],
    [5.9, 809.84, 824.62],
    [11.8, 809.56, 824.16],
  ])
  for (let j = 0; j < 9; j++) {
    const x = 1704.2 - j * 9.22
    plant(4, x, 808.1 - 0.035 * (1704 - x), 8.7 + 0.54 * Math.cos(j))
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      // Leave the north access drive into the lot clear of both rows.
      const x = 1696.6 - (s < 0 ? 7.54 : 7.89) * j
      const z = s < 0 ? 788.19 - 0.047 * (1696 - x) : 830.05 - 0.048 * (1696 - x)
      plant(0, x, z - 3.06, 10.27 + Math.sin(j + s))
      plant(0, x - 0.16, z + 3.09, 10.72 + Math.cos(j))
      if (j % 3 === 0) lamp(sheet, x + 2.3, z - s * 3.34, Math.PI / 2, true)
    }
    const z = s === 1 ? 839.1 : 780.1
    plant(0, 1716.2, z, 7.44)
    for (let j = 0; j < 17; j++) {
      const t = 1.92 + j * 0.228
      plant(2, 1716 + 2.98 * Math.cos(t), z + s * 2.85 * Math.sin(t), 1.13)
    }
    for (let j = 0; j < 7; j++) plant(1, 1699 + 2.3 * j, z + s * 8.3, 7.4 + Math.sin(j * 2.8))
    for (let i = 0; i < 22; i++) plant(2, 1699 - 1.96 * i, z + s * (1.18 - 0.12 * i), 1.35)
  }
}

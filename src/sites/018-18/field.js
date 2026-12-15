import { box, group, label } from '../../art.js'
import { pitch } from './plan.js'
import { panels } from './panels.js'

const chalk = 0xf1f1df
const half = Math.PI / 2
const grass = 0.072
const paint = grass + 0.026

function markings(sheet, w, d) {
  // Use the same brush width for arcs, corner quadrants and straight lines.
  const brush = 0.125
  function arc(x, z, r, from, to, n) {
    const point = (a, offset) => [x + (r + offset) * Math.cos(a), paint, z + (r + offset) * Math.sin(a)]
    for (let j = 0; j < n; j++) {
      const a = from + ((to - from) * j) / n,
        b = from + ((to - from) * (j + 1)) / n
      sheet.quad(chalk, point(a, 0), point(a, -brush), point(b, -brush), point(b, 0))
    }
  }
  const line = (x, z, w, d) => sheet.flat(chalk, x - w / 2, z - d / 2, paint, w, d)
  line(0, 0, 2 * w, brush)
  line(0, 0, 0.32, 0.32)
  arc(0, 0, 9.15, 0, 4 * half, 52)
  for (const s of [-1, 1]) {
    line(w * s, 0, brush, 2 * d)
    line(0, d * s, 2 * w, brush)
    line(0, (d - 10.97) * s, 0.32, 0.32)
    const theta = Math.acos((16.46 - 10.97) / 9.15)
    arc(0, (d - 10.97) * s, 9.15, -s * half - theta, -s * half + theta, 15)
    for (const [width, depth] of [
      [40.23, 16.46],
      [18.29, 5.49],
    ]) {
      line(0, s * (d - depth), width, brush)
      for (const side of [-1, 1]) line((side * width) / 2, s * (d - depth / 2), brush, depth)
    }
    for (const side of [-1, 1]) {
      const mid = Math.atan2(-s, -side)
      arc(side * w, s * d, 0.915, mid - half / 2, mid + half / 2, 5)
    }
  }
}

function goal(root, sheet, z, dir) {
  const back = z + dir * 2.12
  for (const x of [-3.66, 3.66]) {
    box(root, chalk, x, 1.3, z, 0.119, 2.46, 0.119)
    box(root, 0xc1c9c3, x, 1.04, back, 0.075, 1.96, 0.075)
    box(root, chalk, x, 0.15, (z + back) / 2, 0.08, 0.11, 2.12)
    sheet.quad(chalk, [x, 2.48, z], [x, 2.55, z], [x, 2.06, back], [x, 1.99, back])
  }
  box(root, chalk, 0, 2.54, z, 7.43, 0.12, 0.12)
  box(root, 0xb4c0bf, 0, 0.15, back, 7.38, 0.11, 0.08)
  // Open goal mouth. The receding roof of the net runs to a lower back bar.
  for (let k = -11; k <= 11; k++) {
    const x = (3.66 / 11) * k
    sheet.quad(0xc4ceca, [x, 0.16, back], [x + 0.022, 0.16, back], [x + 0.022, 2, back], [x, 2, back])
    sheet.quad(0xc4ceca, [x, 2, back], [x + 0.022, 2, back], [x + 0.022, 2.54, z], [x, 2.54, z])
  }
  for (let j = 1; j <= 7; j++) {
    const y = 0.12 + j * 0.27
    sheet.quad(chalk, [-3.66, y, back], [3.66, y, back], [3.66, y + 0.024, back], [-3.66, y + 0.024, back])
    for (const x of [-3.66, 3.66])
      sheet.quad(chalk, [x, y, back], [x, y + 0.024, back], [x, y * 1.23 + 0.024, z], [x, y * 1.23, z])
  }
}

export function playingField(root) {
  const field = group(root, pitch.x, 0, pitch.z)
  field.rotation.y = pitch.yaw
  const sheet = panels()
  const w = pitch.width / 2,
    d = pitch.length / 2
  const stripe = (pitch.width + 10) / 16
  for (let i = 0; i < 16; i++)
    sheet.flat(
      [0x537934, 0x638842, 0x537d3c, 0x61863f][i % 4],
      (i - 8) * stripe,
      -d - 5,
      grass,
      stripe,
      2 * d + 10,
    )
  markings(sheet, w, d)
  for (const s of [-1, 1]) goal(field, sheet, s * d, s)
  sheet.install(field)
  // Face the wordmark toward the west grandstand.
  label(field, 'FIU', 0, paint + 0.013, 0, 7.55, 3.8, -half, null, '#0c2e5d', 'Georgia').rotateX(-half)
}

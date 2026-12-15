import { ExtrudeGeometry, Shape } from 'three'
import { box, group, label, mesh, white, yellow } from '../../art.js'

const stone = 0xe1c6ae,
  ivory = 0xf1e3d2,
  joint = 0xc3a990
const reveal = 0x20292f,
  metal = 0x596266
const half = Math.PI / 2

// Keep the shared apron arrows and stripe endpoints through the cutaway.
function apron(p, gate) {
  const w = gate.width
  for (const side of [-1, 1]) box(p, white, side * (w / 2 - 0.32), 0.092, 1.2, 0.12, 0.02, 6.3)
  const two = gate.flow === 'both'
  if (two) box(p, yellow, 0, 0.093, 1.1, 0.14, 0.022, 6.6)
  for (const dir of two ? [-1, 1] : [gate.flow === 'out' ? -1 : 1]) {
    const arrow = group(p, two ? (dir * w) / 4 : 0, 0.099, 2.49)
    if (dir < 0) arrow.rotation.y = Math.PI
    box(arrow, white, 0, 0, 0.05, 0.27, 0.022, 2.35)
    for (const s of [-1, 1]) box(arrow, white, s * 0.34, 0, -0.67, 0.26, 0.022, 1.31).rotation.y = s * 0.65
  }
}

// Segmental arch in the stone spandrel. Leave the red tympanum set
// behind the voussoirs, above a separate working clearance beam.
function spandrel() {
  const s = new Shape()
  s.moveTo(-7.4, 3.82)
  s.lineTo(-5.3, 3.82)
  s.lineTo(-5.3, 4.12)
  s.quadraticCurveTo(0, 10.15, 5.3, 4.12)
  s.lineTo(5.3, 3.82)
  s.lineTo(7.4, 3.82)
  s.lineTo(7.4, 7.88)
  s.lineTo(-7.4, 7.88)
  s.closePath()
  return new ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: false, curveSegments: 22 })
}
const arch = spandrel()

export function blindArch(p) {
  // Same spring and crown proportions as the gates, scaled down to fit
  // between the jambs of the closed panels on the conservatory walk.
  mesh(p, arch, stone, 0, 3.82 * (1 - 0.62), -0.13, 8.6 / 14.8, 0.62, 1)
}

function gateway(p, { width: w, flow }) {
  const two = flow === 'both',
    exit = flow === 'out'
  if (two) {
    box(p, 0xb66e60, 0, 5.85, -0.16, 13.9, 4.06, 0.36)
    mesh(p, arch, stone, 0, 0, -0.13)
    for (let i = -6; i <= 6; i++) {
      const t = i / 7
      const x = 5.3 * t,
        y = 7.135 - 3.015 * t * t
      const dx = 7.4 * t - x,
        dy = 7.88 - y
      box(p, joint, x + dx / 2, y + dy / 2, 0.43, 0.038, Math.hypot(dx, dy), 0.026).rotation.z = -Math.atan2(
        dx,
        dy,
      )
    }
    label(p, 'PG4   RED GARAGE', 0, 5.7, 0.065, 6.48, 0.97, 0, null, '#37262a')
    for (const s of [-1, 1]) {
      box(p, stone, s * (w / 2 + 1.2), 1.95, -0.017, 2.4, 3.9, 0.83)
      for (const h of [0.44, 1.25, 2.06, 2.87, 3.68])
        box(p, joint, s * (w / 2 + 1.2), h, 0.405, 2.4, 0.025, 0.028)
      box(p, ivory, s * (w / 2 + 0.23), 2, 0.425, 0.46, 4, 0.16)
    }
  } else {
    for (const s of [-1, 1]) box(p, stone, s * (w / 2 + 0.38), 1.99, -0.024, 0.76, 3.98, 0.77)
  }
  box(p, two ? 0xb97868 : stone, 0, 3.89, -0.018, w, 0.88, 0.84)
  box(p, 0x3d3735, 0, 3.54, 0.45, w, 0.18, 0.22)
  for (let i = 0; i < Math.round(w); i++) box(p, 0xf4d175, i - w / 2 + 0.5, 3.54, 0.575, 0.55, 0.09, 0.036)
  // Single fascia per opening, including the one-way pair. Keep the text
  // and lane colours legible from the low phone camera.
  const sign = exit ? 'PG4   EXIT ONLY' : 'PG4   ENTER'
  const span = two ? 8.96 : w + 0.2
  box(p, ivory, 0, 4.24, 0.54, span + 0.26, 1.12, 0.24)
  if (two) {
    label(p, 'EXIT', -2.26, 4.24, 0.675, 4.38, 0.94, 0, '#f6ebd9', '#963a30')
    label(p, 'ENTER', 2.26, 4.24, 0.675, 4.38, 0.94, 0, '#f6ebd9', '#133453')
  } else label(p, sign, 0, 4.24, 0.675, span, 0.94, 0, exit ? '#a43931' : '#123456', '#fffaf1')
  // Ribbed soffit just inside the threshold, above the clearance bar.
  for (const z of [-1.25, -3.55]) {
    box(p, 0x797875, 0, 3.73, z, w + 0.7, 0.21, 0.33)
    for (const side of [-1, 1]) box(p, 0xf3e7c9, side * w * 0.31, 3.6, z, 0.96, 0.052, 0.16)
  }

  for (const s of [-1, 1]) {
    const out = exit || (two && s < 0)
    box(p, out ? 0x923d32 : 0x116b57, s * (w / 2 + 0.18), 1.77, 0.54, 0.32, 1.86, 0.12)
    box(p, out ? 0xf36551 : 0x66e4b3, s * (w / 2 + 0.18), 2.46, 0.613, 0.24, 0.31, 0.04)
  }
}

function screen(p, a, b, corner) {
  const width = b - a,
    center = (a + b) / 2
  if (width < 0.01) return
  const pier = corner ? 1.07 : 0.74
  if (width < 2.25) {
    box(p, stone, center, 1.92, -0.03, width, 3.84, 0.58)
    return
  }
  const n = corner ? 1 : Math.round(width / 3.7),
    step = width / n
  box(p, corner ? 0x254355 : reveal, center, 2.02, -0.19, width, 2.77, 0.13)
  box(p, stone, center, 3.55, -0.06, width, 0.59, 0.64)
  box(p, ivory, center, 3.83, 0, width, 0.18, 0.79)
  box(p, joint, center, 3.68, 0.27, width, 0.075, 0.09)
  box(p, stone, center, 0.43, -0.08, width, 0.86, 0.62)
  box(p, ivory, center, 0.88, -0.04, width, 0.09, 0.66)
  for (let i = 0; i <= n; i++) {
    const edge = i === 0 || i === n
    const x = a + i * step + (i === 0 ? pier / 4 : i === n ? -pier / 4 : 0)
    box(p, stone, x, 1.84, -0.06, edge ? pier / 2 : pier, 3.68, 0.66)
  }
  const bars = corner ? 4 : Math.max(4, Math.round((step - pier) / 0.34))
  for (let i = 0; i < n; i++) {
    const x = a + i * step + pier / 2
    for (let j = 1; j < bars; j++)
      box(p, metal, x + ((step - pier) * j) / bars, 2.08, 0.025, corner ? 0.095 : 0.046, 2.39, 0.07)
  }
  box(p, metal, center, corner ? 2.69 : 2.14, 0.075, width, 0.058, 0.074)
}

export function front(base, shell, g) {
  for (const sign of [-1, 1]) {
    for (const side of [true, false]) {
      const x = side ? g.cx + (sign * g.w) / 2 : g.cx
      const z = side ? g.cz : g.cz + (sign * g.h) / 2
      const low = group(base, x, 0, z),
        p = group(shell, x, 0, z)
      low.rotation.y = p.rotation.y = side ? sign * half : sign === 1 ? 0 : Math.PI
      const end = (side ? g.h : g.w) / 2
      const left = side ? (sign === 1 ? -34.05 : -36.7) : -43.15
      const right = side ? 36.7 : sign === 1 ? 40.5 : 43.15
      const gates = g.gates
        .filter((t) => side && t.x === x)
        .map((gate) => ({ gate, u: sign * (z - gate.z) }))
        .sort((a, b) => a.u - b.u)
      let wall = -end,
        start = -end
      function span(stop, finish) {
        const mid = (wall + stop) / 2,
          length = stop - wall
        box(low, stone, mid, 0.42, -0.2, length, 0.84, 0.42)
        box(low, ivory, mid, 0.85, -0.2, length, 0.09, 0.44)
        screen(p, start, Math.min(finish, left), true)
        screen(p, Math.max(start, left), Math.min(finish, right), false)
        screen(p, Math.max(start, right), finish, true)
      }
      for (const { gate, u } of gates) {
        const halfWidth = gate.width / 2
        const surround = gate.flow === 'both' ? 7.4 : halfWidth + 0.76
        span(u - halfWidth, u - surround)
        gateway(group(p, u, 0, 0), gate)
        apron(group(low, u, 0, 0), gate)
        wall = u + halfWidth
        start = u + surround
      }
      span(end, end)
    }
  }
}

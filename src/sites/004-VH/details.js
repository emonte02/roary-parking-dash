import { box, cyl } from '../../art.js'
import { concrete, face } from '../../core-art.js'
import { glazing } from '../../materials.js'

const joint = 0xa6a39f
const frame = 0x4e5052

export function joints(root, x, z, yaw, width, top, base = 0) {
  const g = face(root, x, z, yaw)
  for (let y = 0.63; y < top - 0.14; y += 0.63) if (y > base) box(g, joint, 0, y, 0.012, width, 0.029, 0.035)
}

export function screen(root, x, z, yaw, width, bottom, height) {
  const g = face(root, x, z, yaw)
  box(g, 0x393c3e, 0, bottom + height / 2, 0.036, width, height, 0.095)
  for (let h = 0.14; h < height; h += 0.32)
    box(g, 0x737678, 0, bottom + h, 0.19, width, 0.105, 0.32).rotation.x = 0.37
}

export function door(root, x, z, yaw) {
  const g = face(root, x, z, yaw)
  box(g, 0x34383a, 0, 1.45, 0.036, 2.64, 2.9, 0.1)
  box(g, glazing, 0, 2.58, 0.096, 2.38, 0.43, 0.08)
  for (const s of [-1, 1]) {
    box(g, glazing, s * 0.557, 1.25, 0.114, 1.04, 2.13, 0.09)
    box(g, concrete, s * 1.34, 1.56, 0.16, 0.15, 3.12, 0.4)
    box(g, 0xbac0bf, s * 0.18, 1.16, 0.214, 0.045, 0.58, 0.065)
    box(g, 0x93938e, s * 0.56, 0.16, 0.15, 1.08, 0.18, 0.068)
  }
  box(g, concrete, 0, 3.01, 0.17, 2.85, 0.22, 0.49)
  box(g, 0xd8cfac, 0, 2.98, 0.43, 0.81, 0.11, 0.07)
}

// Paired flights with opaque parapets and a translucent-looking stepped
// skylight. The public walk continues beneath the inboard landing.
export function stairs(root, x, z, yaw) {
  const g = face(root, x, z, yaw)
  const rise = 2.2,
    run = 4.4
  for (let level = 0; level < 2; level++) {
    const y = level * 2 * rise
    for (const s of [-1, 1]) {
      const mid = y + (s === -1 ? 0.5 : 1.5) * rise
      for (let j = 0; j < 13; j++) {
        const t = (j + 0.5) / 13
        box(g, 0xb6b2a8, s, 0.08 + mid - s * (t - 0.5) * rise, 2 + run * t, 1.9, 0.2, run / 13 + 0.01)
      }
      for (const [u, h, dy, w] of [
        [1, 0.21, -0.11, 1.9],
        [1.94, 1.42, 0.41, 0.17],
        [0.09, 0.09, 1, 0.08],
      ])
        box(g, concrete, u * s, mid + dy, 4.2, w, h, Math.hypot(run, rise) + 0.11).rotation.x =
          s * Math.atan2(rise, run)
    }
    for (const [landing, top] of [
      [7.4, y + rise],
      [1, y + 2 * rise],
    ]) {
      box(g, concrete, 0, top - 0.105, landing, 4.05, 0.21, 2.04)
      for (const side of [-1, 1]) box(g, concrete, side * 1.94, top + 0.51, landing, 0.17, 1.18, 2)
      box(g, concrete, 0, top + 0.51, landing + (landing > 2 ? 0.93 : -0.93), 4, 1.18, 0.15)
    }
  }
  for (const s of [-1, 1]) {
    box(g, concrete, s * 1.94, 1.1, 7.53, 0.18, 2.2, 0.63)
    box(g, frame, s * 1.94, 8.2, 7.42, 0.1, 3.16, 0.11)
    box(g, frame, s * 1.94, 10.4, 1.25, 0.1, 3.16, 0.11)
  }
  for (const [mid, y, d, slope] of [
    [1, 11.84, 2, 0],
    [4.2, 10.74, Math.hypot(run, rise), Math.atan2(rise, run)],
    [7.4, 9.64, 2, 0],
  ]) {
    box(g, 0x54616b, 0, y, mid, 4.23, 0.15, d + 0.08).rotation.x = slope
    for (const u of [-2.08, -0.7, 0.7, 2.08])
      box(g, frame, u, y + 0.08, mid, 0.073, 0.18, d + 0.08).rotation.x = slope
    for (const t of [-0.5, 0, 0.5])
      box(
        g,
        0x969692,
        0,
        y + 0.115 - t * d * Math.sin(slope),
        mid + t * d * Math.cos(slope),
        4.22,
        0.07,
        0.07,
      )
  }
}

export function roofPlant(root) {
  box(root, 0xb6b6af, 1103.5, 13.57, 420.8, 17.54, 0.095, 36)
  box(root, 0xb6b6af, 1102.7, 13.57, 390.35, 15.94, 0.095, 23.8)
  box(root, concrete, 1099.2, 14.31, 387.4, 3.6, 1.52, 30.4)
  box(root, 0x83878a, 1102.7, 14, 390, 1.34, 0.85, 22.9)
  for (let j = 0; j < 6; j++) {
    const z = 406.1 + j * 5.77
    box(root, 0xb3b2a8, 1099.7, 14.44, z, 4.1, 1.71, 3.23)
    box(root, concrete, 1099.7, 15.38, z, 4.35, 0.2, 3.48)
    for (const x of [1103.9, 1107.7]) {
      cyl(root, 0x8c9192, x, 14.21, z, 0.58, 1.27)
      cyl(root, frame, x, 14.95, z, 0.76, 0.23)
    }
  }
  for (const [z, d] of [
    [387.4, 29.95],
    [420.8, 36.2],
  ]) {
    screen(root, 1094.4, z, -Math.PI / 2, d, 9.72, 3.23)
    for (let i = 0; i <= d; i += 3) box(root, 0xa5a6a4, 1094.88, 14.05, z - d / 2 + i, 0.05, 1.08, 0.05)
    box(root, 0x989b99, 1094.88, 14.59, z, 0.09, 0.07, d)
  }
}

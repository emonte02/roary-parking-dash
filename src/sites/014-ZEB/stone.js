import { PlaneGeometry } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { box, label, mesh } from '../../art.js'
import { face, mass } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { arc, corner, south, southRadius } from './plan.js'

const bronze = 0x41362f,
  half = Math.PI / 2
// One open lattice for both ends. Small offset copies on the ochre
// backing carry the shadow even at the phone's shadow-map resolution.
const bars = []
for (let i = 0; i < 4; i++) bars.push(new PlaneGeometry(0.042, 3.45).translate((i - 1.5) * 0.5, 0, 0))
for (let i = 0; i <= 6; i++) bars.push(new PlaneGeometry(1.54, 0.04).translate(0, (i - 3) * 0.565, 0))
const trellis = mergeGeometries(bars)

function gallery(p, arch, stone, center, radius, start, count, angle) {
  const step = angle / count
  const front = radius + 0.18
  const width = front * 2 * Math.tan(step / 2)
  const [x, z] = center
  for (let i = 0; i < count; i++) {
    const a = start + step * (i + 0.5)
    const g = face(p, x + front * Math.sin(a), z + front * Math.cos(a), a)
    box(g, 0xe5b981, 0, 2.22, -0.145, width, 4.44, 0.055)
    mesh(g, trellis, 0xab835b, 0.079, 1.84, -0.11)
    mesh(g, trellis, bronze, 0, 1.93, 0.004)
    box(g, stone, -width / 2, 2.23, -0.065, 0.61, 4.46, 0.42)
    mesh(g, arch, stone, 0, 3.75, -0.065, width - 0.57, 0.72, 0.42)
  }
  const a = start + angle
  const last = face(p, x + front * Math.sin(a), z + front * Math.cos(a), a)
  box(last, stone, 0, 2.23, -0.065, 0.61, 4.46, 0.42)
}

export function ends(p, arch, stone) {
  gallery(p, arch, stone, corner, 7.78, 0, 14, 1.5 * Math.PI)
  gallery(p, arch, stone, south, southRadius, -half, 8, Math.PI)
  for (const [centre, r, isSouth] of [
    [corner, 7.78, false],
    [south, southRadius, true],
  ]) {
    const ring = (radius) =>
      isSouth
        ? [[south[0] - radius, 60.65], ...arc(south, radius, -half, half, 16), [south[0] + radius, 60.65]]
        : arc(corner, radius, 0, Math.PI * 2, 36).slice(0, -1)
    mass(p, ring(r + 0.43), 4.44, 6.09, stone)
    mass(p, ring(r + 0.49), 6.09, 6.23, 0xede5d6)
    mass(p, ring(r + 0.26), 6.23, 6.25, 0x81796d)
  }
}

function doors(g, x, w = 1.78) {
  box(g, bronze, x, 1.45, 0.022, w + 0.14, 2.9, 0.08)
  box(g, glazing, x, 1.4, 0.075, w, 2.8, 0.055)
  box(g, bronze, x, 2.29, 0.11, w, 0.085, 0.065)
  box(g, bronze, x, 1.14, 0.11, 0.073, 2.29, 0.065)
  for (const side of [-1, 1]) box(g, 0xd4c4a6, x + side * 0.1, 1.06, 0.18, 0.033, 0.48, 0.042)
}

export function thresholds(p) {
  doors(face(p, -1.05, 12, -half), 0, 2.18)
  const court = face(p, 0, 25.9)
  for (const x of [8.7, 22.25]) doors(court, x)
  for (const x of [11.8, 15.45, 18.6]) box(court, glazing, x, 1.47, 0.043, 0.92, 2.94, 0.09)
  doors(face(p, 16.85, 60.64, Math.PI), 0)
  for (const [x, a, positions] of [
    [8.32, half, [38.85, 41.5, 55.7]],
    [25.8, -half, [35.8, 44.35, 47.2, 54.8]],
  ]) {
    for (const z of positions) doors(face(p, x, z, a), 0, 1.02)
  }
  const west = face(p, 0, 0, -half)
  for (const z of [18.9, 21.72, 24.53, 30.15, 35.8, 41.5, 47.2, 52.85, 58.55, 61.4]) {
    box(west, bronze, z, 2.27, 0.022, 1.04, 1.23, 0.07)
    box(west, glazing, z, 2.27, 0.069, 0.92, 1.11, 0.042)
    box(west, bronze, z, 2.27, 0.1, 0.055, 1.14, 0.042)
    box(west, bronze, z, 2.49, 0.1, 0.94, 0.065, 0.042)
  }
  for (const x of [3.15, 6, 8.85, 11.7]) box(p, glazing, x, 2.14, -0.045, 0.94, 1.1, 0.12)
  doors(face(p, 16.25, 0, Math.PI), 0)
  for (const z of [21.55, 48.3]) doors(face(p, 31, z, half), 0)
  for (const z of [16, 27.3, 38.7, 50, 61.5]) box(p, 0xffedc9, 32.24, 4.016, z, 0.28, 0.05, 0.28)
}

export function marker(p) {
  const g = face(p, 36.18, -2.95, Math.PI * 0.735)
  box(g, 0xc59741, 0, 0.855, 0, 2.15, 1.49, 0.32)
  box(g, 0x1d4271, 0, 0.74, 0.03, 2.04, 1.38, 0.37)
  label(g, 'FIU', 0, 1.52, 0.17, 0.44, 0.19, 0, null, '#1c2732', 'Georgia')
  label(g, 'Sanford L. Ziff Family', 0, 0.97, 0.23, 2, 0.218, 0, null, '#fff7e6', 'Georgia')
  label(g, 'Education Building', 0, 0.73, 0.23, 1.76, 0.218, 0, null, '#fff7e6', 'Georgia')
}

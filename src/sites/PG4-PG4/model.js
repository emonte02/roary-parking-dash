import { box, group } from '../../art.js'
import { blindArch, front } from './street.js'
import { deck } from './deck.js'
import { coping, crowns, top } from './plan.js'

export { front }
export { roofProfile } from './plan.js'

const chalk = 0xe6e5e2,
  salmon = 0xcd8676,
  rust = 0xb97261,
  trim = 0xf2e8d6
const shade = 0x22272d
const half = Math.PI / 2

// +Z faces out of each elevation. Recess the dark backing far enough
// for the reveals and the small paired top lights to read at an angle.
function bays(p, left, right, count, finish, arch = false) {
  const length = right - left,
    mid = (left + right) / 2,
    step = length / count
  const panel = finish === salmon,
    face = panel ? 0.18 : 0
  const base = arch ? 7.88 : 3.82,
    cap = arch || mid === 0 ? crowns : coping
  const pier = arch ? 2.04 : panel ? 0.95 : 0.91
  function stone(x, y, w, h, z = face) {
    box(p, finish, x, y, z - 0.22, w, h, 0.44)
  }
  box(p, shade, mid, 10.2, -0.62, length, 12.7, 0.29)
  let bottom = base
  for (let j = arch ? 1 : 0; j < 4; j++) {
    const sill = 4.98 + 3.21 * j
    stone(mid, (bottom + sill) / 2, length, sill - bottom)
    const h = 1.3
    for (let i = 0; i <= count; i++) {
      const width = i === 0 || i === count ? pier / 2 : pier
      const x = left + step * i + (i === 0 ? pier / 4 : i === count ? -pier / 4 : 0)
      stone(x, sill + h / 2, width, h)
    }
    bottom = sill + h
  }
  if (!panel) {
    for (let i = 0; i < count; i++) {
      const x = left + step * (i + 0.5)
      box(p, rust, x, 15.32, 0.05, 0.18, 1.92, 0.6)
    }
  }
  stone(mid, (bottom + cap) / 2, length, cap - bottom)
  box(p, 0xb9b6aa, mid, cap - 0.46, face - 0.09, length, 0.12, 0.72)
  box(p, chalk, mid, cap - 0.2, face - 0.11, length, 0.4, 0.94)
  if (panel) {
    for (const sign of [-1, 1]) {
      box(p, rust, mid + sign * (length / 2 - 0.17), (base + cap) / 2, 0.23, 0.34, cap - base - 0.7, 0.24)
    }
    box(p, rust, mid, cap - 1.2, 0.22, length - 0.32, 0.31, 0.25)
  }
}

// Paired panels facing the conservatory. The three top openings in
// each row share a sunken field with pale spandrels. The shallow arch
// below them is above a closed grille, never another driveway.
function southPanel(p) {
  box(p, shade, 0, 10, -0.56, 10, 12.4, 0.36)
  blindArch(p)
  box(p, salmon, 0, 7.24, -0.14, 10, 1.9, 0.6)
  for (const side of [-1, 1]) {
    box(p, rust, side * 4.65, 10.82, 0.06, 0.7, 14, 0.58)
    box(p, salmon, side * 3.95, 11.85, -0.08, 0.72, 11.2, 0.46)
    box(p, salmon, side * 1.21, 11.85, -0.08, 0.72, 11.2, 0.46)
  }
  for (const x of [-2.42, 0, 2.42]) {
    for (const y of [10.42, 13.63]) box(p, 0xddbc9e, x, y, -0.15, 1.8, 1.94, 0.17)
  }
  box(p, salmon, 0, 16.91, -0.08, 9, 1.95, 0.52)
  box(p, rust, 0, 17.04, 0.17, 9.2, 0.32, 0.34)
  box(p, chalk, 0, 18, 0, 10, 0.4, 0.94)
  box(p, 0xb9b6aa, 0, 17.74, 0, 10, 0.12, 0.72)
}

// The west arch sits south of centre. The east arch sits north of it.
// The long elevations instead step up in the middle and have two
// secondary salmon fields, with a wider lift at their southeast end.
function elevation(p, side, start, end, south = false) {
  if (side) {
    bays(p, start, 2.6, 11, chalk)
    bays(p, 2.6, 17.4, 3, salmon, true)
    bays(p, 17.4, end, 6, chalk)
  } else {
    bays(p, start, -29, 4, chalk)
    bays(p, -19, -7.4, 3, chalk)
    bays(p, -7.4, 7.4, 6, salmon)
    bays(p, 7.4, 19, 3, chalk)
    for (const x of [-24, 24]) {
      if (south) southPanel(group(p, x, 0, 0))
      else bays(p, x - 5, x + 5, 4, salmon)
    }
    bays(p, 29, end, 4, chalk)
  }
}

// Open stair corners turn onto the adjacent face. Short stone guards
// alternate with the deep slots, below a three-part overhanging cornice.
function tower(root, g, sx, sz, w, d) {
  const height = sx < 0 ? 20.67 : sz < 0 ? 21.99 : 21.9
  const p = group(root, sx * ((g.w - w) / 2 + 0.45), 0, sz * ((g.h - d) / 2 + 0.45))
  const y0 = 3.82,
    h = height - y0 - 0.6
  box(p, salmon, 0, y0 + h / 2, 0, w, h, d)
  for (const [side, len, offset, yaw, sign] of [
    [true, d, (sx * w) / 2, sx * half, -sx * sz],
    [false, w, (sz * d) / 2, sz < 0 ? Math.PI : 0, sx * sz],
  ]) {
    const f = group(p, side ? offset : 0, 0, side ? 0 : offset)
    f.rotation.y = yaw
    const slot = sign * (len / 2 - 0.78)
    const turn = slot + (side ? sign * 0.245 : 0)
    const slit = -sign * (len / 2 - 1.42)
    box(f, rust, -sign * 0.78, y0 + h / 2, 0.22, len - 1.56, h, 0.44)
    box(f, shade, slot + (side ? sign * 0.055 : 0), y0 + h / 2, 0.05, side ? 1.67 : 1.56, h, 0.12)
    box(f, 0xa96859, slot + (side ? sign * 0.16 : 0), height - 1, 0.16, side ? 1.88 : 1.56, 0.87, 0.32)
    if (!side) box(f, trim, slit, 10.94, 0.454, 0.95, 14.24, 0.045)
    for (let i = 0; i < 5; i++) {
      const y = 4.4 + 3.21 * i
      box(f, 0xd7c9b6, turn, y, 0.245, side ? 2.05 : 1.56, 1.06, 0.49)
      box(f, 0x928578, turn, y - 0.56, 0.2, side ? 2.05 : 1.56, 0.13, 0.51)
      if (!side && i < 4) box(f, shade, slit, y + 1.36, 0.48, 0.95, 1.8, 0.07)
    }
  }
  box(p, 0xd3b8a2, 0, height - 0.65, 0, w + 1.25, 0.38, d + 1.25)
  box(p, trim, 0, height - 0.35, 0, w + 1.66, 0.27, d + 1.66)
  box(p, 0xaba699, 0, height - 0.11, 0, w + 1.91, 0.22, d + 1.91)
  box(p, 0x858480, 0, height + 0.012, 0, w + 1.24, 0.025, d + 1.24)
}

export function upper(roof, g, rise) {
  const root = group(roof, 0, -rise, 0)
  box(root, 0x444444, 0, rise + 0.09, 0, g.w - 0.76, 0.18, g.h - 0.76)
  deck(root, g)
  for (const s of [-1, 1]) {
    const side = group(root, (s * g.w) / 2, 0, 0)
    side.rotation.y = s * half
    elevation(side, true, s === 1 ? -34.1 : -36.8, 36.8)
    const end = group(root, 0, 0, (s * g.h) / 2)
    end.rotation.y = s < 0 ? Math.PI : 0
    elevation(end, false, -43.2, s === 1 ? 40.6 : 43.2, s === 1)
    for (const t of [-1, 1]) {
      const lift = s === 1 && t === 1
      // Set the north return of the lift beyond the exit sign at the southeast gate.
      tower(root, g, s, t, lift ? 9.95 : 7.3, lift ? 7.4 : 4.75)
    }
  }
  return top - rise + 0.034
}

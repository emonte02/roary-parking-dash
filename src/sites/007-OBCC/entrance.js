// The entry wall is 1.4 m behind the face of the white frame. The
// sun screens hang in front of the round posts, clear of the glazing.
import { box, cyl, label, labelPanel, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { glazing } from '../../materials.js'

const trim = 0xfffcf8,
  alloy = 0xd7d6d1,
  ink = 0x142848

// Shared planes for the narrow joints, with real depth on the larger rails.
export function panel(p, color, x, y, d, w, h) {
  return mesh(p, labelPanel, color, x, y, d, w, h)
}

function glass(g, x, width, height, count) {
  box(g, glazing, x, height / 2, 0.048, width, height, 0.105)
  for (let j = 0; j <= count; j++)
    panel(g, alloy, x + width * (j / count - 0.5), height / 2, 0.11, 0.06, height)
  panel(g, trim, x, 0.16, 0.115, width, 0.17)
  panel(g, alloy, x, 2.44, 0.115, width, 0.085)
}
function doors(g, x) {
  box(g, alloy, x, 1.25, 0.135, 1.99, 2.5, 0.08)
  for (const s of [-1, 1]) {
    panel(g, 0x213240, x + s * 0.46, 1.28, 0.184, 0.82, 2.12)
    panel(g, 0x324954, x + s * 0.46, 1.76, 0.19, 0.82, 1.14)
    box(g, 0xd3d1c9, x + s * 0.102, 1.12, 0.247, 0.042, 0.49, 0.102)
  }
}
function screen(g, x) {
  // Two tiers of woven metal. The shift in value between sheets and
  // tightly spaced cable edges keep the weave readable at a distance.
  const tones = [0xacaba6, 0x9a9592, 0x9f9d98, 0x95908b, 0x9c9896, 0xa6a4a0]
  for (let j = 0; j < 6; j++) {
    const u = x + (j - 2.5) * 1.035
    panel(g, tones[j], u, 7.04, 1.45, 1.04, 5.42)
    panel(g, 0xbeb8b2, u - 0.483, 7.04, 1.46, 0.041, 5.42)
    panel(g, 0x635f5d, u - 0.375, 7.04, 1.46, 0.026, 5.42)
    panel(g, 0x736e6c, u, 4.46, 1.46, 1.03, 0.26)
    panel(g, 0x777372, u, 6.89, 1.46, 1.03, 0.19)
  }
  for (const y of [4.28, 7.04, 9.8]) box(g, alloy, x, y, 1.47, 6.25, 0.115, 0.15)
}
function booth(root) {
  const g = face(root, 640.6, 504.7, Math.PI / 2)
  panel(g, 0x71a4a9, 0, 1.56, 0.015, 5.3, 3.1)
  for (const y of [0.12, 0.62, 2.56, 3.05]) panel(g, trim, 0, y, 0.032, 5.3, 0.07)
  for (const x of [-2.62, -1.55, -0.52, 0.52, 1.55, 2.62]) panel(g, trim, x, 1.56, 0.04, 0.068, 3.05)
  for (const x of [-1.04, 0, 1.04]) {
    panel(g, 0xe1eae6, x, 1.55, 0.06, 0.64, 1.38)
    panel(g, 0x365b68, x, 1.66, 0.07, 0.56, 1.02)
    box(g, alloy, x, 1.09, 0.16, 0.76, 0.08, 0.34)
  }
}
export function entrance(root) {
  const g = face(root, 638.8, 511.5, Math.PI / 2)
  // The box office occupies the second bay from the north. Two banks
  // of doors and two windows sit on either side of it.
  for (let j = -2; j <= 2; j++) {
    const x = j * 6.8
    glass(g, x, 6.8, 10.42, 7)
    screen(g, x)
    if (j === -1 || j === 2) for (const side of [-1, 1]) doors(g, x + side * 1.25)
  }
  for (let i = 0; i <= 5; i++) cyl(root, trim, 639.73, 5.2, 494.5 + i * 6.8, 0.32, 10.4)
  for (const z of [485.3, 536.5]) cyl(root, trim, 639.73, 1.18, z, 0.32, 2.36)
  for (const y of [3.6, 10.18]) panel(g, 0x54514e, 0, y, 0.13, 34, 0.12)
  for (let j = -16; j <= 16; j++) panel(g, alloy, j, 3.86, 1.48, 0.044, 0.84)
  box(g, 0xa7a39e, 0, 3.13, 1.2, 34, 0.064, 2.47)
  box(g, trim, 0, 3.28, 2.53, 34, 0.31, 0.28)
  for (let j = -15; j <= 15; j += 3) panel(g, 0x878886, j, 3.46, 1.28, 0.047, 2.4).rotation.x = -Math.PI / 2
  label(g, 'OCEAN BANK CONVOCATION CENTER', 0.24, 11.38, 1.43, 20.2, 1.33, 0, null, '#102c56')
  cyl(g, 0x214776, -9.56, 11.38, 1.47, 0.49, 0.09).rotation.x = Math.PI / 2
  cyl(g, 0x79b0c2, -9.46, 11.42, 1.53, 0.29, 0.04).rotation.x = Math.PI / 2
  // Full-height cutout and folded dark metal return at the southern end.
  glass(g, -21.2, 4.6, 10.42, 3)
  doors(g, -21.16)
  for (const y of [3.13, 6.6]) box(g, trim, -21.2, y, 0.16, 4.6, 0.12, 0.2)
  box(g, ink, -23.72, 5.22, 0.68, 0.44, 10.44, 1.46)
  glass(g, 22.15, 10.1, 2.13, 9)
  glass(g, -17.94, 1.82, 1.1, 2)
  booth(root)
}

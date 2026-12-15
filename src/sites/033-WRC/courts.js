import { box, labelPanel, mesh } from '../../art.js'
import { glazing } from '../../materials.js'
import { face, mass } from '../../core-art.js'
import { enclosure, gym, loading, oldCourt } from './plan.js'

const cap = 0xf7f5ed,
  zinc = 0x8d938d,
  reveal = 0x696b69,
  silver = 0xc7c8bc
const half = Math.PI / 2

// Both halls are mostly solid. The earlier one has a service enclosure
// along the east wall. The new gym has taller insulated tilt-up panels.
function panels(g, span, height, count, edge) {
  box(g, cap, 0, height - 0.08, 0.06, span + 0.12, 0.18, 0.21)
  mesh(g, labelPanel, edge, 0, 0.52, 0.018, span, 1.04)
  mesh(g, labelPanel, reveal, 0, 1.06, 0.021, span, 0.043)
  for (let i = 1; i < count; i++) {
    const x = span * (i / count - 0.5)
    mesh(g, labelPanel, 0xb9b6a9, x, height / 2, 0.035, 0.055, height - 0.22)
    if (i % 3 === 0) box(g, silver, x, height / 2, 0.058, 0.16, height - 0.25, 0.17)
  }
}

function serviceDoor(g, w) {
  box(g, reveal, 0, 1.39, 0.05, w + 0.29, 2.78, 0.2)
  for (const s of [-1, 1]) {
    mesh(g, labelPanel, zinc, (s * w) / 4, 1.29, 0.16, w / 2 - 0.04, 2.58)
    box(g, silver, 0.18 * s, 1.12, 0.22, 0.037, 0.38, 0.074)
  }
  box(g, silver, 0, 2.91, 0.47, w + 0.58, 0.15, 1.07)
}

export function courts(p) {
  const sand = 0xd6ccba
  panels(face(p, 786.2, 598, Math.PI), 28.4, oldCourt, 5, sand)
  panels(face(p, 800.4, 615.7, half), 35.4, oldCourt, 6, sand)
  panels(face(p, 772, 602.3, -half), 8.6, oldCourt, 2, sand)
  panels(face(p, 793.2, 633.4), 14.4, oldCourt, 3, sand)
  // Low walls leave the open service court visible from overhead and
  // stop before the public walk at x806.15.
  mass(p, enclosure, 0, 3.14, silver)
  box(p, 0x686860, 803.05, 3.18, 619.75, 4.89, 0.08, 27.47)
  for (const [z, d] of [
    [611, 7],
    [624.7, 6.9],
    [631, 3.25],
  ]) {
    box(p, zinc, 803, 3.62, z, 3.39, 1.1, d)
    for (let j = 0; j < 4; j++) box(p, reveal, 803, 4.19, z + ((j - 1.5) * d) / 4, 2.84, 0.05, d * 0.18)
  }
  for (const z of [608.6, 615, 622.4, 629.15]) {
    mesh(p, labelPanel, reveal, 805.716, 1.65, z, 4.58, 1.81).rotation.y = half
    for (const h of [1, 1.4, 1.8, 2.2]) mesh(p, labelPanel, zinc, 805.74, h, z, 4.55, 0.13).rotation.y = half
  }
  serviceDoor(face(p, 789.7, 633.4), 2.28)
  serviceDoor(face(p, loading, 640, half), 2.62)
  const bone = 0xdad4c8
  panels(face(p, 806, 645.2, Math.PI), 40, gym, 7, bone)
  panels(face(p, 826, 659.9, half), 29.4, gym, 5, bone)
  panels(face(p, 799.5, 674.6), 53, gym, 9, bone)
  // Repeated low openings face the outdoor courts. Keep the high
  // concrete wall continuous above the short frames and projecting heads.
  for (const x of [780.25, 787.75, 795.25, 802.75, 810.25, 817.75]) {
    const g = face(p, x, 674.6)
    box(g, glazing, 0, 2.04, 0.079, 4.55, 2.68, 0.14)
    for (const u of [-2.28, -0.76, 0.76, 2.28]) mesh(g, labelPanel, silver, u, 2.04, 0.169, 0.088, 2.72)
    mesh(g, labelPanel, silver, 0, 2.74, 0.17, 4.56, 0.091)
    for (const y of [0.66, 3.46]) box(g, cap, 0, y, 0.14, 4.8, 0.16, 0.39)
  }
  for (const z of [649.3, 670.4]) {
    const g = face(p, 826, z, half)
    mesh(g, labelPanel, reveal, 0, 9.73, 0.071, 3.3, 1.02)
    for (let i = 0; i < 5; i++) mesh(g, labelPanel, zinc, 0, 9.37 + 0.18 * i, 0.082, 3.3, 0.083)
  }
  // Narrow perimeter coping around the two visibly different roof decks.
  for (const [x, z, w, d, h] of [
    [786.2, 615.7, 28.4, 35.4, oldCourt],
    [799, 659.9, 54, 29.4, gym],
  ]) {
    for (const side of [-1, 1]) {
      box(p, silver, x, h + 0.081, z + side * (d / 2 - 0.09), w, 0.17, 0.18)
      box(p, silver, x + side * (w / 2 - 0.09), h + 0.081, z, 0.18, 0.17, d - 0.36)
    }
  }
  box(p, silver, 738.2, 9.47, 626.4, 2.64, 0.74, 3.61).rotation.y = 0.28
  box(p, cap, 738.2, 9.86, 626.4, 2.79, 0.11, 3.76).rotation.y = 0.28
}

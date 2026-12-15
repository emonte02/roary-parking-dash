import { east, west, piers, bow, landing } from './plan.js'

const cream = 0xf0dcb8,
  ivory = 0xfff6df,
  bronze = 0x493737,
  shadow = 0x9d856f,
  white = 0xf7f6ef

// Thin muntins disappear before the glass and the limestone-coloured trim.
// The frame projects past the sash, returning to the jambs on both sides.
function elevation(base, detail, x, z, dx = 1, dz = 0) {
  const { at, panel, lip } = detail.face(x, z, dx, dz)
  const wall = base.face(x, z, dx, dz)
  const end = dx === 0
  function sash(center, bottom, width = 1.54, height = 1.82, leaves = 2, door = false) {
    const a = center - width / 2,
      b = center + width / 2,
      y = bottom + height
    const tint = door ? 0x273336 : bottom > 4 ? 0x455968 : 0x37444a
    panel(ivory, a - 0.085, b + 0.085, bottom - 0.075, y + 0.08, 0.042)
    wall.panel(tint, a, b, bottom, y, 0.06)
    // The end lights use a simpler frame beneath the projecting hoods.
    if (end) {
      const pitch = width / leaves
      for (let j = 1; j < leaves; j++) {
        const u = a + j * pitch
        panel(white, u - 0.037, u + 0.037, bottom, y, 0.09)
      }
      panel(white, a, b, y - height * 0.46, y - height * 0.425, 0.09)
      if (door) panel(bronze, center - 0.06, center + 0.06, bottom + 0.7, bottom + 1.06, 0.11)
      else lip(ivory, a - 0.1, b + 0.1, bottom, 0.04, 0.19)
      return
    }
    const bar = door ? 0.061 : 0.031
    // The upper lights pick up the sky. At the porch the phone camera
    // can approach a single pane, so preserve the narrow glazing bars.
    const reflection = door ? [0x344443, 0x435149, 0x8fa5af, 0x728698] : 0x596772
    panel(reflection, a + 0.02, b - 0.02, y - height * 0.43, y - 0.025, 0.071)
    for (let j = 0; j <= leaves; j++) {
      const u = a + (j * width) / leaves
      panel(white, u - bar, u + bar, bottom, y, 0.09)
      if (j === leaves) break
      const mid = u + width / (leaves * 2)
      panel(0xb3bfbe, mid - 0.012, mid + 0.012, bottom + 0.08, y - 0.04, 0.085)
    }
    panel(white, a, b, bottom, bottom + (door ? 0.17 : 0.055), 0.091)
    for (const y0 of door ? [0.24, 0.41, 0.57, 0.73, 0.89] : [0.29, 0.57, 0.8])
      panel(
        y0 === 0.57 ? white : 0xb9bfc1,
        a,
        b,
        bottom + y0 * height - 0.012,
        bottom + y0 * height + (y0 === 0.57 ? 0.055 : 0.012),
        0.088,
      )
    panel(shadow, a, b, y - 0.047, y + 0.036, 0.095)
    detail.facet(0xd0bda1, at(a, bottom, 0.16), at(a, bottom, 0.035), at(a, y, 0.035), at(a, y, 0.16))
    detail.facet(shadow, at(b, bottom, 0.04), at(b, bottom, 0.16), at(b, y, 0.16), at(b, y, 0.04))
    lip(shadow, a, b, y, 0.156, 0.04)
    if (!door) {
      lip(ivory, a - 0.1, b + 0.1, bottom, 0.04, 0.19)
      panel(ivory, a - 0.1, b + 0.1, bottom - 0.085, bottom, 0.19)
      panel(shadow, a - 0.1, b + 0.1, bottom - 0.15, bottom - 0.086, 0.022)
    } else {
      for (const sign of [-1, 1]) {
        const u = center + sign * 0.13
        panel(bronze, u - 0.03, u + 0.03, bottom + 0.79, bottom + 1.07, 0.123)
        panel(0xbba175, u - 0.018, u + 0.018, bottom + 0.87, bottom + 1.04, 0.132)
      }
    }
  }
  function fan(u, y, r, glazed) {
    const point = (t, r, d) => at(u + r * Math.cos(t), y + r * Math.sin(t), d)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 12,
        b = ((i + 1) * Math.PI) / 12
      detail.facet(glazed ? 0x2b3944 : 0xc5a787, at(u, y, 0.075), point(a, r, 0.075), point(b, r, 0.075))
      detail.facet(
        ivory,
        point(a, r, 0.093),
        point(a, r + 0.16, 0.093),
        point(b, r + 0.16, 0.093),
        point(b, r, 0.093),
      )
    }
    panel(white, u - 0.105, u + 0.105, y + r - 0.06, y + r + 0.245, 0.11)
    panel(0xc1ac8e, u - r - 0.28, u + r + 0.28, y - 0.05, y + 0.019, 0.108)
  }
  function lantern(u, y, d) {
    panel(0x655046, u - 0.17, u + 0.17, y - 0.21, y + 0.19, d)
    panel(bronze, u - 0.128, u + 0.128, y - 0.165, y + 0.12, d + 0.035)
    panel(0xe8ca96, u - 0.092, u + 0.092, y - 0.12, y + 0.095, d + 0.048)
    panel(bronze, u - 0.013, u + 0.013, y - 0.13, y + 0.11, d + 0.053)
    detail.facet(
      bronze,
      at(u - 0.185, y + 0.11, d + 0.06),
      at(u + 0.185, y + 0.11, d + 0.06),
      at(u, y + 0.27, d + 0.06),
    )
  }
  return { panel, sash, fan, lantern }
}

function entrance(base, detail) {
  const { panel, sash, fan, lantern } = elevation(base, detail, 0, -9, -1)
  // A deeper warm finish on the back of the shaded loggia.
  panel(0xb39c7b, -6.55, 6.55, landing, 3.55, 0.015)
  for (const u of [-4.35, 4.35]) sash(u, 1.21)
  sash(0, landing, 4.78, 2.28, 6, true)
  for (const u of [-1.62, 1.62]) panel(white, u - 0.063, u + 0.063, landing, 2.77, 0.105)
  for (const u of [-2.03, 2.03]) panel(0x536666, u - 0.33, u + 0.33, 0.61, 2.67, 0.108)
  panel(0x8c765b, -6.43, 6.43, 3.34, 3.55, 0.025)
  for (const u of [-2.94, 2.94]) lantern(u, 2.52, 0.14)
  for (const u of [-0.22, 0.22]) lantern(u, 3.08, 0.14)
  for (const u of piers) lantern(-u, 2.7, bow(u) - 9 + 0.36)
  sash(0, 5.32, 1.88, 1.72, 4)
  fan(0, 7.04, 0.94, true)
  for (const u of [-5.48, 5.48]) panel(0x90503b, u - 0.105, u + 0.105, 8.11, 8.32, 0.053)
}

function gardenBay(base, detail) {
  const wall = elevation(base, detail, 0, 9)
  wall.fan(0, 7.02, 0.88, false)
  for (const u of [-2.22, 2.22]) wall.lantern(u, 3.1, bow(u) - 9 + 0.085)
  // Follow the chord at each bank of windows. No opening at grade here.
  for (const [a, b] of [
    [-6.16, -2.56],
    [-1.89, 1.89],
    [2.56, 6.16],
  ]) {
    const length = Math.hypot(b - a, bow(b) - bow(a))
    const dx = (b - a) / length,
      dz = (bow(b) - bow(a)) / length
    const mid = (a + b) / 2
    const bank = elevation(base, detail, mid, bow(mid) + 0.02, dx, dz)
    bank.sash(0, 0.94, length - 0.13, 2.04, 4)
    bank.panel(cream, -length / 2, length / 2, 3.08, 3.69, 0.1)
    // Raised segmental hoods echo the three open arches across the house.
    const { at } = detail.face(mid, bow(mid) + 0.02, dx, dz)
    const point = (j, h) => at(length * (j / 6 - 0.5), h + 0.27 * (1 - (j / 3 - 1) ** 2), 0.125)
    for (let i = 0; i < 6; i++)
      detail.facet(ivory, point(i, 3.64), point(i + 1, 3.64), point(i + 1, 3.76), point(i, 3.76))
  }
}

export function elevations(base, detail) {
  const front = elevation(base, detail, 0, -9, -1),
    back = elevation(base, detail, 0, 9)
  for (const x of [-12.6, -8.45, -4.35, 4.35, 8.45, 12.6, 16.65]) {
    if (Math.abs(x) > 6) front.sash(-x, 1.21)
    front.sash(-x, 5.32)
    if (x < 15) back.sash(x, 5.32)
  }
  back.sash(0, 5.32, 1.62, 1.7, 3)
  back.sash(12.6, 1.21)
  entrance(base, detail)
  gardenBay(base, detail)
  for (const side of [-1, 1]) {
    const end = elevation(base, detail, side < 0 ? west : east, 0, 0, -side)
    end.sash(0.14 * side, 0.07, 1.88, 2.31, 2, true)
    end.sash(0, 5.32)
    end.lantern(1.57, 2.36, 0.1)
    if (side > 0) {
      for (const x of [-7.68, -6.21, -1.77]) end.sash(x, 1.27, 0.96, 1.44, 1)
    } else {
      end.sash(-3.63, 0.93, 3.95, 1.91, 5)
      end.sash(-6.76, 0.93, 1.58, 1.91)
    }
  }
}

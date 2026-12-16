import { drawFiu } from '../../fiu.js'
import { CanvasTexture, MeshBasicMaterial, SRGBColorSpace } from 'three'
import { box, labelPanel, mesh } from '../../art.js'
import { panels } from './panels.js'

const blue = 0x132d4f
const metal = 0x67727a
const gold = 0xc79d54
const white = 0xe8ece8

function floodlights(root, sheet) {
  for (const [x, z] of [
    [432.35, 609.7],
    [432.35, 665.4],
    [534.5, 612],
    [534.5, 667.5],
  ]) {
    const front = x < 480 ? 1 : -1
    box(root, 0x939995, x, 13.32, z, 0.35, 26.64, 0.35)
    box(root, 0x505e68, x, 26.22, z, 0.34, 1.84, 5.94)
    const face = x + front * 0.19
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 7; j++) {
        const v = z + (j - 3) * 0.82
        sheet.face(k === 0 ? 0xced7d2 : 0xf8f5e7, face, 25.43 + k * 0.56, v - 0.318, 0.44, 0.636)
      }
    }
  }
}

// Original clock face. One atlas keeps the two scores, timer and legends in
// a single draw. The signs pass in campus.js culls it from the back.
let board
function boardFace() {
  if (board) return board
  const canvas = document.createElement('canvas')
  canvas.width = 960
  canvas.height = 270
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#142642'
  ctx.fillRect(0, 0, 960, 270)
  ctx.fillStyle = '#07131f'
  for (const [x, w] of [
    [82, 112],
    [308, 344],
    [766, 112],
  ])
    ctx.fillRect(x, 67, w, 121)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#f5f0df'
  ctx.font = 'bold 43px Arial'
  for (const [x, word] of [
    [138, 'FIU'],
    [480, 'TIME'],
    [822, 'GUEST'],
  ])
    if (word === 'FIU') drawFiu(ctx, x, 35, 100, 42, true)
    else ctx.fillText(word, x, 51)
  ctx.fillStyle = '#fcb44b'
  ctx.font = 'bold 111px monospace'
  for (const [x, digits] of [
    [138, '0'],
    [480, '45:00'],
    [822, '0'],
  ])
    ctx.fillText(digits, x, 166)
  ctx.fillStyle = '#c7a664'
  ctx.fillRect(0, 199, 960, 5)
  ctx.font = 'bold 39px Arial'
  ctx.fillText('LEYVA FAMILY FIELD', 480, 251)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  board = new MeshBasicMaterial({ map })
  return board
}

function scorers(root, sheet) {
  const mid = 638
  // Scoreboard behind the blue officials' shelter, between the two teams.
  for (const z of [mid - 3.65, mid + 3.65]) box(root, metal, 534.1, 1.77, z, 0.2, 3.54, 0.24)
  box(root, blue, 534.1, 4.38, mid, 0.49, 2.96, 10.58)
  sheet.face(gold, 533.84, 5.72, mid - 5.29, 0.14, 10.58)
  mesh(root, labelPanel, boardFace(), 533.824, 4.31, mid, 10.53, 2.81, 1).rotation.y = -Math.PI / 2
  for (const dz of [-3, 0, 3]) sheet.face(metal, 534.36, 2.92, mid + dz, 2.9, 0.11)
  for (const side of [-1, 1]) {
    for (const z of [mid - 3.03, mid + 3.03])
      box(root, metal, 531.68 + side * 1.99, 1.14, z, 0.075, 2.28, 0.075)
    const x = 531.68 + side * 2.22
    sheet.quad(
      0x116dcc,
      [x, 2.34, mid - 3.32],
      [x, 2.34, mid + 3.32],
      [531.68, 3.23, mid + 1.06],
      [531.68, 3.23, mid - 1.06],
    )
    const z = mid + side * 3.32
    sheet.quad(
      0x0e53ae,
      [529.46, 2.34, z],
      [533.9, 2.34, z],
      [531.7, 3.23, mid + side * 1.06],
      [531.66, 3.23, mid + side * 1.06],
    )
    sheet.face(0x094599, x, 2.09, mid - 3.32, 0.25, 6.64)
  }
  box(root, blue, 530.72, 0.46, mid, 0.84, 0.92, 4.1)
  // Cantilever shades and bench planks, opening toward the field.
  for (const z of [620.95, 656.55]) {
    box(root, 0xb6b7ae, 532.12, 0.47, z, 0.62, 0.16, 13.95)
    for (const dz of [-6.93, 0, 6.93]) {
      box(root, metal, 533.04, 1.14, z + dz, 0.08, 2.28, 0.08)
      sheet.quad(
        metal,
        [531.97, 0.06, z + dz],
        [532.22, 0.06, z + dz],
        [532.22, 0.47, z + dz],
        [531.97, 0.47, z + dz],
      )
      sheet.face(metal, 532.14, 0.06, z + dz - 0.08, 0.41, 0.16)
      sheet.quad(
        metal,
        [533, 1.38, z + dz],
        [533, 1.5, z + dz],
        [531.36, 2.15, z + dz],
        [531.36, 2.03, z + dz],
      )
    }
    sheet.quad(
      0x193d7c,
      [533.15, 2.29, z - 7.13],
      [533.15, 2.29, z + 7.13],
      [530.36, 2.01, z + 7.13],
      [530.36, 2.01, z - 7.13],
    )
    sheet.face(0xd5d2b8, 530.36, 1.86, z - 7.13, 0.15, 14.26)
    box(root, blue, 533, 1.12, z, 0.075, 0.82, 14)
    for (const k of [-5.7, -1.8, 2.1, 6]) {
      sheet.quad(
        gold,
        [533.13, 2.3, z + k - 0.43],
        [533.13, 2.3, z + k],
        [530.38, 2.025, z + k + 1.12],
        [530.38, 2.025, z + k + 0.69],
      )
    }
  }
}

export function touchline(root) {
  const sheet = panels()
  box(root, blue, 534.55, 1.13, 638.5, 0.102, 2.26, 129)
  box(root, blue, 488.325, 1.13, 702.9, 92.45, 2.26, 0.102)
  for (const z of [581, 598, 675, 691]) {
    sheet.face(white, 534.48, 1.81, z, 0.18, 8)
    sheet.face(gold, 534.48, 1.52, z, 0.18, 8)
  }
  scorers(root, sheet)
  sheet.install(root)
  // The four arrays end well before the south storage yard. Combining
  // the fixtures and the fence faces also submits them from behind it.
  const lamps = panels()
  floodlights(root, lamps)
  lamps.install(root)
}

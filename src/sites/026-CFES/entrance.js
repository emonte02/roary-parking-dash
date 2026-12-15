import * as T from 'three'
import { box, cyl, labelPanel, mesh } from '../../art.js'
import { face } from '../../core-art.js'
import { portal, portalYaw } from './plan.js'

const red = 0x962429,
  white = 0xf5f3ee,
  blue = 0x103b76

// The three lines share one cutout so the stucco shows through the text.
let lettering
function nameplate(p) {
  if (!lettering) {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 216
    const ctx = canvas.getContext('2d')
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const [line, y, size, width] of [
      ['DR. CARLOS J. FINLAY', 40, 91, 1002],
      ['ELEMENTARY SCHOOL', 119, 91, 1002],
      ['851 S.W. 117TH AVENUE', 184, 48, 606],
    ]) {
      ctx.font = 'bold ' + size + 'px Arial'
      ctx.fillStyle = '#431c24'
      ctx.fillText(line, 516, y + 6, width)
      ctx.fillStyle = '#c8d1dc'
      ctx.fillText(line, 512, y, width)
    }
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    lettering = new T.MeshLambertMaterial({ map, alphaTest: 0.38 })
  }
  mesh(p, labelPanel, lettering, 0, 5.91, 0.454, 8.04, 1.69, 1)
}

function arch(p) {
  const panel = new T.Shape()
  panel.moveTo(-2.1, 4.09)
  panel.quadraticCurveTo(0, 5.63, 2.1, 4.09)
  panel.lineTo(2.1, 6.8)
  panel.lineTo(-2.1, 6.8)
  const top = new T.ExtrudeGeometry(panel, { depth: 0.88, bevelEnabled: false, curveSegments: 12 })
  mesh(p, top, red, 0, 0, -0.44)
  nameplate(p)
  for (const s of [-1, 1]) {
    box(p, red, s * 3.125, 3.4, 0, 2.05, 6.8, 0.88)
    for (const y of [1.48, 2.86, 4.16]) box(p, 0x742229, s * 3.125, y, 0.445, 2.05, 0.036, 0.018)
    // The pavement turns sharply past the north jamb.
    const setback = s < 0 ? 1.15 : 1.6
    for (const x of [3.95, 6.1]) cyl(p, 0xf8ba21, x * s, 0.45, setback, 0.13, 0.9)
    for (const v of [-3.2, -7.6]) box(p, blue, 1.8 * s, 1.71, v, 0.29, 3.42, 0.29)
  }
  for (const x of [-1.94, 0, 1.94]) cyl(p, 0x915045, x, 0.47, 0.65, 0.15, 0.94)
  box(p, white, 0, 3.55, -4.45, 5, 0.26, 11.65)
  box(p, 0x797e80, 0, 3.73, -4.45, 5.02, 0.1, 11.68)
  for (const v of [0.54, -2.1, -4.74, -7.38]) box(p, 0xe8d5b1, 0, 3.37, v, 0.35, 0.1, 0.55)
}

// Square palm wells fan around the curve between the parking walk and
// the north wing. Leave the two lanes past the center post unobstructed.
export const wells = [
  [387.5, 268.2, 3.9],
  [387.45, 264.25, 3.8],
  [387.9, 260.55, 4.3],
  [389.2, 256.8, 4.1],
  [391.2, 252.45, 4.25],
  [395.35, 247.6, 4.6],
  [398.5, 245, 4.15],
]

export function entrance(root, plant) {
  const p = face(root, ...portal, portalYaw)
  box(p, 0xd2cec0, 0, 0.013, -5.55, 9.45, 0.068, 13.89)
  for (const z of [-9, -6.2, -3.4, -0.6]) box(p, 0xb7b1a4, 0, 0.05, z, 9.43, 0.009, 0.034)
  for (const s of [-1, 1]) box(p, 0xb7b1a4, 1.65 * s, 0.05, -5.55, 0.034, 0.009, 13.88)
  arch(p)
  for (const [x, z, h] of wells) {
    box(root, 0x837354, x, 0.031, z, 1.2, 0.07, 1.2)
    plant(0, x, z, h)
  }
}

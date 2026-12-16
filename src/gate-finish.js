import * as T from 'three'
import { drawFiu } from './fiu.js'

// One shared sheet for both entrances. Coordinates start at the upper left.
export const finish = {
  solid: [949, 489, 4, 4],
  name: [4, 4, 1016, 76],
  modesto: [4, 94, 544, 64],
  campus: [4, 165, 232, 62],
  spes: [4, 238, 125, 48],
  scientia: [147, 238, 240, 48],
  facultas: [400, 238, 269, 48],
  seal: [724, 96, 288, 288],
  letters: [6, 311, 333, 161],
  flag: [752, 412, 88, 176],
  niche: [416, 310, 264, 278],
  brick: [419, 617, 600, 402],
  hedge: [360, 171, 172, 52],
  stone: [4, 512, 392, 508],
}

function inscriptions(g) {
  for (const [key, text] of [
    ['name', 'Florida International University'],
    ['modesto', 'Modesto A. Maidique'],
    ['campus', 'Campus'],
    ['facultas', 'FACULTAS'],
    ['scientia', 'SCIENTIA'],
    ['spes', 'SPES'],
  ]) {
    const [x, y, w, h] = finish[key]
    const metal = h > 50
    g.save()
    g.font = 'bold 64px Arial, sans-serif'
    g.letterSpacing = metal ? '2px' : '4px'
    const metrics = g.measureText(text)
    g.translate(x + 3, y + h * 0.76)
    g.scale((w - 10) / metrics.width, (h * 0.69) / metrics.actualBoundingBoxAscent)
    g.fillStyle = '#382918'
    g.shadowColor = metal ? '#291806b0' : 'transparent'
    g.shadowBlur = 4
    if (metal) g.fillText(text, 2, 3)
    g.shadowBlur = 0
    g.fillStyle = metal ? '#575552' : '#29241e'
    g.fillText(text, 1, 2)
    if (metal) {
      const gloss = g.createLinearGradient(0, -46, 0, 0)
      gloss.addColorStop(0, '#edf2f7')
      gloss.addColorStop(0.3, '#bbc8db')
      gloss.addColorStop(1, '#9aa8be')
      g.fillStyle = gloss
      g.fillText(text, 0, 0)
    }
    g.restore()
  }

  // Raised bronze roundels. The fine relief is simplified at street scale.
  g.save()
  g.translate(868, 240)
  g.fillStyle = '#392c22'
  g.strokeStyle = '#d8aa6c'
  for (const radius of [139, 130, 100, 94]) {
    g.lineWidth = radius === 139 ? 6 : 3
    g.beginPath()
    g.arc(0, 0, radius, 0, Math.PI * 2)
    g.fill()
    g.stroke()
  }
  g.fillStyle = '#e2bc80'
  g.textAlign = 'center'
  g.font = 'bold 17px Georgia,serif'
  const legend = 'FLORIDA INTERNATIONAL UNIVERSITY'
  for (let i = 0; i < legend.length; i++) {
    g.save()
    g.rotate((i - (legend.length - 1) / 2) * 0.149)
    g.fillText(legend[i], 0, -108)
    g.restore()
  }
  g.fillText('•   1965   •', 0, 121)
  g.lineWidth = 5
  g.stroke(new Path2D('M-71 -49 H71 L63 25 Q57 59 0 80 Q-57 59 -63 25 Z M-69 -35 H69 M0 -35 V78 M-66 17 H66'))
  g.fill(
    new Path2D(
      'M-48 -9 H-22 L-32 13 H-38 Z M-46 -12 Q-51 -20 -37 -31 Q-38 -21 -31 -23 Q-20 -18 -26 -12 Z M12 -19 L33 -14 L54 -19 V1 L33 7 L12 1 Z M-40 27 L0 39 L41 27 L0 63 Z',
    ),
  )
  g.restore()
  g.fillStyle = '#173458'
  g.fillRect(...finish.flag)
  drawFiu(g, 796, 501, 73, 44, true)
  g.save()
  g.shadowColor = '#302418'
  g.shadowOffsetY = 5
  g.shadowBlur = 5
  drawFiu(g, 171, 388, 314, 148)
  g.restore()
}

// Pitted, variably tinted cut coral, against smoother returned stucco.
function masonry(g, random) {
  g.save()
  g.translate(0, 508)
  g.fillStyle = '#9c917f'
  g.fillRect(0, 0, 400, 516)
  for (let row = 0; row < 12; row++) {
    for (let x = row % 2 ? -50 : 0; x < 400; x += 100) {
      const k = Math.floor(random() * 28)
      g.fillStyle = 'rgb(' + (242 - k) + ',' + (238 - k) + ',' + (225 - k) + ')'
      g.fillRect(x, row * 43, 99, 42)
    }
  }
  for (let i = 0; i < 14500; i++) {
    const r = 0.55 + random() ** 6 * 3.6
    g.fillStyle = i % 3 ? '#67544247' : '#fff9de85'
    g.fillRect(random() * 400, random() * 516, r, r * 0.76)
  }
  g.restore()
  // The planting bands share a mottled leaf tile, tinted by bed.
  g.fillStyle = '#76766c'
  g.fillRect(355, 166, 180, 62)
  for (let i = 0; i < 5800; i++) {
    g.fillStyle = i % 3 ? '#dedcc388' : '#1f250984'
    g.fillRect(355 + random() * 178, 166 + random() * 58, 1 + random() * 4, 2 + random() * 3)
  }
  // Recess shadow under the hood of each blind arch.
  const shade = g.createLinearGradient(410, 310, 410, 594)
  shade.addColorStop(0, '#875734')
  shade.addColorStop(0.24, '#dcac76')
  shade.addColorStop(1, '#f3cb95')
  g.fillStyle = shade
  g.fillRect(410, 303, 277, 292)
  const edge = g.createLinearGradient(414, 310, 680, 310)
  for (const [k, c] of [
    [0, '#60391f82'],
    [0.12, '#60391f00'],
    [0.94, '#60391f00'],
    [1, '#60391f47'],
  ])
    edge.addColorStop(k, c)
  g.fillStyle = edge
  g.fillRect(410, 303, 277, 292)
}

function pavers(g, random) {
  g.save()
  g.beginPath()
  g.rect(414, 610, 610, 414)
  g.clip()
  g.fillStyle = '#74665e'
  g.fillRect(414, 610, 610, 414)
  g.translate(719, 818)
  g.rotate(Math.PI / 4)
  for (let i = -47; i <= 47; i++)
    for (let j = -32; j <= 32; j++) {
      const k = Math.floor(random() * 18)
      g.fillStyle = 'rgb(' + (205 - k) + ',' + (181 - k) + ',' + (177 - k) + ')'
      g.fillRect(15 * j + (i % 2) * 7.5, 9 * i, 14.28, 8.35)
    }
  g.restore()
  g.fillStyle = '#f6dfb9'
  for (let i = 0; i < 40; i++) g.fillRect(419 + i * 15, 617, 14.4, 20)
}

let material
export function gateFinish() {
  if (material) return material
  let map
  if (typeof CanvasRenderingContext2D !== 'undefined') {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1024
    const g = canvas.getContext('2d')
    g.fillStyle = '#fff'
    g.fillRect(875, 410, 149, 180)
    let seed = 112
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    inscriptions(g)
    masonry(g, random)
    pavers(g, random)
    map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
  } else map = new T.Texture()
  material = new T.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.36 })
  return material
}

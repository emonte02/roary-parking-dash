import { drawFiu } from '../../fiu.js'
import { CanvasTexture, DoubleSide, MeshLambertMaterial, SRGBColorSpace } from 'three'
import { diagonal } from './plan.js'
import { wall } from './surfaces.js'

// One original sheet for the painted fascia, stadium marker, score display,
// chair backs and retired numbers. No photo panels or fetched artwork.
const gold = '#f3ca72',
  ivory = '#fff7e2',
  ink = '#182945'
const W = 1024
const cells = {
  letters: [0, 0, 286, 134],
  crest: [290, 0, 165, 165],
  office: [460, 0, 300, 143],
  sign: [765, 0, 255, 160],
  press: [0, 170, 420, 116],
  baseball: [428, 170, 592, 87],
  panthers: [440, 263, 306, 89],
  board: [0, 368, 470, 390],
  truss: [0, 774, 470, 92],
  chairs: [0, 881, 1018, 135],
  lamp: [760, 263, 252, 86],
  banner: [490, 619, 523, 103],
  distance: [772, 367, 125, 69],
  middle: [900, 367, 122, 69],
}
const jerseys = [
  ['PEREZ', 3],
  ['LOWELL', 15],
  ['PRICE', 21],
  ['MENDEZ', 23],
]
for (let i = 0; i < 4; i++) cells['shirt' + i] = [490 + 132 * i, 735, 125, 129]
export function region(name) {
  const [x, y, w, h] = cells[name]
  return [x / W, y / W, (x + w) / W, (y + h) / W]
}
let material
export function paint() {
  if (material) return material
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = W
  const g = canvas.getContext('2d')
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const fill = (color, x, y, w, h) => {
    g.fillStyle = color
    g.fillRect(x, y, w, h)
  }
  function text(str, x, y, h, w, color = ivory, font = 'Georgia', stroke = 0) {
    if (str === 'FIU') return drawFiu(g, x, y, w, h * 0.88, color !== ink)
    g.fillStyle = color
    g.font = '900 ' + h + 'px ' + font
    if (stroke) {
      g.strokeStyle = ivory
      g.lineWidth = stroke
      g.strokeText(str, x, y, w)
    }
    g.fillText(str, x, y, w)
  }
  function tile(name, fn) {
    const [x, y, w, h] = cells[name]
    g.save()
    g.translate(x, y)
    g.beginPath()
    g.rect(0, 0, w, h)
    g.clip()
    fn(w, h)
    g.restore()
  }
  tile('letters', () => drawFiu(g, 143, 67, 260, 122, true))
  tile('crest', () => {
    for (const [r, c] of [
      [79, ivory],
      [76, '#293854'],
      [58, gold],
      [55, ink],
      [38, ivory],
    ]) {
      g.fillStyle = c
      g.beginPath()
      g.arc(82, 82, r, 0, Math.PI * 2)
      g.fill()
    }
    text('BASEBALL', 82, 19, 13, 86)
    text('PANTHERS', 82, 148, 13, 95)
    text('FIU', 82, 85, 34, 66, ink)
    for (const side of [-1, 1])
      for (let i = -3; i <= 3; i++) {
        g.save()
        g.translate(82 + side * (37 - 1.45 * Math.abs(i)), 82 + i * 6)
        g.rotate(i * side * 0.16)
        fill('#994336', -3, -0.9, 6, 1.8)
        g.restore()
      }
  })
  tile('office', () => {
    text('FIU', 150, 22, 47, 89, gold)
    text('PANTHER', 150, 70, 45, 241)
    text('TICKET OFFICE', 150, 117, 48, 288)
  })
  tile('sign', (w, h) => {
    fill('#174995', 0, 0, w, h)
    fill(gold, 0, 0, w, 32)
    text('FIU', w / 2, 18, 32, 84, ink)
    text('Baseball Stadium', w / 2, 89, 30, 237)
  })
  tile('press', () => {
    text('HOME OF THE', 210, 34, 61, 402, '#f0d5ad', 'Georgia', 2)
    text('PANTHERS', 210, 88, 60, 327, '#f0d5ad', 'Georgia', 2)
  })
  tile('baseball', () => {
    drawFiu(g, 97, 44, 167, 77, true)
    text('BASEBALL', 389, 46, 89, 380, ivory, 'Arial')
  })
  tile('panthers', () => {
    g.transform(1, -0.06, -0.2, 1, 12, 9)
    text('Panthers', 151, 41, 72, 265, gold, 'Georgia', 3)
    fill(gold, 34, 72, 225, 4)
  })
  tile('board', (w, h) => {
    fill('#08131b', 0, 0, w, h)
    for (let i = 0; i < 15; i++) fill(i % 2 ? '#13567c' : '#10537a', 84 + i * 20, 0, 20, 164)
    text('FIU', 235, 72, 122, 248, gold, 'Georgia', 4)
    text('P A N T H E R S', 235, 143, 26, 233)
    for (const x of [0, 388]) {
      fill(ink, x, 0, 82, 164)
      text('FIU', x + 41, 83, 34, 72)
    }
    fill('#203a55', 0, 170, w, 47)
    text('PANTHER BASEBALL', 235, 198, 34, 418)
    for (const [i, t] of ['AT BAT', 'BALL', 'STRIKE', 'OUT', 'H/E'].entries()) {
      text(t, 47 + 94 * i, 237, 18, 72, ivory, 'Arial')
      text('0', 47 + 94 * i, 265, 30, 55, '#ffba3a', 'monospace')
    }
    fill('#e0dab6', 0, 284, w, 2)
    text('1 2 3 4 5 6 7 8 9    R H E', 283, 300, 23, 356, ivory, 'monospace')
    for (const [j, t] of ['GUEST', 'FIU'].entries()) {
      text(t, 51, 331 + 35 * j, 24, 89, gold, 'Arial')
      text('0 0 0 0 0 0 0 0 0    0 0 0', 283, 331 + 35 * j, 28, 356, '#ffbc30', 'monospace')
    }
  })
  tile('truss', () => {
    g.strokeStyle = '#646b71'
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(0, 76)
    g.quadraticCurveTo(234, -49, 470, 76)
    g.stroke()
    for (let i = 0; i <= 10; i++) fill('#75787a', 46.5 * i, 15 + (5 - i) ** 2 * 2.4, 4, 81)
    text('FIU', 235, 31, 38, 113, gold)
    text('BASEBALL', 235, 71, 50, 310, gold)
  })
  tile('chairs', () => {
    for (let j = 0; j < 12; j++) {
      const x = j * 85
      fill('#132334', x + 37, 67, 12, 72)
      fill('#132337', x + 3, 14, 79, 89)
      fill(j % 3 ? '#344e69' : '#3f5973', x + 5, 9, 75, 84)
      fill('#6382a1', x + 8, 7, 69, 5)
      fill('#132637', x + 2, 75, 82, 23)
      fill('#b4bbc5', x + 34, 14, 16, 10)
      fill('#121e2c', x + 1, 54, 5, 56)
    }
  })
  tile('lamp', () => {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 7; i++) {
        g.fillStyle = ivory
        g.beginPath()
        g.arc(18 + i * 36, 21 + j * 42, 14, 0, 2 * Math.PI)
        g.fill()
      }
  })
  tile('banner', () => {
    drawFiu(g, 90, 52, 152, 80, true)
    text('BASEBALL', 345, 55, 92, 330, gold, 'Georgia', 3)
  })
  for (const [i, [name, no]] of jerseys.entries())
    tile('shirt' + i, () => {
      g.fillStyle = ivory
      g.beginPath()
      for (const [x, y] of [
        [3, 32],
        [33, 8],
        [92, 8],
        [122, 32],
        [110, 53],
        [99, 47],
        [99, 120],
        [26, 120],
        [26, 47],
        [15, 53],
      ])
        g.lineTo(x, y)
      g.fill()
      text(name, 62, 32, 15, 65, ink, 'Arial')
      text(String(no), 62, 78, 58, 67, ink, 'Arial')
    })
  for (const [k, t] of [
    ['distance', '325'],
    ['middle', '375'],
  ])
    tile(k, () => text(t, 61, 40, 67, 116))
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  material = new MeshLambertMaterial({ map, alphaTest: 0.36, side: DoubleSide, vertexColors: true })
  return material
}

export function lettering(art) {
  function sign(name, u, v, y, w, h, dir = 1) {
    wall(
      art,
      0xffffff,
      diagonal(u - (dir * w) / 2, v),
      diagonal(u + (dir * w) / 2, v),
      y - h / 2,
      y + h / 2,
      region(name),
    )
  }
  sign('letters', 0, 4.94, 11.18, 3.32, 1.68)
  sign('crest', 0, 4.94, 8.56, 2.35, 2.35)
  sign('office', 9.825, 5.34, 3.11, 3.07, 1.24)
  sign('press', 0, -4.43, 7.16, 5.58, 1.4, -1)
  wall(art, 0xffffff, [481.47, 709.81], [494.93, 709.81], 2.71, 12.63, region('board'))
  wall(art, 0xffffff, [481.47, 709.8], [494.93, 709.8], 12.65, 14.62, region('truss'))
  wall(art, 0xffffff, [434.56, 739.45], [437.75, 723.76], 0.56, 2.12, region('baseball'))
  wall(art, 0xffffff, [443.8, 712.117], [445.8, 712.117], 1.38, 2.33, region('distance'))
  wall(art, 0xffffff, [545, 812.8], [545, 814.9], 1.38, 2.33, region('distance'))
  wall(art, 0xffffff, [497.2, 712.12], [499.4, 712.12], 1.32, 2.34, region('middle'))
  for (const [i, a] of [449, 451.12, 808, 805.88].entries()) {
    const end = (d) => (i < 2 ? [a + d, 712.12] : [544.97, a + d])
    wall(art, 0xffffff, end(-0.86), end(0.86), 0.44, 2.24, region('shirt' + i))
  }
}

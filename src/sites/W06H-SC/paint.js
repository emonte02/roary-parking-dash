import { drawFiu } from '../../fiu.js'
import { plate } from './plan.js'

export const sign = {
  score: [652, 4, 368, 156],
  sponsor: [652, 174, 368, 64],
  club: [652, 250, 368, 78],
  cusa: [652, 342, 368, 56],
  field: [652, 410, 368, 68],
  rail: [652, 490, 368, 140],
  eyes: [4, 645, 324, 65],
  name: [344, 645, 328, 65],
  script: [688, 645, 332, 65],
  seats: [4, 721, 550, 40],
  lamp: [846, 721, 174, 40],
  door: [4, 776, 68, 138],
  glass: [80, 776, 104, 138],
  double: [193, 776, 120, 138],
  mesh: [323, 776, 406, 138],
  hvac: [739, 776, 280, 138],
  brace: [4, 927, 200, 92],
  flag: [222, 927, 165, 92],
  stair: [400, 927, 280, 92],
  bench: [690, 927, 273, 92],
  distance: [572, 718, 88, 44],
}

export function fencePoint(i) {
  const a = (i * Math.PI) / 48,
    r = 62.48 + 3.05 * Math.sin(2 * a)
  return [plate[0] + r * Math.cos(a), plate[1] - r * Math.sin(a)]
}

function diamond(g) {
  g.save()
  g.beginPath()
  g.rect(0, 0, 640, 640)
  g.clip()
  g.scale(640 / 72, 640 / 72)
  g.translate(-276, -339)
  g.fillStyle = '#b9835b'
  g.fillRect(276, 339, 72, 72)
  g.beginPath()
  g.moveTo(278.4, 408)
  g.lineTo(343.5, 408)
  for (let i = 0; i <= 24; i++) {
    const [x, z] = fencePoint(i)
    g.lineTo(x - 3.25 * Math.cos((i * Math.PI) / 48), z + 3.25 * Math.sin((i * Math.PI) / 48))
  }
  g.lineTo(278.4, 342.65)
  g.closePath()
  g.save()
  g.clip()
  g.fillStyle = '#53783e'
  g.fillRect(276, 339, 72, 72)
  for (let i = 0; i < 16; i += 2) {
    g.fillStyle = '#ffffff0b'
    g.fillRect(276 + i * 4.6, 339, 4.6, 72)
  }
  g.restore()
  const [x, z] = plate,
    h = 9.27
  g.fillStyle = '#d18b57'
  g.beginPath()
  g.arc(x + h, z - h, 18.3, 0, Math.PI * 2)
  g.fill()
  g.fillRect(276, z - h * 2, 3 * h, 28)
  g.fillRect(x - 1, z - h * 2 - 1, 2 * h + 2, 2 * h + 2)
  g.strokeStyle = '#fff7df'
  g.lineWidth = 0.12
  g.beginPath()
  g.arc(x + h, z - h, 2.44, 0, Math.PI * 2)
  g.stroke()
  // Fixed grain avoids consuming any random numbers from campus planting.
  let seed = 17
  const jitter = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 21500; i++) {
    g.fillStyle = i % 2 ? '#302b1910' : '#fff5c011'
    g.fillRect(276 + 72 * jitter(), 339 + 72 * jitter(), 0.14, 0.12)
  }
  // Trim the sheet at the actual curved fence and the plate chamfer.
  g.globalCompositeOperation = 'destination-out'
  g.beginPath()
  g.moveTo(276, 339.42)
  for (let i = 24; i >= 0; i--) g.lineTo(...fencePoint(i))
  g.lineTo(346.68, 411)
  g.lineTo(348, 411)
  g.lineTo(348, 339)
  g.lineTo(276, 339)
  g.closePath()
  g.fillStyle = 'black'
  g.fill()
  g.beginPath()
  g.moveTo(276, 404.8)
  g.lineTo(280.7, 409.5)
  g.lineTo(293.3, 409.5)
  g.lineTo(293.3, 410.25)
  g.lineTo(348, 410.25)
  g.lineTo(348, 411)
  g.lineTo(276, 411)
  g.fill()
  g.restore()
}

// All lettering and fabric are drawn locally. No photographed spectators,
// backdrops or downloads in the game.
export function paint(g) {
  function fill(color, ...p) {
    g.fillStyle = color
    g.fillRect(...p)
  }
  function text(s, x, y, size, w, color = '#fffdf2', font = 'Arial') {
    if (s === 'FIU') return drawFiu(g, x, y - size * 0.38, w, size * 0.84, true)
    g.font = '900 ' + size + 'px ' + font
    g.textAlign = 'center'
    g.fillStyle = color
    g.fillText(s, x, y, w)
  }
  function line(c, w, x, y, u, v) {
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(u, v)
    g.lineWidth = w
    g.strokeStyle = c
    g.stroke()
  }
  const chalk = '#fcfcf6',
    gold = '#e2b359',
    blue = '#102e51'
  fill(chalk, 980, 965, 44, 59)
  diamond(g)
  fill('#141f2b', 650, 1, 374, 163)
  fill('#104778', 650, 2, 374, 32)
  text('Baptist Health Stadium', 837, 27, 29, 349, chalk, 'Georgia')
  text('BALL       STRIKE       OUT       H/E', 842, 50, 14, 342)
  text('1         0         2', 805, 70, 20, 290, '#ff4d42', 'monospace')
  text('TEAM      1   2   3   4   5   6   7     R   H   E', 836, 86, 13, 340)
  for (const [y, team, s] of [
    [104, 'GUEST', '0 0 1 0       1 3 0'],
    [124, 'FIU', '1 0 3         4 6 0'],
  ]) {
    text(team, 692, y, 15, 64)
    text(s, 863, y, 19, 266, '#ff5141', 'monospace')
  }
  fill(blue, 650, 132, 374, 30)
  drawFiu(g, 685, 147, 36, 17, true)
  text('SPORTS       shopFIU       FIUsports.com', 858, 153, 17, 299)
  for (const [region, word] of [
    [sign.sponsor, 'Baptist Health Stadium'],
    [sign.field, 'Felsberg Field'],
  ]) {
    const [x, y, w, h] = region
    fill(chalk, x - 2, y - 2, w + 4, h + 4)
    fill('#0b436c', x + 3, y + 4, w - 6, h - 8)
    text(word, x + w / 2, y + h * 0.72, 39, w - 22, chalk, 'Georgia')
  }
  fill('#252d3b', 650, 248, 374, 82)
  text('Baptist', 733, 275, 25, 150, chalk, 'Georgia')
  text('Health Stadium', 733, 309, 27, 157, chalk, 'Georgia')
  fill(chalk, 821, 257, 2, 65)
  text('FIU', 915, 289, 45, 160, chalk, 'Georgia')
  text('Softball', 915, 318, 29, 180)
  fill(blue, 650, 339, 374, 62)
  text('Baptist Health     C-USA', 836, 382, 36, 342)
  for (const [x, y, w, h] of [sign.rail, sign.mesh]) {
    for (let i = -h; i < w; i += x === 652 ? 11 : 8)
      for (const s of [-1, 1]) {
        const a = Math.max(0, -i),
          b = Math.min(h, w - i)
        line(
          x === 652 ? '#515c65' : '#464c53',
          x === 652 ? 1 : 0.75,
          x + i + a,
          y + (s < 0 ? h - a : a),
          x + i + b,
          y + (s < 0 ? h - b : b),
        )
      }
    if (x === 652) {
      for (let i = 0; i <= 6; i++) fill('#76828b', x + (w * i) / 6 - 2, y, 4, h)
      fill('#c2c7c8', x, y, w, 6)
      fill('#606872', x, y + h - 5, w, 5)
    }
  }
  fill(blue, 0, 642, 1024, 72)
  for (const s of [-1, 1]) {
    g.save()
    g.translate(166, 647)
    g.scale(s, 1)
    for (const [color, pts] of [
      [
        gold,
        [
          [0, 61],
          [7, 10],
          [70, 38],
          [127, 0],
          [144, 0],
          [110, 63],
        ],
      ],
      [
        blue,
        [
          [8, 63],
          [19, 25],
          [62, 47],
          [128, 0],
          [104, 58],
        ],
      ],
      [
        chalk,
        [
          [34, 37],
          [66, 48],
          [88, 34],
          [69, 55],
        ],
      ],
    ]) {
      g.fillStyle = color
      g.beginPath()
      for (const p of pts) g.lineTo(...p)
      g.fill()
    }
    fill(blue, 59, 44, 9, 8)
    g.restore()
  }
  drawFiu(g, 400, 677, 92, 43, true)
  text('SOFTBALL', 560, 695, 49, 205, chalk, 'Georgia')
  text('Panthers', 855, 698, 63, 298, gold, 'cursive')
  for (let x = 4; x < 554; x += 39.3) {
    g.fillStyle = '#112b43'
    g.beginPath()
    g.roundRect(x, 723, 37, 38, 7)
    g.fill()
    fill('#214f76', x + 3, 726, 31, 17)
    fill('#7694a7', x + 4, 726, 29, 2)
  }
  fill('#134678', 570, 717, 96, 47)
  text('205', 615, 755, 38, 85, gold)
  fill('#495361', 846, 736, 174, 6)
  for (let j = 0; j < 5; j++) {
    g.fillStyle = '#e9ebe7'
    g.beginPath()
    g.arc(864 + 34 * j, 741, 13, 0, 2 * Math.PI)
    g.fill()
  }
  for (const rect of [sign.door, sign.glass, sign.double]) {
    const [x, y, w, h] = rect
    fill('#a6aaa8', x - 1, y - 1, w + 2, h + 2)
    fill('#4d5761', x + 2, y + 3, w - 4, h - 4)
    fill(rect === sign.glass ? '#36546a' : '#e2e4e1', x + 4, y + 5, w - 7, h - 7)
    if (rect === sign.glass) {
      fill('#506e81', x + 4, y + 5, w - 7, 61)
      fill('#bdbdb9', x + w / 2, y + 5, 3, h - 5)
    } else {
      if (rect === sign.double) fill('#677076', x + w / 2, y + 5, 2, h - 5)
      fill('#2c3946', rect === sign.double ? x + w / 2 - 10 : x + w - 13, y + 69, 8, 3)
      fill('#888f93', x + 5, y + 126, w - 9, 6)
    }
  }
  fill('#c3c9cc', 737, 773, 286, 144)
  for (let j = 0; j < 8; j++) fill('#889196', 739, 781 + 16 * j, 280, 4)
  for (const x of [740, 875, 1010]) fill(chalk, x, 774, 6, 140)
  for (const x of [6, 202]) {
    line('#3a4851', 4, x, 927, 208 - x, 1019)
    fill('#485560', x - 2, 927, 5, 92)
  }
  for (let i = 0; i < 13; i++) fill(i % 2 ? chalk : '#ba3e38', 221, 927 + 7 * i, 167, 7.2)
  fill(blue, 221, 927, 68, 50)
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 6 - (i % 2); j++) fill(chalk, 225 + j * 11 + (i % 2) * 5, 931 + i * 5, 2, 2)
  for (let i = 0; i < 16; i++) {
    fill('#adb6b8', 399, 926 + i * 5.82, 282, 6)
    fill('#505f6a', 399, 926 + i * 5.82, 282, 2)
  }
  fill('#4e5963', 690, 926, 274, 95)
  for (let i = 0; i < 12; i++) {
    fill('#78828c', 690, 926 + 8 * i, 274, 1)
    fill('#2e3943', 690, 929 + 8 * i, 274, 2)
  }
}

import { CanvasTexture, DoubleSide, MeshLambertMaterial, SRGBColorSpace } from 'three'

// The louver blades, open guard cables and cell joints stay in one
// mipmapped draw with the opaque shell. All artwork is generated here.
export const plain = [242, 360, 0, 0]
export const boards = [4, 4, 244, 248]
export const shutters = [260, 5, 244, 192]
export const glazing = [4, 263, 222, 182]
export const modules = [260, 212, 240, 192]
export const guard = [263, 417, 240, 90]
export const paving = [5, 452, 222, 56]
export const disc = [230, 260, 24, 24]
export const fascia = [263, 471, 240, 36]
let finish
export function material() {
  if (finish) return finish
  finish = new MeshLambertMaterial({ vertexColors: true, alphaTest: 0.39 })
  finish.shadowSide = DoubleSide
  if (typeof document === 'undefined') return finish
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const g = canvas.getContext('2d')
  function paint(color, ...rect) {
    g.fillStyle = color
    g.fillRect(...rect)
  }
  paint('#ffffff', 0, 0, 512, 512)
  // A weathered deck with butt joints, staggered at the ramp returns.
  for (let i = 0; i < 63; i++) {
    const y = 2 + 4 * i
    paint(['#b3987b', '#af9076', '#bd9e82', '#b29880', '#a88f76'][i % 5], 2, y, 248, 4)
    paint('#7a6754', 2, y, 248, 1)
    paint('#f9d9ae77', 2, y + 1, 248, 0.65)
    for (let x = 6 + ((17 * i) % 54); x < 250; x += 59) paint('#69564b', x, y, 0.85, 4)
  }
  for (let i = 0; i < 24; i++) {
    const y = 5 + i * 8
    paint('#838985', 260, y, 244, 8)
    paint('#d5d5ca', 260, y, 244, 5)
    paint('#faf9ee', 260, y, 244, 1.5)
    g.clearRect(260, y + 6, 244, 2)
  }
  for (const x of [260, 381, 501]) paint('#f4f6f4', x, 5, 3, 192)
  // Closed reflective panes. The light line between sky and dark trees
  // is deliberately broken up so it reads through the projecting frame.
  const glass = g.createLinearGradient(0, 263, 0, 445)
  for (const [t, color] of [
    [0, '#203537'],
    [0.34, '#779497'],
    [0.55, '#a8bfbb'],
    [0.7, '#556c61'],
    [1, '#273c41'],
  ])
    glass.addColorStop(t, color)
  paint(glass, ...glazing)
  for (let x = 4; x < 226; x += 2) {
    const y = 373 + 7 * Math.sin(x / 8) + 3 * Math.sin(x * 0.8) + 8 * Math.cos(x / 28)
    paint('#19383177', x, y, 2, 411 - y)
  }
  for (const x of [4, 78, 152]) {
    paint('#253b40', x, 263, 5, 182)
    paint('#f5f3e8', x + 1, 263, 3, 182)
    paint('#e4ffff1c', x + 6, 264, 12, 179)
    paint('#12272b45', x + 67, 264, 7, 179)
  }
  // Six shallow courses of modules with a shorter pair in the middle.
  for (let j = 0; j < 6; j++) {
    for (let i = 0; i < 6; i++) {
      const x = 260 + 40 * i,
        y = 212 + 32 * j
      paint('#a2a8a8', x, y, 40, 32)
      paint('#1e2c37', x + 1, y + 1, 39, 31)
      for (let u = 2; u < 38; u += 6)
        for (let v = 2; v < 30; v += 6) paint((i + j) % 3 ? '#344552' : '#3c4b54', x + u, y + v, 5.6, 5.5)
    }
  }
  g.clearRect(259, 414, 248, 67)
  for (let i = 0; i <= 4; i++) {
    paint('#6b7979', 263 + 59 * i, 417, 4, 54)
    paint('#e5e6df', 263 + 59 * i, 417, 2, 54)
  }
  for (let y = 421; y < 471; y += 8) paint('#979f9c', 263, y, 240, 1.2)
  paint('#ecebe3', 263, 417, 240, 4)
  paint('#d5d0c1', ...paving)
  for (let x = 5; x < 227; x += 24) paint('#aba697', x, 452, 0.62, 56)
  for (let y = 452; y < 508; y += 7) paint('#aca899', 5, y, 222, 0.38)
  // Sun-bleached vertical boards below the rail, with a dark kick.
  paint('#372f2a', ...fascia)
  for (let x = 263; x < 503; x += 5) {
    paint(x % 3 ? '#947766' : '#806653', x, 473, 4.4, 30)
    paint('#c3a98b', x, 473, 0.7, 30)
  }
  paint('#b4997e', 263, 471, 240, 2)
  g.clearRect(228, 258, 28, 28)
  g.beginPath()
  g.arc(242, 272, 12, 0, 2 * Math.PI)
  g.fillStyle = '#dadbd6'
  g.fill()
  finish.map = new CanvasTexture(canvas)
  finish.map.colorSpace = SRGBColorSpace
  finish.map.anisotropy = 4
  return finish
}

import { CanvasTexture, MeshLambertMaterial, SRGBColorSpace } from 'three'

// One original 512 px sheet for the small fixtures. The three sashes have
// different blind heights. The frames and the deep masonry reveals are
// separate so the glass stays in shadow at grazing angles.
export const panes = [6, 174, 342].map((x) => [x, 6, 158, 156])
export const door = [8, 182, 136, 302]
export const grille = [164, 182, 128, 115]
export const letter = [311, 182, 176, 176]
export const plain = [469, 465, 3, 3]
let material

export function finish() {
  if (material) return material
  const paint = new MeshLambertMaterial({ vertexColors: true })
  if (typeof document === 'undefined') return paint
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const g = canvas.getContext('2d')
  function fill(color, ...r) {
    g.fillStyle = color
    g.fillRect(...r)
  }
  fill('#fff', 0, 0, 512, 512)
  for (const [i, [x, y, w, h]] of panes.entries()) {
    fill('#8d897a', x - 2, y - 2, w + 4, h + 4)
    fill('#f6f5e9', x + 2, y + 2, w - 4, h - 4)
    for (const u of [x + 7, x + 83]) {
      fill('#536263', u, y + 7, 68, h - 14)
      const glass = g.createLinearGradient(u, y, u + 19, y + h)
      glass.addColorStop(0, '#1b282e')
      glass.addColorStop(0.42, ['#42545a', '#2f4249', '#4a5651'][i])
      glass.addColorStop(0.76, '#233031')
      glass.addColorStop(1, '#364342')
      fill(glass, u + 2, y + 9, 64, h - 19)
      const closed = [3, 23, 12][i] * 5
      for (let j = 0; j < closed; j += 5) {
        fill('#a4a392', u + 2, y + 10 + j, 64, 4)
        fill('#777b70', u + 2, y + 14 + j, 64, 1)
      }
      fill('#0e181d73', u + 2, y + 9, 64, 13)
      fill('#10141f4d', u + 2, y + 9, 5, h - 19)
      fill('#eaf5ef1a', u + 4, y + 21, 59, h - 37)
    }
    fill('#a2987e', x + 76, y + 6, 2, h - 12)
    fill('#e5e0ce', x, y + h - 4, w, 4)
  }

  fill('#514c42', ...door)
  fill('#efe7cf', 11, 184, 130, 298)
  fill('#172a38', 18, 191, 116, 291)
  fill('#364c5c', 21, 195, 111, 284)
  for (const y of [211, 347]) {
    fill('#566776', 30, y, 93, 112)
    fill('#152d40', 31, y + 1, 91, 109)
    fill('#354959', 35, y + 5, 85, 105)
  }
  fill('#bfbba6', 74, 266, 5, 5)
  fill('#1c2c39', 23, 321, 13, 32)
  fill('#dfd7b8', 26, 324, 7, 7)
  fill('#ccccc7', 26, 339, 20, 5)
  fill('#797c76', 19, 468, 113, 10)
  fill('#c1baa6', ...grille)
  fill('#323d3c', 170, 188, 116, 103)
  for (let y = 189; y < 288; y += 6) fill('#8d9386', 171, y, 114, 3)
  for (let x = 178; x <= 282; x += 15) fill('#c8c4af', x, 188, 2, 103)
  fill('#e1c796', ...letter)
  g.font = 'bold 159px Arial'
  g.textAlign = 'center'
  for (const [x, y, color] of [
    [405, 336, '#ac875d'],
    [401, 330, '#10223d'],
    [398, 327, '#173d70'],
  ]) {
    g.fillStyle = color
    g.fillText('E', x, y)
  }
  paint.map = new CanvasTexture(canvas)
  paint.map.colorSpace = SRGBColorSpace
  paint.map.anisotropy = 4
  return (material = paint)
}

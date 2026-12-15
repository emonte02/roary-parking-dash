import { CanvasTexture, MeshLambertMaterial, SRGBColorSpace } from 'three'

// One opaque sheet for the narrow metal flutes, lattice, glass and signs.
// Draw the abstract shield and window colors locally at game resolution.
export const endWall = [8, 8, 496, 194]
export const panes = [8, 108, 208].map((x) => [x, 218, 84, 148])
export const leaf = [308, 216, 78, 158]
export const marker = [405, 229, 96, 100]
export const plain = [460, 354, 0, 0]
export const flutes = [8, 389, 496, 46]
export const lattice = [8, 455, 496, 48]
let material

export function finish() {
  if (material) return material
  material = new MeshLambertMaterial({ vertexColors: true })
  if (typeof document === 'undefined') return material
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const g = canvas.getContext('2d')
  function fill(color, ...bounds) {
    g.fillStyle = color
    g.fillRect(...bounds)
  }
  function shape(color, ...points) {
    g.beginPath()
    for (const p of points) g.lineTo(...p)
    g.closePath()
    g.fillStyle = color
    g.fill()
  }
  function type(color, word, x, y, span, font) {
    g.fillStyle = color
    g.font = font
    g.textAlign = 'center'
    g.fillText(word, x, y, span)
  }
  fill('#fff', 0, 0, 512, 512)
  for (const [top, height, pitch] of [
    [4, 202, 9],
    [384, 58, 4],
  ]) {
    for (let i = 2; i < 512; i += pitch) {
      fill('#dbdeda', i, top, 1, height)
      fill('#eef0eb', i + 1, top, 1, height)
    }
    const shade = g.createLinearGradient(0, top, 0, top + height)
    shade.addColorStop(0, '#151f2a79')
    shade.addColorStop(0.13, '#151f2a00')
    shade.addColorStop(0.81, '#37352200')
    shade.addColorStop(1, '#37352243')
    fill(shade, 0, top, 512, height)
  }

  // The south lettering brackets a central green badge under the ridge.
  const ink = '#172020'
  for (const [word, x] of [
    ['ARMY', 120],
    ['ROTC', 392],
  ])
    type(ink, word, x, 134, 137, '900 86px Arial')
  shape(ink, [202, 57], [256, 39], [310, 57], [307, 148], [256, 171], [205, 148])
  shape('#7f8971', [207, 61], [256, 46], [305, 61], [302, 144], [256, 164], [210, 144])
  shape(ink, [210, 76], [301, 76], [300, 135], [212, 135])
  shape('#87937f', [213, 80], [291, 80], [250, 102], [213, 102])
  shape('#87937f', [297, 84], [297, 131], [258, 131], [258, 105])
  for (const [x, y] of [
    [256, 64],
    [234, 118],
  ]) {
    const star = Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? 5 : 12
      return [x + Math.sin((i * Math.PI) / 5) * r, y - Math.cos((i * Math.PI) / 5) * r]
    })
    shape(y === 64 ? ink : '#8b9982', ...star)
  }
  fill(ink, 226, 142, 60, 4)
  for (const [i, [x, y, w, h]] of panes.entries()) {
    fill('#263434', x - 2, y - 2, w + 4, h + 4)
    const glass = g.createLinearGradient(x, y, x + 26, y + h)
    glass.addColorStop(0, '#192930')
    glass.addColorStop(0.5, ['#546669', '#486767', '#866d39'][i])
    glass.addColorStop(1, '#162b30')
    fill(glass, x + 3, y + 3, w - 6, h - 6)
    if (i) {
      const color = i === 1 ? '#789e94' : '#c9a24c'
      for (const offset of [y + 9, y + 79]) {
        shape(
          color,
          [x + 9, offset + 6],
          [x + 30, offset + 14],
          [x + 64, offset + 3],
          [x + 47, offset + 21],
          [x + 58, offset + 50],
          [x + 30, offset + 31],
          [x + 9, offset + 48],
          [x + 21, offset + 22],
        )
        shape(
          '#21353a',
          [x + 28, offset + 12],
          [x + 37, offset + 22],
          [x + 52, offset + 19],
          [x + 41, offset + 32],
        )
      }
    }
    fill('#bfd9dd25', x + 6, y + 6, 18, h - 12)
    fill('#122528', x, y + 69, w, 9)
    fill('#c5c8c2', x, y + 70, w, 4)
  }

  fill('#3d4645', ...leaf)
  fill('#ece8dd', 311, 219, 72, 155)
  fill('#adafa7', 331, 238, 32, 38)
  fill('#242c2c', 333, 240, 28, 34)
  fill('#172029', 335, 242, 24, 29)
  fill('#b3b4aa', 313, 363, 68, 9)
  fill('#15356a', 402, 226, 102, 106)
  fill('#d8af58', 405, 229, 96, 11)
  type('#faf6dc', 'Army', 453, 278, 85, 'bold 29px Georgia')
  type('#faf6dc', 'ROTC', 453, 305, 85, 'bold 29px Georgia')

  fill('#656962', 0, 448, 512, 64)
  for (let i = -64; i < 568; i += 12)
    for (const dir of [-1, 1]) {
      g.beginPath()
      g.moveTo(i, 448)
      g.lineTo(i + dir * 64, 512)
      g.strokeStyle = dir < 0 ? '#d6d8ce' : '#f2efe3'
      g.lineWidth = 2.7
      g.stroke()
    }
  material.map = new CanvasTexture(canvas)
  material.map.colorSpace = SRGBColorSpace
  material.map.anisotropy = 4
  return material
}

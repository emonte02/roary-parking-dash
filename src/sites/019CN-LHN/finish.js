import { CanvasTexture, MeshLambertMaterial, SRGBColorSpace } from 'three'

// Original small atlas. Inset sash, vertical blinds, louvres, grooves and
// the entrance lettering share the wall draw, including on the narrow returns.
export const sash = [4, 136, 268, 400].map((x) => [x, 4, 124, 174])
export const grid = [536, 4, 206, 202]
export const door = [752, 4, 224, 202]
export const flutes = [4, 220, 90, 281]
export const vent = [108, 220, 180, 182]
export const stucco = [300, 220, 310, 164]
export const sign = [304, 404, 692, 94]
export const fixedLight = [736, 220, 132, 164]
export const serviceDoor = [882, 220, 124, 164]

let finish
export function paint() {
  if (finish) return finish
  const material = new MeshLambertMaterial({ vertexColors: true, alphaTest: 0.43 })
  if (typeof document === 'undefined') return material
  const sheet = document.createElement('canvas')
  sheet.width = 1024
  sheet.height = 512
  const g = sheet.getContext('2d')
  function fill(color, ...rect) {
    g.fillStyle = color
    g.fillRect(...rect)
  }
  fill('#ffffff', 0, 0, 1024, 512)
  function pane([x, y, w, h], kind) {
    const top = kind === 'door' ? '#203342' : '#395464'
    const glass = g.createLinearGradient(0, y, 0, y + h)
    glass.addColorStop(0, top)
    glass.addColorStop(0.57, kind === 'door' ? '#54707b' : '#9abccd')
    glass.addColorStop(1, '#374845')
    fill('#3a4145', x, y, w, h)
    fill('#c5d1d4', x + 2, y + 3, w - 4, h - 5)
    fill(glass, x + 7, y + 6, w - 14, h - 13)
    if (typeof kind === 'number') {
      const cut = [0.86, 0.12, 0.55, 1][kind]
      for (let a = x + 8; a < x + w - 11; a += 7) {
        const l = Math.min(h - 15, cut * h)
        fill(kind === 3 ? '#e5eef1d9' : '#b9d6e5cc', a, y + 7, 5.9, l)
        fill('#eef4f66e', a, y + 7, 1.4, l)
      }
      fill('#aec8d634', x + 7, y + 9, w - 14, h * 0.44)
      fill('#23323999', x + 7, y + h / 2, w - 14, 6)
      fill('#eef1ef', x + 5, y + h / 2 - 3, w - 10, 5)
      fill('#4b606b', x + w * 0.33, y + 6, 1.6, h - 14)
      fill('#fffdf5', x + 1, y + h - 6, w - 2, 6)
    }
    if (kind === 'lounge') {
      for (const t of [1 / 3, 2 / 3]) {
        fill('#e6ebea', x + w * t - 2, y + 5, 4, h - 11)
        fill('#ecedeb', x + 4, y + h * t - 2, w - 8, 4)
      }
    }
    if (kind === 'door' || kind === 'fixed') {
      fill('#9eacaf', x + 4, y + h * 0.19, w - 8, 6)
      fill('#cbd2d1', x + 3, y + h - 18, w - 6, 14)
      fill('#15273077', x + 7, y + h * 0.65, w - 14, h * 0.24)
    }
    if (kind === 'door') {
      fill('#b6c4c7', x + w / 2 - 6, y + 5, 12, h - 13)
      fill('#535c61', x + w / 2, y + h * 0.22, 2, h * 0.78)
      for (const side of [-1, 1]) {
        const u = x + w / 2 + side * 17
        fill('#15232d', u - 4, y + 92, 6, 43)
        fill('#eee8d8', u - 3, y + 91, 3, 42)
      }
      fill('#cee3eb', x + 147, y + 74, 24, 27)
      fill('#2b5869', x + 150, y + 82, 18, 3)
      fill('#2b5869', x + 150, y + 88, 14, 1)
    }
    fill('#171b233e', x + 4, y + 2, w - 8, 6)
    fill('#161b2733', x + 4, y + 2, 4, h - 4)
  }
  sash.forEach(pane)
  pane(grid, 'lounge')
  pane(door, 'door')
  pane(fixedLight, 'fixed')
  fill('#495558', ...vent)
  for (let i = 224; i < 401; i += 8) fill('#9caaa9', 111, i, 174, 3)
  fill('#7c7771', ...serviceDoor)
  fill('#ded9ce', 888, 226, 112, 156)
  fill('#4e5051', 980, 301, 15, 4)
  fill('#727d80', 892, 365, 104, 14)
  for (let row = 1; row < 11; row++) {
    const y = 220 + row * 25.55
    fill('#9d9287', 4, y, 90, 2.5)
    fill('#e2d8cb', 4, y + 2.5, 90, 1)
  }
  // A fine sand finish with a single recessed control joint.
  for (let i = 0; i < 5800; i++)
    fill('#967c6316', 300 + ((i * 137.82) % 310), 220 + ((i * i * 0.541) % 164), 1, 1)
  fill('#cbc8c2', 300, 221, 310, 1.45)
  fill('#fffcf9', 300, 223, 310, 0.95)
  g.clearRect(298, 398, 702, 106)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = 'bold 80px Arial'
  for (const [dx, dy, tone] of [
    [4, 6, '#594c42'],
    [1, 2, '#37454c'],
    [0, 0, '#c3d6df'],
  ]) {
    g.fillStyle = tone
    g.fillText('Lakeview North', 650 + dx, 452 + dy, 668)
  }
  const map = new CanvasTexture(sheet)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  material.map = map
  finish = material
  return finish
}

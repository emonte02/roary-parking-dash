import { CanvasTexture, MeshLambertMaterial, SRGBColorSpace } from 'three'

// One small sheet for all four courts. The panes slide horizontally.
// The alternating curtains face both parking and the inner garden.
export const panes = [4, 132, 260, 388].map((x) => [x, 4, 120, 120])
export const door = [4, 132, 108, 229]
export const grille = [120, 132, 96, 94]
export const guard = [227, 132, 280, 110]
export const letter = [120, 234, 91, 108]
export const utility = [224, 250, 106, 107]
export const plain = [12, 394, 16, 16]

export function paint() {
  const material = new MeshLambertMaterial({ vertexColors: true, alphaTest: 0.43 })
  if (typeof document === 'undefined') return material
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 512
  const g = sheet.getContext('2d')
  function fill(c, ...rect) {
    g.fillStyle = c
    g.fillRect(...rect)
  }
  fill('#fff', 0, 0, 512, 512)
  panes.forEach(([x, y, w, h], i) => {
    fill('#857f71', x, y, w, h)
    fill('#fffef3', x + 2, y + 2, w - 4, h - 5)
    const glass = g.createLinearGradient(0, y, 0, y + h)
    glass.addColorStop(0, '#253335')
    glass.addColorStop(0.56, '#465753')
    glass.addColorStop(1, '#283737')
    fill(glass, x + 7, y + 7, w - 14, h - 15)
    for (let j = 0; j < [3, 12, 0, 7][i]; j++) {
      fill('#a096847a', x + 8 + j * 8, y + 7, 7, h - 15)
      fill('#d1cdaf66', x + 8 + j * 8, y + 7, 1, h - 15)
    }
    fill('#141c2655', x + 7, y + 7, w - 14, 7)
    fill('#323738', x + 56, y + 6, 8, h - 12)
    fill('#fffef6', x + 57, y + 5, 5, h - 10)
    fill('#e0ded1', x + 4, y + h - 5, w - 8, 3)
  })
  fill('#746451', ...door)
  fill('#ecd6b2', 10, 136, 96, 224)
  fill('#4d473d', 14, 141, 88, 219)
  fill('#78634a', 17, 144, 84, 216)
  fill('#362f27', 82, 245, 13, 28)
  fill('#d8d3be', 72, 260, 20, 4)
  fill('#bab299', 57, 202, 4, 4)
  fill('#a59e8f', ...grille)
  fill('#4d5146', 124, 136, 88, 86)
  for (let j = 0; j < 18; j++) fill('#d8d1ba', 124, 137 + j * 4.75, 88, 1.9)
  fill('#8d806e', ...utility)
  fill('#c7b597', 228, 254, 98, 98)
  for (let j = 0; j < 14; j++) fill('#756652', 237, 262 + j * 4, 80, 2.5)
  g.clearRect(224, 129, 286, 116)
  for (let i = 0; i < 17; i++) fill('#68604c', 227 + i * 17.3, 132, i % 8 === 0 ? 6 : 2.5, 110)
  for (const y of [132, 139, 233]) fill(y === 132 ? '#b4ab94' : '#564e41', 227, y, 280, 5)
  g.clearRect(117, 231, 97, 114)
  g.font = 'bold 111px Arial'
  for (const [dx, dy, color] of [
    [4, 6, '#544838'],
    [0, 0, '#a6a68a'],
  ]) {
    g.fillStyle = color
    g.fillText('K', 121 + dx, 326 + dy)
  }
  const map = new CanvasTexture(sheet)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  material.map = map
  return material
}

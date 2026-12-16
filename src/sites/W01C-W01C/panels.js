import { drawFiu } from '../../fiu.js'
import {
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshLambertMaterial,
  SRGBColorSpace,
} from 'three'
import { at, yaw } from './plan.js'

// The entire exterior uses one small sheet. Draw the diagonal wire and
// punched truss in alpha so the viewer can see through both at street level.
export const wire = [3, 3, 248, 178],
  truss = [260, 4, 248, 52],
  ribs = [3, 195, 502, 54],
  sign = [258, 66, 160, 116],
  grid = [3, 262, 192, 116],
  high = [3, 262, 192, 48],
  door = [211, 263, 90, 144],
  steel = [315, 263, 86, 144],
  hopper = [410, 263, 94, 140],
  light = [4, 424, 228, 72],
  concrete = [246, 422, 256, 80]
const plain = [465, 100, 8, 8]

let finish
function surface() {
  const material = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide, alphaTest: 0.29 })
  if (typeof document === 'undefined') return material
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const g = canvas.getContext('2d')
  const paint = (color, ...rect) => {
    g.fillStyle = color
    g.fillRect(...rect)
  }
  paint('#fff', 432, 70, 80, 106)
  g.save()
  g.beginPath()
  g.rect(0, 0, 254, 185)
  g.clip()
  g.strokeStyle = '#798189'
  g.lineWidth = 1.32
  for (let x = -180; x < 436; x += 9) {
    g.beginPath()
    g.moveTo(x, 0)
    g.lineTo(x - 142, 185)
    g.moveTo(x, 0)
    g.lineTo(x + 142, 185)
    g.stroke()
  }
  g.restore()
  for (const y of [3, 90, 177]) paint('#adb3b3', 0, y, 253, 4)
  for (const x of [3, 247]) paint('#abb1b2', x, 0, 4, 183)
  g.strokeStyle = '#a9b1b3'
  g.lineWidth = 4
  g.beginPath()
  g.moveTo(260, 54)
  for (let j = 1; j <= 10; j++) g.lineTo(260 + 24.8 * j, j % 2 ? 6 : 54)
  g.stroke()
  for (const y of [3, 51]) paint('#ced0ca', 257, y, 254, 6)
  paint('#dde0df', 0, 191, 512, 63)
  for (let x = 2; x < 512; x += 13) {
    paint('#b8c1c4', x, 191, 2, 63)
    paint('#f5f3e9', x + 2, 191, 1, 63)
  }
  paint('#10294b', ...sign)
  paint('#e6bf63', 258, 66, 160, 26)
  g.textAlign = 'center'
  for (const [str, y, size, color] of [
    ['FIU', 87, 23, '#10294b'],
    ['Ceramics', 127, 29, '#fff'],
    ['W01C', 162, 23, '#ebc76f'],
  ]) {
    g.fillStyle = color
    g.font = 'bold ' + size + 'px sans-serif'
    if (str === 'FIU') drawFiu(g, 338, 79, 52, 22)
    else g.fillText(str, 338, y, 150)
  }

  const glass = g.createLinearGradient(0, 262, 0, 405)
  glass.addColorStop(0, '#172533')
  glass.addColorStop(0.55, '#354959')
  glass.addColorStop(1, '#1e2a31')
  paint(glass, ...grid)
  for (let i = 0; i <= 4; i++) paint('#bac1be', 2 + 47.5 * i, 262, 3, 116)
  for (let i = 0; i <= 5; i++) paint('#abb3b0', 3, 262 + 22.7 * i, 192, 3)
  paint('#87949a', ...door)
  paint(glass, 216, 268, 80, 130)
  paint('#9a9fa0', 216, 335, 80, 16)
  paint('#606d73', ...steel)
  paint('#8d9a9c', 320, 268, 76, 131)
  paint('#28363a', 340, 281, 34, 39)
  for (const x of [221, 325]) paint('#edece3', x, 328, 4, 22)
  paint('#1b232a', ...hopper)
  paint('#19222b', 415, 268, 84, 128)
  paint('#2d353b', 455, 267, 3, 130)
  paint('#f8f9f4', ...light)
  for (let x = 4; x < 236; x += 45) paint('#7f898e', x, 424, 3, 72)
  paint('#fff', ...concrete)
  for (let y = 422; y < 502; y += 8) {
    paint('#f7f8f8', 246, y, 256, 1)
    for (let x = 246 + (y % 16); x < 502; x += 16) paint('#fafafa', x, y, 1, 8)
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  material.map = map
  return material
}

export function panels() {
  const positions = [],
    colors = [],
    uv = [],
    indices = [],
    barriers = []
  const tint = new Color()
  function face(color, a, b, c, d, [u, v, w, h] = plain) {
    const i = positions.length / 3
    tint.set(color)
    for (const [j, point] of [a, b, c, d].entries()) {
      if (!point) break
      positions.push(...point)
      colors.push(tint.r, tint.g, tint.b)
      uv.push((u + (j === 1 || j === 2 ? w : 0)) / 512, 1 - (v + (j < 2 ? h : 0)) / 512)
    }
    indices.push(i, i + 1, i + 2)
    if (d) indices.push(i, i + 2, i + 3)
  }
  function flat(color, x, z, u, v, y, pattern) {
    face(color, [x, y, v], [u, y, v], [u, y, z], [x, y, z], pattern)
  }
  function barrier(x, z, u, v, height, low = 0) {
    const [a, b] = at((x + u) / 2, (z + v) / 2)
    barriers.push([a, b, Math.hypot(u - x, v - z), yaw + Math.atan2(z - v, u - x), low, height])
  }
  function install(root) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const skin = new Mesh(geo, (finish ??= surface()))
    skin.userData.staticPanels = true
    skin.userData.barriers = barriers
    skin.receiveShadow = skin.castShadow = true
    root.add(skin)
  }
  return { face, flat, barrier, install }
}

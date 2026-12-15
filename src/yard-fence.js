import {
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  MeshLambertMaterial,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'
import { mesh } from './art.js'

let links
function material() {
  if (links) return links
  const sheet = document.createElement('canvas')
  sheet.width = 256
  sheet.height = 128
  const ctx = sheet.getContext('2d')
  ctx.strokeStyle = '#415253'
  ctx.lineWidth = 1.25
  ctx.beginPath()
  for (let x = -128; x < 384; x += 8) {
    ctx.moveTo(x, 0)
    ctx.lineTo(x + 128, 128)
    ctx.moveTo(x, 0)
    ctx.lineTo(x - 128, 128)
  }
  ctx.stroke()
  ctx.fillStyle = '#36494a'
  ctx.fillRect(0, 0, 256, 5)
  ctx.fillRect(0, 125, 256, 3)
  ctx.fillRect(0, 0, 6, 128)
  const map = new CanvasTexture(sheet)
  map.wrapS = RepeatWrapping
  map.colorSpace = SRGBColorSpace
  links = new MeshLambertMaterial({ map, side: DoubleSide, alphaTest: 0.42 })
  return links
}

// Render each enclosure in its own bounds, using the same texture and
// the same segments for the on-foot collision index.
export function yardFence(root, sections) {
  const xyz = [],
    uv = [],
    indices = [],
    barriers = []
  function run(x, z, u, v) {
    const w = Math.hypot(u - x, v - z),
      i = xyz.length / 3,
      count = Math.max(1, Math.round(w / 3.1))
    xyz.push(x, 0, z, u, 0, v, u, 1.6, v, x, 1.6, z)
    uv.push(0, 0, count, 0, count, 1, 0, 1)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
    barriers.push([(x + u) / 2, (z + v) / 2, w, Math.atan2(z - v, u - x), 0, 1.6])
  }
  for (const section of sections) run(...section)
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const fence = mesh(root, geo, material(), 0, 0, 0)
  fence.userData.staticPanels = true
  fence.userData.barriers = barriers
}

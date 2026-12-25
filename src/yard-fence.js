import {
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  MeshLambertMaterial,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'
import { box, mesh } from './art.js'

const materials = new Map()
function material(style) {
  if (materials.has(style)) return materials.get(style)
  const sheet = document.createElement('canvas')
  sheet.width = 256
  // Chain link and the screened athletic panels share one draw. The
  // upper half of the atlas is clear mesh, the lower half has a windscreen.
  sheet.height = style === 'chain' ? 256 : 128
  const ctx = sheet.getContext('2d')
  if (style === 'picket') {
    // One panel between posts. The pickets project above both top rails.
    ctx.fillStyle = '#20272c'
    for (let x = 7; x < 256; x += 16) ctx.fillRect(x, 3, 3, 121)
  } else {
    ctx.strokeStyle = '#415253'
    ctx.lineWidth = style === 'yard' ? 1.25 : 0.85
    ctx.beginPath()
    for (let x = -sheet.height; x < 256 + sheet.height; x += 8) {
      ctx.moveTo(x, 0)
      ctx.lineTo(x + sheet.height, sheet.height)
      ctx.moveTo(x, 0)
      ctx.lineTo(x - sheet.height, sheet.height)
    }
    ctx.stroke()
    if (style === 'chain') {
      ctx.fillStyle = 'rgba(18, 40, 70, 0.86)'
      ctx.fillRect(0, 167, 256, 86)
    }
    ctx.fillStyle = '#36494a'
    if (style === 'yard') {
      ctx.fillRect(0, 0, 256, 5)
      ctx.fillRect(0, 125, 256, 3)
      ctx.fillRect(0, 0, 6, 128)
    }
  }
  const map = new CanvasTexture(sheet)
  map.wrapS = RepeatWrapping
  map.colorSpace = SRGBColorSpace
  // Blend the thin wire as it shrinks below a pixel. A fixed alpha cutoff
  // makes the entire sheet turn opaque or vanish from a moving camera.
  const panel = new MeshLambertMaterial({
    map,
    side: DoubleSide,
    ...(style === 'yard'
      ? { alphaTest: 0.42 }
      : { transparent: true, depthWrite: false, forceSinglePass: true }),
  })
  materials.set(style, panel)
  return panel
}

// Render each enclosure in its own bounds, using the same texture and
// the same segments for the on-foot collision index.
export function yardFence(root, sections, style = 'yard', screens = []) {
  const pickets = style === 'picket'
  const steel = pickets ? 0x20272c : 0x818b8c
  const posts = new Set()
  const xyz = [],
    uv = [],
    indices = [],
    barriers = []
  function run(x, z, u, v, screenHeight) {
    const height = screenHeight ?? (pickets ? 1.85 : 1.6)
    const w = Math.hypot(u - x, v - z),
      i = xyz.length / 3,
      count = Math.max(1, Math.round(w / (pickets ? 2.44 : 3.1))),
      angle = Math.atan2(z - v, u - x)
    if (!screenHeight && (style === 'chain' || pickets)) {
      // Solid frames keep their silhouette when the mesh recedes into the distance.
      const size = pickets ? 0.09 : 0.065
      for (let j = 0; j <= count; j++) {
        const a = x + (u - x) * (j / count),
          b = z + (v - z) * (j / count)
        const key = a.toFixed(2) + ',' + b.toFixed(2)
        if (posts.has(key)) continue
        posts.add(key)
        const post = box(root, steel, a, height / 2, b, size, height, size)
        post.rotation.y = angle
        post.userData.detailDistance = 85
      }
      for (const y of pickets ? [0.14, 1.52, 1.67] : [1.58]) {
        const rail = box(root, steel, (x + u) / 2, y, (z + v) / 2, w, 0.04, 0.04)
        rail.rotation.y = angle
        rail.userData.detailDistance = 85
      }
    }
    xyz.push(x, 0, z, u, 0, v, u, height, v, x, height, z)
    const bottom = style === 'chain' && !screenHeight ? 0.5 : 0
    const top = screenHeight ? 0.5 : 1
    uv.push(0, bottom, count, bottom, count, top, 0, top)
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
    barriers.push([(x + u) / 2, (z + v) / 2, w, angle, 0, height])
  }
  for (const section of sections) run(...section)
  for (const screen of screens) run(...screen)
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const fence = mesh(root, geo, material(style), 0, 0, 0)
  fence.userData.staticPanels = true
  if (style !== 'yard') {
    // Cull by run, even when a single draw spans distant parts of campus.
    fence.userData.panelLimits = new Array(indices.length / 3).fill(150).fill(190, sections.length * 2)
  }
  fence.userData.barriers = barriers
}

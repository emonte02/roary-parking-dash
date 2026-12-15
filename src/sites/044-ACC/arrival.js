import * as T from 'three'
import { box, cyl, mesh, label } from '../../art.js'
import { face } from '../../core-art.js'
import { island } from './plan.js'

const curb = 0xeeeae1,
  paving = 0xd4cdbf
// Warm block pavers with staggered joints. One annular plane leaves the
// traffic island, its trunk and the painted edge of the street visible.
function court(root) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#b3aea7'
  ctx.fillRect(0, 0, 256, 256)
  const stone = ['#d5cdc1', '#cfcac2', '#cec4b8', '#dcd6ca', '#d4cec5']
  for (let row = 0; row < 16; row++)
    for (let i = -1; i < 8; i++) {
      ctx.fillStyle = stone[(i * i + 17 * row + 3 * i * row + 10) % stone.length]
      ctx.fillRect(32 * i + 16 * (row % 2), 16 * row, 31, 15)
    }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.repeat.set(0.29, 0.29)
  tex.anisotropy = 4
  const path = new T.Shape()
  path.moveTo(-18.9, -16.2)
  path.lineTo(10.8, -16.2)
  path.lineTo(10.8, 10.42)
  path.lineTo(-18.9, 10.42)
  path.closePath()
  const hole = new T.Path()
  hole.absarc(0, 0, island.radius, 0, 2 * Math.PI, true)
  path.holes.push(hole)
  const geo = new T.ShapeGeometry(path, 24).rotateX(-Math.PI / 2)
  mesh(root, geo, new T.MeshLambertMaterial({ map: tex }), island.x, 0.079, island.z)
}

function monument(root, plant) {
  const p = face(root, 1445.5, 69.1, Math.PI)
  box(p, curb, 0, 0.87, 0, 6.2, 1.74, 0.42)
  box(p, 0xe4e5e4, 0, 0.95, 0.24, 5.68, 1.22, 0.12)
  label(p, 'FIU Health', 1.19, 1.11, 0.316, 2.86, 0.55, 0, null, '#122e67')
  label(p, 'MIAMI CHILDREN’S', -1.42, 1.15, 0.316, 2.29, 0.33, 0, null, '#0a6289')
  label(p, 'Ambulatory Care & Surgery Center', 0, 0.61, 0.32, 5.4, 0.41, 0, null, '#27343b')
  box(p, curb, -8, 0.26, 0, 9.96, 0.52, 0.32)
  for (let j = 0; j < 8; j++) plant(2, 1444.9 + j * 1.7, 71.55, 1.04)
  for (const x of [1446.5, 1452.4, 1457.6]) plant(1, x, 74.35, 3.4)
}

export function arrival(root, plant) {
  court(root)
  const { x, z, radius } = island
  cyl(root, curb, x, 0.08, z, radius, 0.18)
  cyl(root, 0x7b8d40, x, 0.18, z, radius - 0.23, 0.08)
  plant(1, x, z, 4.65)
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI * i) / 7
    plant(2, x + 2.24 * Math.cos(a), z + 2.24 * Math.sin(a), 0.61, 0.16)
  }
  monument(root, plant)
  const slab = (l, t, r, b, h = 0.066) =>
    box(root, paving, (l + r) / 2, h - 0.05, (t + b) / 2, r - l, 0.1, b - t)
  slab(1372.1, 96.38, 1430.55, 98.8)
  slab(1372.1, 98.8, 1430.55, 105, 0.069)
  slab(1430.5, 67.14, 1435.86, 77.3)
  slab(1369.9, 81.45, 1374.53, 96.38)
  slab(1371.2, 63.85, 1374.51, 81.45)
  slab(1371.2, 57.5, 1374.51, 63.85)
  slab(1430.5, 58.62, 1434.2, 67.18)
  slab(1430.51, 103.79, 1459.38, 105)
  for (let j = 0; j < 11; j++) box(root, 0xb1a99e, 1377.4 + j * 5.28, 0.077, 100.8, 0.038, 0.008, 7.55)
  for (const x of [1378, 1385.9, 1393.7, 1401.5, 1409.3, 1417.1, 1424.9, 1437.2, 1445.2, 1452.3]) {
    plant(0, x, 63.1, 7.15 + 0.67 * Math.sin(x))
    for (const dx of [-1.1, 0, 1.1]) plant(2, x + dx, 64.55, 0.9)
  }
  for (const x of [1346, 1354, 1364]) {
    plant(1, x, 72, 7.33)
    plant(0, x + 3, 78, 6.52)
  }
}

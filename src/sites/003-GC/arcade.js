import * as T from 'three'
import { box, cyl, label, mesh, group, navy } from '../../art.js'
import { face, mass, windowGrid } from '../../core-art.js'
import { glazing } from '../../materials.js'
import { paving } from '../../plazas.js'
import { bronze, entry, pi } from './detail.js'
import { cafeWing } from './plan.js'

const beam = 0xe6c47e,
  fascia = 0xf7f6f0,
  trim = 0x888985,
  shade = 0xc1bcaf

function canopy(root) {
  // Local +Z faces the lawn. The short leg turns south at the food court.
  for (const [x, z, angle, w, posts] of [
    [1297.65, 515.6, pi, 50.1, [-24.7, -18.5, -12.1, -5.7, 0.7, 7.1, 13.5, 19.9, 24.7]],
    [1272.95, 525.27, -pi / 2, 18.96, [-4.3, 1.95, 8.47]],
  ]) {
    const g = face(root, x, z, angle)
    box(g, shade, 0, 3.49, -1.52, w, 0.19, 3.86)
    box(g, beam, 0, 3.23, 0, w, 0.4, 0.38)
    box(g, trim, 0, 3.6, -1.52, w + 0.06, 0.12, 3.98)
    box(g, fascia, 0, 3.99, -0.28, w - 0.09, 0.7, 0.32)
    for (const [i, u] of posts.entries()) {
      box(g, beam, u, 1.54, 0, 0.41, 3.08, 0.43)
      if (i % 2 === 1) {
        box(g, trim, u + 0.11, 1.8, 0.26, 0.13, 3.58, 0.12)
        for (const y of [0.38, 2.32]) box(g, 0x60605c, u + 0.11, y, 0.27, 0.17, 0.05, 0.15)
      }
    }
    for (let i = 1; i < posts.length; i++) {
      const u = (posts[i] + posts[i - 1]) / 2
      box(g, 0x655f51, u, 3.36, -1.59, 0.39, 0.08, 0.39)
      box(g, 0xfff4d0, u, 3.3, -1.59, 0.31, 0.05, 0.31)
    }
  }
}

function hall(root) {
  const g = face(root, 1309.5, 518.85, pi)
  box(g, 0xdebfba, 0, 5.19, 0.025, 26.26, 2.21, 0.12)
  box(g, fascia, 0, 6.32, 0, 26.32, 0.13, 0.32)
  for (let i = -10; i <= 10; i++) box(g, 0xb59892, i * 1.23, 5.2, 0.087, 0.023, 2.15, 0.017)
  box(g, shade, 0, 1.82, 0.03, 26.3, 3.64, 0.15)
  for (const u of [-8.9, 5.2]) entry(g, u, 0.22, 0, 1, 0.89)
  for (const u of [-11.46, -6.21, -3.32, -0.43, 2.46, 7.95]) {
    box(g, bronze, u, 1.87, 0.14, 2.24, 2.08, 0.1)
    box(g, glazing, u, 1.87, 0.2, 2.12, 1.96, 0.04)
    for (const dx of [-0.36, 0.36]) box(g, bronze, u + dx, 1.87, 0.24, 0.058, 2, 0.07)
    box(g, bronze, u, 2.32, 0.27, 2.19, 0.064, 0.085)
    box(g, 0x8d8078, u, 0.39, 0.13, 2.28, 0.78, 0.15)
    box(g, fascia, u, 0.81, 0.21, 2.33, 0.07, 0.29)
    for (let i = -7; i <= 7; i++) box(g, 0x6e625b, u + i * 0.145, 0.4, 0.22, 0.022, 0.76, 0.03)
  }
  for (const u of [10.06, 12.41, 15.18]) {
    box(g, 0x898678, u, 1.19, 0.14, 1.14, 2.38, 0.1)
    box(g, shade, u, 1.16, 0.196, 1.05, 2.31, 0.04)
    box(g, bronze, u + 0.38, 1.03, 0.24, 0.15, 0.048, 0.1)
  }
}

function cafeCorner(root) {
  mass(root, cafeWing, 0, 4.57, 0xe4dfd3)
  box(root, fascia, 1285.9, 4.59, 526.825, 21.1, 0.16, 16.05)
  const g = face(root, 1275.4, 518.85, pi)
  windowGrid(g, -1.4, 1.77, 0.05, 2.76, 2.67, 3, 1, bronze, 0.07)
  entry(g, -3.95, 0.17, 0, 1, 0.88)
  const side = face(root, 1275.4, 526.6, -pi / 2)
  windowGrid(side, 0, 1.77, 0.06, 15.39, 2.67, 13, 1, bronze, 0.07)
  box(side, bronze, 0, 2.43, 0.18, 15.41, 0.066, 0.1)
  const lobby = face(root, 1280.24, 534.8, pi)
  box(lobby, shade, 0, 6.84, -1.02, 9.7, 1.23, 2.04)
  windowGrid(lobby, 0, 6, 0.08, 9.7, 2.81, 6, 2, fascia, 0.1)
  box(lobby, fascia, 0, 7.47, 0.14, 9.9, 0.19, 0.48)
  // Framed athletics display along the covered wall.
  box(g, bronze, -11.06, 1.69, 0.05, 10.14, 2.47, 0.16)
  box(g, navy, -11.06, 1.69, 0.14, 10, 2.34, 0.04)
  for (let i = 0; i < 8; i++) {
    box(g, i % 2 ? 0x293958 : 0x384b6b, -14.39 + i * 1.07, 1.69, 0.17, 0.99, 2.12, 0.03).rotation.z = -0.23
  }
  box(g, 0xb46e38, -15.13, 1.69, 0.2, 1.65, 2.32, 0.05)
  label(g, 'FIU', -15.13, 1.69, 0.24, 2.05, 1.14, 0, null, '#fff1cd').rotation.z = pi / 2
  label(g, 'PANTHERS', -10.23, 1.76, 0.23, 6.55, 1.29, 0, null, '#e4b459')
  label(g, 'FLORIDA INTERNATIONAL UNIVERSITY', -10.23, 1.04, 0.23, 6.54, 0.3, 0, null)
  for (let i = 1; i < 6; i++) box(g, bronze, -16.09 + 1.68 * i, 1.69, 0.26, 0.032, 2.38, 0.05)
}

// A clipped hedge with a mottled leaf surface, leaving both walks open.
let foliage
function hedgeMaterial() {
  if (foliage) return foliage
  const size = 256
  const bytes = new Uint8Array(size * size * 4)
  let seed = 37
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let j = 0; j < 38000; j++) {
    const x = Math.floor(random() * size),
      y = Math.floor(random() * size)
    const value = 0.46 + 0.86 * random(),
      bloom = random() < 0.009
    const color = bloom ? [205, 84, 82] : [109 * value, 134 * value, 40 * value]
    for (let u = -2; u <= 2; u++)
      for (let v = -1; v <= 1; v++) {
        if (u * u + v * v > 4) continue
        const k = 4 * (((x + u) & 255) + size * ((y + v + (u >> 1)) & 255))
        for (let c = 0; c < 3; c++) bytes[k + c] = color[c] * (1 - v * 0.2)
        bytes[k + 3] = 255
      }
  }
  const tex = new T.DataTexture(bytes, size, size)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.colorSpace = T.SRGBColorSpace
  tex.generateMipmaps = true
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.needsUpdate = true
  foliage = new T.MeshLambertMaterial({ map: tex })
  return foliage
}

export function hedge(root, x = 1309, z = 513.66, w = 27.3, d = 1.92, h = 1.1, base = 0) {
  const length = Math.max(w, d),
    width = Math.min(w, d)
  const geo = new T.BoxGeometry(
    1,
    1,
    1,
    length > 25 ? 64 : Math.ceil(length * 1.25),
    length > 25 ? 2 : 1,
    length > 25 ? 3 : 2,
  )
  const { position: p, uv, normal } = geo.attributes
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const crown = 0.04 * Math.sin(127 * x) + 0.035 * Math.cos(265 * x + 3 * z)
    p.setY(i, y + (y > 0 ? crown - 0.22 * z * z : 0))
    uv.setXY(
      i,
      Math.abs(normal.getX(i)) > 0.5 ? z : (x * length) / 2.73,
      Math.abs(normal.getY(i)) > 0.5 ? z : y * 0.5,
    )
  }
  const leaves = mesh(root, geo, hedgeMaterial(), x, base + 0.12 + h / 2, z, length, h, width)
  leaves.rotation.y = w < d ? Math.PI / 2 : 0
  box(root, 0x59482d, x, base + 0.095, z, w + 0.22, 0.16, d + 0.24)
  return leaves
}

function terrace(root) {
  // Fabric climbs at the four rib ends and sags between them.
  const cloth = new T.PlaneGeometry(2.57, 2.57, 8, 8).rotateX(-pi / 2)
  const p = cloth.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / 1.285,
      z = p.getZ(i) / 1.285
    p.setY(i, 0.19 * x * x * z * z + 0.18 * (1 - x * x) * (1 - z * z))
  }
  cloth.computeVertexNormals()
  const underside = cloth.clone()
  underside.setIndex(Array.from(cloth.index.array).reverse())
  underside.computeVertexNormals()
  const disk = new T.CylinderGeometry(0.61, 0.61, 0.065, 16)
  for (const x of [1267.35, 1276.8, 1283.2])
    for (const z of [511.75, 514.79]) {
      if (x === 1283.2 && z > 513) continue
      const g = group(root, x, 0, z)
      mesh(g, cloth, 0xffbd30, 0, 2.42, 0)
      mesh(g, underside, 0xe6a631, 0, 2.41, 0)
      cyl(g, 0x53473c, 0, 1.32, 0, 0.035, 2.63)
      mesh(g, disk, 0x385888, 0, 0.78, 0)
      for (let j = 0; j < 4; j++) {
        const chair = face(g, 0, 0, (j * pi) / 2)
        box(chair, 0x335785, 0, 0.46, 0.89, 0.49, 0.065, 0.44)
        box(chair, 0x335785, 0, 0.73, 1.1, 0.5, 0.45, 0.06).rotation.x = 0.17
        box(chair, 0x2f4770, 0, 0.26, 0.89, 0.065, 0.49, 0.07)
        box(chair, 0x2f4770, 0, 0.23, 0.54, 0.066, 0.077, 0.74)
      }
    }
}

export function northArcade(root) {
  canopy(root)
  hall(root)
  cafeCorner(root)
  paving(root, 1297.8, 517.03, 50.06, 3.84)
  paving(root, 1271.05, 525.52, 8.63, 18.57)
  paving(root, 1275.7, 513.66, 19.8, 5.04)
  // Steel rack between the hedge and the grass strip beside the display.
  const rack = group(root, 1294.1, 0, 513.66)
  for (const y of [0.17, 0.91]) box(rack, trim, 0, y, 0, 2.23, 0.05, 0.05)
  for (let i = -4; i <= 4; i++) box(rack, trim, i * 0.26, 0.54, 0, 0.026, 0.75, 0.028)
  for (const x of [-1.09, 1.09]) {
    box(rack, trim, x, 0.47, 0, 0.05, 0.94, 0.05)
    box(rack, trim, x, 0.06, 0, 0.06, 0.064, 0.72)
  }
  hedge(root)
  terrace(root)
}

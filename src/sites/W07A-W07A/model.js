import {
  BufferGeometry,
  DataTexture,
  DoubleSide,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshLambertMaterial,
  RepeatWrapping,
  Vector3,
} from 'three'
import { box, group, mesh } from '../../art.js'

// Keep the sheet, posts and outer profile at distance. Close bracing,
// caps and slab joints share the same batch as the structural boxes.
function trimBox(p, ...args) {
  const part = box(p, ...args)
  part.userData.detailDistance = 21
  return part
}

const steel = 0x869499
const shadow = 0x536369
const trim = 0xdce4e3
const halfWidth = 6.95
const halfDepth = 6.83
const yaw = 0.032

function canopy(p) {
  // The 2021 roof survey resolves a 13.4% slope on either side of the ridge.
  const rise = 0.93
  const run = Math.hypot(halfWidth, rise)
  const pitch = Math.atan(rise / halfWidth)
  const depth = 2 * halfDepth
  box(p, trim, 0, 3.68, 0, 0.22, 0.06, depth)
  for (const side of [-1, 1]) {
    const x = side * halfWidth * 0.5
    const slope = -side * pitch
    box(p, 0xcddae0, x, 3.18, 0, run, 0.07, depth).rotation.z = slope
    // Folded sheet laps run down both slopes, clear of the ridge cap.
    for (const seam of [-2, -1, 1, 2]) {
      trimBox(p, 0xbdced1, x, 3.221, seam * 2.17, run, 0.024, 0.038).rotation.z = slope
    }
    box(p, trim, side * 6.92, 2.68, 0, 0.085, 0.16, depth)
    box(p, shadow, side * 6.61, 2.585, 0, 0.15, 0.19, 13.2)
    trimBox(p, steel, x, 3.09, 0, 0.09, 0.115, depth)
    for (const z of [-6.5, 0, 6.5]) {
      trimBox(p, steel, x, 3.055, z, run - 0.16, 0.18, 0.125).rotation.z = slope
      if (z) trimBox(p, trim, x, 3.14, Math.sign(z) * 6.81, run, 0.14, 0.07).rotation.z = slope
    }
  }
}

// A single repeating diamond for both open-weave sides. Minify the wire
// away on distant views, leaving the rails and upright rhythm in silhouette.
function sideScreens(p) {
  const pixels = new Uint8Array(16 * 16 * 4)
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const i = (y * 16 + x) * 4
      const wire = (x + y) % 16 < 2 || (x - y + 16) % 16 < 2
      pixels.set([255, 255, 255, wire ? 255 : 0], i)
    }
  const map = new DataTexture(pixels, 16, 16)
  map.wrapS = map.wrapT = RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = LinearMipmapLinearFilter
  map.magFilter = LinearFilter
  map.needsUpdate = true
  const material = new MeshLambertMaterial({ color: 0x687576, map, side: DoubleSide, alphaTest: 0.36 })
  const xyz = [],
    uv = []
  for (const x of [-6.61, 6.61]) {
    xyz.push(x, 0.16, -6.5, x, 0.16, 6.5, x, 2.4, 6.5, x, 2.4, -6.5)
    uv.push(0, 0, 108, 0, 108, 19, 0, 19)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7])
  geometry.computeVertexNormals()
  const screens = mesh(p, geometry, material, 0, 0, 0)
  screens.receiveShadow = true
  screens.userData.detailDistance = 80
  // The walking camera also needs the mesh at eye level between the rails.
  screens.userData.barriers = [-6.61, 6.61].map((offset) => {
    const { x, z } = p.localToWorld(new Vector3(offset, 0, 0))
    return [x, z, 13, yaw + Math.PI / 2, 0.16, 2.4]
  })
}

function frame(p) {
  for (const side of [-1, 1]) {
    const x = side * 6.61
    const z = side * 6.5
    for (const u of [-6.61, 0, 6.61]) {
      const h = u ? 2.67 : 3.55
      box(p, steel, u, h / 2, z, 0.15, h, 0.15)
      trimBox(p, 0xa09889, u, 0.17, z, 0.27, 0.34, 0.27)
    }
    box(p, steel, x, 1.34, 0, 0.15, 2.68, 0.15)
    trimBox(p, 0xa09889, x, 0.17, 0, 0.27, 0.34, 0.27)
    box(p, shadow, 0, 2.55, z, 13.35, 0.19, 0.16)
    // A short knee at each shoulder of the two southern openings.
    trimBox(p, steel, x - side * 0.36, 2.34, 6.5, 0.9, 0.085, 0.095).rotation.z = -side * 0.55
    trimBox(p, steel, side * 0.52, 2.79, 6.5, 1.18, 0.09, 0.1).rotation.z = -side * 0.52
  }
  // The back faces the detached shed. Keep the apron side open at grade.
  box(p, 0x9ba7a6, 0, 1.26, -6.5, 13.22, 2.44, 0.065)
  // The two returns and the back each span six narrow panels.
  for (const side of [-1, 1]) {
    for (const i of [1, 2]) {
      const t = (side * i) / 3
      trimBox(p, steel, 6.61 * t, 1.28, -6.5, 0.075, 2.48, 0.105)
      for (const edge of [-6.61, 6.61]) trimBox(p, steel, edge, 1.28, 6.5 * t, 0.075, 2.48, 0.075)
    }
    box(p, steel, side * 6.61, 0.16, 0, 0.075, 0.095, 13)
    box(p, steel, side * 6.61, 2.4, 0, 0.075, 0.095, 13)
  }
}

export function westCanopy(root, plant, rings, mainFaces) {
  const p = group(root, 271.08, 0, 624.02)
  p.rotation.y = yaw
  box(p, 0xbdbbb0, 0, 0, 0, 13.32, 0.15, 13.1)
  trimBox(p, 0x99978c, 0, 0.076, 0, 0.025, 0.004, 13.1)
  trimBox(p, 0x99978c, 0, 0.077, 0, 13.32, 0.004, 0.025)
  canopy(p)
  frame(p)
  sideScreens(p)
}

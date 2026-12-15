import {
  BufferGeometry,
  DataTexture,
  DoubleSide,
  Float32BufferAttribute,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshLambertMaterial,
  RepeatWrapping,
} from 'three'
import { box, group, labelPanel, mesh } from '../../art.js'
import { center, end, side, yaw } from './plan.js'

const steel = 0x39434e
const trim = 0xeee1d6
const eave = 4.3
const ridge = 6.84
const run = 7.95
const half = 10.76
const post = end - 0.11
const pitch = Math.atan2(ridge - eave, run)
const slope = Math.hypot(ridge - eave, run)

// A small repeating texel pattern keeps the steel flutes and the holes
// between cords visible at close range, filtered down to tone at distance.
function repeat(width, height, sample) {
  const pixels = new Uint8Array(width * height * 4)
  for (let v = 0; v < height; v++)
    for (let u = 0; u < width; u++) pixels.set(sample(u, v), (v * width + u) * 4)
  const map = new DataTexture(pixels, width, height)
  map.wrapS = map.wrapT = RepeatWrapping
  map.generateMipmaps = true
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.needsUpdate = true
  return map
}

const metal = new MeshLambertMaterial({
  color: 0xfff8f3,
  map: repeat(16, 1, (u) => {
    const v = [245, 255, 255, 206, 162, 211][u] ?? 248
    return [v, v, v, 255]
  }),
})

const cord = new MeshLambertMaterial({
  color: 0x17212a,
  map: repeat(16, 16, (u, v) => [255, 255, 255, u < 2 || v < 2 ? 249 : 22]),
  side: DoubleSide,
  transparent: true,
  depthWrite: false,
  forceSinglePass: true,
})

// Each fabric or roof surface is one draw across the entire structure.
function sheets(parent, material) {
  const positions = [],
    uv = [],
    faces = []
  function quad(a, b, c, d, w, h) {
    const n = positions.length / 3
    positions.push(...a, ...b, ...c, ...d)
    uv.push(0, 0, w, 0, w, h, 0, h)
    faces.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  function finish() {
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geometry.setIndex(faces)
    geometry.computeVertexNormals()
    return mesh(parent, geometry, material, 0, 0, 0)
  }
  return { quad, finish }
}

function shelter(p) {
  const roof = sheets(p, metal)
  for (const s of [-1, 1]) {
    const z = s * run
    const x = s * half
    roof.quad([-x, eave, z], [x, eave, z], [x, ridge, 0], [-x, ridge, 0], 70, 1)
    box(p, trim, 0, eave - 0.074, z, half * 2, 0.17, 0.098)
    const rake = group(p, 0, (ridge + eave) / 2, z / 2)
    rake.rotation.x = s * pitch
    // The open gables expose the dark underside, purlins and the diagonal
    // hangers at the end frames against the pale folded edge.
    mesh(rake, labelPanel, 0x414954, 0, -0.055, 0, 2 * half, slope).rotation.x = Math.PI / 2
    for (const v of [-3.2, -1.1, 1.1, 3.2]) box(rake, 0x222a32, 0, -0.11, v, 21.3, 0.12, 0.08)
    for (const u of [-half, half]) {
      box(rake, trim, u, -0.056, 0, 0.098, 0.146, slope)
      box(rake, 0x978b81, u * 0.991, -0.134, 0, 0.09, 0.058, slope)
    }
    for (const x of [-post, -3.28, 3.28, post]) {
      box(p, steel, x, 2.16, s * (side - 0.11), 0.22, 4.32, 0.22)
      box(rake, steel, x, -0.208, 0, 0.16, 0.3, slope + 0.045)
    }
    box(p, steel, 0, 4.1, s * (side - 0.11), 2 * end, 0.19, 0.12)
    box(p, steel, post * s, 4.06, 0, 0.11, 0.135, 2 * side)
    for (const direction of [-1, 1])
      box(p, steel, post * s, 5.23, direction * 1.19, 0.075, 2.71, 0.075).rotation.x = -direction * 0.48
  }
  box(p, trim, 0, ridge - 0.025, 0, 2 * half + 0.08, 0.09, 0.24)
  box(p, steel, 0, ridge - 0.14, 0, 2 * half, 0.1, 0.27)
  roof.finish().castShadow = true
}

function screens(p) {
  const net = sheets(p, cord)
  function curtain(x, z, angle, span) {
    const a = group(p, x, 0, z)
    a.rotation.y = angle
    const at = (u, y) => [x + u * Math.cos(angle), y, z - u * Math.sin(angle)]
    // Overlap the fabric beneath the cord, recess the hem behind the posts.
    net.quad(at(-span, 1.52), at(span, 1.52), at(span, 4.08), at(-span, 4.08), 20 * span, 26)
    box(a, 0x536487, 0, 0.81, 0, 2 * span, 1.52, 0.046)
    box(a, steel, 0, 1.58, 0, 2 * span, 0.06, 0.067)
    mesh(a, labelPanel, 0x253149, 0, 0.115, 0.025, 2 * span, 0.13)
    return a
  }
  for (const s of [-1, 1]) {
    curtain(0, s * (side - 0.08), s > 0 ? 0 : Math.PI, end)
    const face = curtain(s * (end - 0.08), 0, (s * Math.PI) / 2, side)
    // Indicate closed net returns facing the two aprons. There is no
    // verified public passage through the training area.
    const seam = s > 0 ? 3.24 : -0.85
    for (const u of [seam - 0.64, seam + 0.64]) {
      box(face, steel, u, 1.26, 0.045, 0.058, 2.46, 0.061)
      for (const h of [0.31, 2.21]) mesh(face, labelPanel, 0xb3b6ac, u, h, 0.08, 0.094, 0.115)
    }
    box(face, steel, seam, 2.49, 0.045, 1.34, 0.065, 0.061)
    mesh(face, labelPanel, 0x364965, seam, 0.82, 0.029, 1.22, 1.45)
  }
  net.quad([-post, 3.94, -side], [post, 3.94, -side], [post, 3.94, side], [-post, 3.94, side], 200, 138)
  net.finish().receiveShadow = true
}

function surface(root, tint, x, z, w, d, y) {
  return mesh(root, labelPanel, tint, x, y, z, w, d).rotateX(-Math.PI / 2)
}

function apron(root, p) {
  surface(p, 0xb7afa0, 0, 0, 21.34, 15.24, 0.03)
  surface(p, 0x355d48, 0, 0, 20, 13.66, 0.05)
  // The east walk is a separate campus surface. Meet the inside of the
  // bend with worn earth below the path so its curved lip stays visible.
  surface(root, 0xb18462, 353.55, 419.85, 2.79, 14.4, -0.026).rotateZ(0.024)
  surface(root, 0xd7cfc1, 330.61, 418.06, 1.22, 4.46, 0.02)
  for (const s of [-1, 1]) {
    surface(p, 0x8c8270, s * 10.2, 0, 0.19, 13.95, 0.043)
    surface(p, 0x8c8270, 0, s * 7, 20.62, 0.19, 0.043)
    for (let i = -2; i <= 2; i++) surface(p, 0x91877b, s * 10.45, i * 2.54, 0.44, 0.036, 0.044)
  }
  // Mown strip and flush utility cover between the pad and the tennis path.
  surface(root, 0x86ae55, 342.56, 430.92, 25, 8.84, -0.037)
  surface(root, 0x9a947a, 337.15, 433.34, 1.66, 1.67, 0)
  surface(root, 0x635e4b, 337.15, 433.34, 1.28, 1.28, 0.012)
}

export function softballCage(root, plant, rings, mainFaces) {
  const p = group(root, center[0], 0, center[1])
  p.rotation.y = yaw
  apron(root, p)
  shelter(p)
  screens(p)
}

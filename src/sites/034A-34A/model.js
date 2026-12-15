import {
  PlaneGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  MeshLambertMaterial,
  DoubleSide,
} from 'three'
import { box, group, labelPanel, mesh } from '../../art.js'
import {
  back,
  counter,
  east,
  elbow,
  front,
  northField,
  northPaths,
  passage,
  ramp,
  shades,
  stair,
  toe,
  west,
} from './plan.js'

const stucco = 0xf1f6f5,
  concrete = 0xd8d7d6,
  gravel = 0xb4b7bd,
  coping = 0x86909a,
  metal = 0xaeb7bb,
  frame = 0x606a70,
  louver = 0x374449,
  glass = 0x244640,
  aqua = 0x99d3f4

function slab(root, color, x1, z1, x2, z2, top, base = -0.06) {
  return box(root, color, (x1 + x2) / 2, (top + base) / 2, (z1 + z2) / 2, x2 - x1, top - base, z2 - z1)
}

// Flush strips share a single plane batch. Only the metal supports and
// guardrails need volume in the walking and camera indexes.
function strip(root, color, x, y, z, w, h, repeat = 0, shade = 0) {
  const panel = mesh(root, labelPanel, color, x, y, z, w, h)
  panel.userData.pattern = [repeat, shade]
  return panel
}

// The folded roof seams, metal blades and grille slats use one filtered
// stripe pattern. Negative repetitions run horizontally along the vents.
function finish(root, parent) {
  root.updateWorldMatrix(true, true)
  const inv = new Matrix4().copy(parent.matrixWorld).invert()
  const faces = []
  root.traverse((o) => {
    if (o.userData.pattern) faces.push(o)
  })
  const geo = new PlaneGeometry()
  geo.setAttribute(
    'pattern',
    new InstancedBufferAttribute(new Float32Array(faces.flatMap((o) => o.userData.pattern)), 2),
  )
  const material = new MeshLambertMaterial({ side: DoubleSide })
  material.onBeforeCompile = (shader) => {
    const vary = 'varying vec2 rib;\n'
    shader.vertexShader =
      'attribute vec2 pattern;\n' +
      vary +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      rib = vec2((pattern.x<0.0 ? uv.y : uv.x)*abs(pattern.x),pattern.y);
    `,
      )
    shader.fragmentShader =
      vary +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float edge = abs(fract(rib.x)-0.5);
      float aa = max(fwidth(rib.x)*0.55, 0.001);
      float band = rib.y > 1.0 ? 0.23 : (rib.y>0.0 ? 0.10 : 0.155);
      float ridge = mix(1.0-smoothstep(band-aa,band+aa,edge),band*2.0,smoothstep(0.25,0.8,aa));
      diffuseColor.rgb *= 1.0 + ridge * rib.y;
    `,
      )
  }
  const panels = new InstancedMesh(geo, material, faces.length)
  faces.forEach((o, i) => {
    panels.setMatrixAt(i, new Matrix4().multiplyMatrices(inv, o.matrixWorld))
    panels.setColorAt(i, o.material.color)
    o.removeFromParent()
  })
  parent.add(panels)
}

function shell(root) {
  const deck = 3.92
  function block(x, z, u, v) {
    slab(root, stucco, x, z, u, v, deck)
    slab(root, 0xd0d4eb, x, z, u, v, deck + 0.035, deck)
  }
  block(west, back, passage, elbow)
  block(toe, elbow, passage, front)
  for (const [[x, z], , [u, v]] of northField.slice(1)) block(x, z, u, v)

  // Continuous coping around the L, with an open well over each smaller bay.
  for (const ring of northField) {
    let [u, v] = ring.at(-1)
    for (const [x, z] of ring) {
      const face = Math.atan2(z - v, x - u)
      const run = Math.hypot(x - u, z - v)
      const rail = group(root, (x + u) / 2, 0, (z + v) / 2)
      rail.rotation.y = -face
      box(rail, stucco, 0, 4.26, 0, run + 0.14, 0.68, 0.16)
      box(rail, coping, 0, 4.63, 0, run + 0.17, 0.07, 0.19)
      u = x
      v = z
    }
  }
  for (const z of [245.1, 250.85, 256.25]) {
    box(root, frame, 554.91, 4.05, z, 0.36, 0.22, 0.36)
    box(root, metal, 554.91, 4.21, z, 0.58, 0.12, 0.58)
  }
  box(root, coping, 554.92, 4.04, 249.15, 1.1, 0.18, 1.35)
}

// Each butterfly falls towards a central gutter. The canopies at the walls
// turn at right angles over the crosswalk and stop short of the parapets.
function roofs(root) {
  // Eight folded sheets. Repeat the raised seam at its actual pitch on
  // each face, including the more pronounced shadow on the underside.
  function sheet(roof, w, d, z, thickness) {
    const count = Math.round(w / 0.34)
    box(roof, aqua, 0, 0, z, w, thickness, d)
    for (const side of [-1, 1])
      strip(
        roof,
        aqua,
        0,
        side * (thickness / 2 + 0.009),
        z,
        w,
        d,
        count,
        side > 0 ? 0.31 : -0.41,
      ).rotation.x = (-side * Math.PI) / 2
  }
  function cover(x, z, u, v, y, across = false) {
    const roof = group(root, (x + u) / 2, y, (z + v) / 2)
    if (across) roof.rotation.y = Math.PI / 2
    const w = across ? v - z : u - x,
      d = across ? u - x : v - z
    sheet(roof, w, d, 0, 0.12)
    for (const s of [-1, 1]) box(roof, metal, 0, -0.06, (s * d) / 2, w, 0.18, 0.09)
  }
  cover(passage, back, counter, 249.4, 3.83)
  cover(passage, 249.4, counter, 262.05, 3.76)
  cover(counter, back, east, 245.25, 3.24, true)
  cover(counter, 248.65, east, 252.25, 3.49, true)
  for (const { left, start, end } of shades) {
    const w = 571.4 - left,
      half = (end - start) / 2
    const mid = start + half,
      x = left + w / 2
    for (const sign of [-1, 1]) {
      const roof = group(root, x, 2.96, mid)
      roof.rotation.x = -sign * 0.138
      const d = half / Math.cos(roof.rotation.x)
      sheet(roof, w, d, (sign * d) / 2, 0.13)
      box(roof, metal, 0, 0, sign * d, w, 0.15, 0.085)
      box(roof, metal, 0, -0.15, sign * (d - 0.65), w - 0.12, 0.19, 0.14)
    }
    box(root, metal, x, 2.82, mid, w, 0.17, 0.18)
    if (start < 245) {
      box(root, frame, x, 2.63, mid, 0.16, 0.28, 0.16)
      for (const a of [0, Math.PI / 3, -Math.PI / 3])
        box(root, metal, x, 2.48, mid, 2.25, 0.035, 0.14).rotation.y = a
    }
    // Keep the turn at the foot of the ramp clear of the south posts.
    for (const post of [left + (left > 566 ? 1.46 : 0.64), 570.84]) {
      for (const z of [start + 0.64, mid, end - 0.64]) {
        const h = z === mid ? 2.79 : 3.26
        box(root, metal, post, h / 2, z, 0.135, h, 0.135)
      }
    }
  }
}

function paving(root) {
  const shaded = 0xb3b5b7
  for (const [[x, z], , [u, v]] of northPaths) {
    const sheltered = (x === passage && z === back) || (x === counter && z === back)
    strip(root, sheltered ? shaded : concrete, (x + u) / 2, 0.025, (z + v) / 2, u - x, v - z).rotation.x =
      -Math.PI / 2
  }
  for (const z of [264, 265.8, 267.6])
    strip(root, gravel, 558.7, 0.031, z, 3.6, 0.023).rotation.x = -Math.PI / 2

  // Rise to the sheltered crossing from both ends. Broad slabs and treads
  // use the walking map's existing step handling, including camera clearance.
  const high = stair.count * stair.rise
  for (let i = 0; i < 6; i++) {
    slab(root, shaded, 555.6, 242 + i, 560.8, 259 - i, 0.15 + i * 0.06)
  }
  // Smooth the two shallow changes of grade over the stepped collision bed.
  for (const [z, sign] of [
    [247, 1],
    [254, -1],
  ]) {
    const slope = group(root, (counter + passage) / 2, high + 0.025, z)
    slope.rotation.x = -sign * Math.atan(high / 6.5)
    box(slope, shaded, 0, 0, -sign * 3.25, counter - passage, 0.025, 6.54)
  }
  for (let i = 0; i < stair.count; i++)
    slab(root, concrete, 559.55, 248.65, stair.top + stair.tread * i, ramp.top, high - stair.rise * i + 0.002)

  // Descend beside the office. The steel rail ends before the landing so
  // the player can double back under the south shade without using steps.
  const length = ramp.end - ramp.top
  const n = 12
  for (let i = 0; i < n; i++) {
    const z = ramp.top + (length * i) / n
    slab(root, concrete, 559.9, z, ramp.edge, z + length / n, high * (1 - i / n) + 0.005)
  }
  const incline = group(root, (east + ramp.edge) / 2, high + 0.045, ramp.top)
  incline.rotation.x = Math.atan(high / length)
  box(incline, concrete, 0, 0, length / 2, ramp.edge - east, 0.029, length + 0.02)
  for (const sign of [-1, 1]) box(incline, metal, sign * 0.71, 0.86, length / 2, 0.055, 0.066, length)
  for (let i = 0; i <= 4; i++) {
    const h = 0.91 + high * (1 - i / 4)
    box(root, metal, ramp.edge, h / 2, ramp.top + (i * length) / 4, 0.052, h, 0.052)
  }
  slab(root, stucco, 564.96, 252.2, 565.78, 252.37, 1.23)
  for (const z of [248.58, 252.32]) {
    box(root, metal, 565.34, 1, z, 0.94, 0.05, 0.05).rotation.z = -0.4
    box(root, metal, 565.75, 0.42, z, 0.055, 0.81, 0.055)
  }
  for (const z of [241.95, 244.75]) box(root, metal, 563.14, 1.58, z, 0.12, 3.16, 0.12)
  // Guard the outside drop at the northern alcove.
  for (const z of [241.4, 243.3, 245.16]) box(root, metal, 563.47, 0.69, z, 0.067, 1.33, 0.067)
  for (const y of [0.38, 1.3]) box(root, metal, 563.47, y, 243.26, 0.07, 0.085, 3.95)
}

function entrance(root) {
  // The full-height turnstile is shown with the middle lane open for play.
  const z = 260.55
  box(root, frame, 558.325, 3.2, z, 4.25, 0.94, 0.18)
  strip(root, frame, 558.325, 3.2, z + 0.1, 4.2, 0.94, 21, 2.05)
  for (const [l, r] of [
    [passage, 557.55],
    [560.13, counter],
    [east, 566.5],
  ]) {
    const width = r - l,
      count = Math.round(width / 0.185)
    const line = l === east ? 260.32 : z
    for (let i = 0; i <= count; i++) {
      const x = l + (width * i) / count
      if (i === 0 || i === count || i % 4 === 0) box(root, coping, x, 1.38, line, 0.068, 2.76, 0.085)
      else {
        strip(root, coping, x, 1.38, line, 0.068, 2.76)
      }
    }
    for (const y of [0.12, 1.25, 2.73]) box(root, metal, (l + r) / 2, y, line, width, 0.078, 0.09)
  }
  box(root, frame, 560.04, 1.28, z, 0.18, 2.56, 0.18)
  for (let j = 0; j < 14; j++) {
    const y = 0.21 + j * 0.15
    for (const side of [-1, 1]) {
      const blade = group(root, 559.82, y, z + side * 0.27)
      blade.rotation.y = side * 0.82
      const ink = side > 0 && j === 6 ? 0xb54337 : frame
      // Solid arms bound the wicket at ankle, waist and head height.
      // Show both profiles of the intermediate slats in the trim pass.
      if (j === 0 || j === 6 || j === 13) box(blade, ink, 0, 0, 0, 0.68, 0.055, 0.057)
      else {
        strip(blade, ink, 0, 0, 0, 0.68, 0.055)
        strip(blade, ink, 0, 0, 0, 0.68, 0.057).rotation.x = -Math.PI / 2
      }
    }
  }
  // Twin sliding service windows and corner glazing under a short projecting hood.
  box(root, metal, 561.39, 1.46, 261.44, 1.47, 1.04, 0.085)
  for (const x of [561.05, 561.73]) box(root, glass, x, 1.46, 261.49, 0.61, 0.91, 0.03)
  box(root, metal, 561.39, 0.94, 261.49, 1.53, 0.06, 0.19)
  box(root, coping, 561.36, 2.42, 261.75, 1.88, 0.14, 0.71)
  box(root, glass, 562.9, 1.5, 261.437, 1.13, 1.1, 0.085)
  for (const y of [0.94, 2.06]) box(root, metal, 562.9, y, 261.46, 1.14, 0.07, 0.1)
  box(root, glass, east + 0.03, 1.5, 259.33, 0.075, 1.1, 4.21)
  for (const d of [257.23, 258.18, 260.15, 261.4]) box(root, metal, east + 0.086, 1.5, d, 0.08, 1.14, 0.058)
  for (const y of [0.94, 2.06]) box(root, metal, east + 0.08, y, 259.33, 0.09, 0.07, 4.21)
}

function services(root) {
  function grille(x, z, w, h, y, yaw = 0) {
    const g = group(root, x, y, z)
    g.rotation.y = yaw
    strip(g, louver, 0, 0, 0.051, w, h, -5, 6)
  }
  grille(548.9, elbow, 1.35, 0.65, 2.65)
  grille(554.06, front, 0.54, 0.59, 2.35)
  for (const z of [243.1, 252.1, 255.55]) grille(west, z, 1.52, 0.7, 2.65, -Math.PI / 2)
  for (const x of [549.25, 553.65]) grille(x, back, 1.45, 0.63, 2.56, Math.PI)
  for (const z of [244.86, 250.34, 253.91]) box(root, glass, west - 0.03, 2.69, z, 0.07, 0.52, 0.54)
  box(root, glass, 551.7, 2.57, elbow + 0.026, 0.59, 0.61, 0.065)
  for (const [x, z, w] of [
    [west, 247.8, 2.47],
    [toe, 258.5, 1.22],
    [toe, 260.89, 1.04],
  ]) {
    box(root, frame, x - 0.04, 1.14, z, 0.1, 2.28, w)
    box(root, coping, x - 0.095, 1.1, z, 0.04, 2.16, w - 0.12)
    box(root, metal, x - 0.145, 1.02, z + w / 2 - 0.2, 0.069, 0.06, 0.2)
    if (x === toe) grille(x, z, w - 0.04, 0.51, 2.6, -Math.PI / 2)
    else box(root, frame, x - 0.12, 1.1, z, 0.045, 2.2, 0.041)
  }
  // Teal accent at the field stair and the shaded doors under the short roof.
  strip(root, 0x127298, counter + 0.59, 1.92, 252.24, 1.18, 2.95).rotation.y = Math.PI
  for (const x of [561.2, 562.7]) {
    strip(root, coping, x, 1.35, 245.23, 1.45, 2.18).rotation.y = Math.PI
    grille(x, 245.25, 1.45, 0.52, 2.74, Math.PI)
  }
  // Metal leaves on the sheltered walk. Recesses stay dark under the deck.
  for (const z of [244.1, 253.6]) {
    strip(root, frame, passage + 0.01, 1.5, z, 1.09, 2.46).rotation.y = Math.PI / 2
    strip(root, coping, passage + 0.025, 1.47, z, 0.95, 2.32).rotation.y = Math.PI / 2
    box(root, metal, passage + 0.074, 1.35, z + 0.34, 0.11, 0.053, 0.15)
  }
  for (const z of [250.8, 254.2]) {
    box(root, frame, 547.53, 1.56, z, 0.18, 3.12, 0.11)
    box(root, metal, 547.53, 3.18, z, 0.39, 0.17, 0.27)
  }
  for (const z of [247.8, 254]) {
    box(root, metal, east + 0.08, 1.68, z, 0.15, 3.36, 0.115)
    box(root, frame, east + 0.14, 3.44, z, 0.26, 0.21, 0.34)
  }
}

export function northSupport(parent, plant) {
  const root = group(parent)
  shell(root)
  roofs(root)
  paving(root)
  entrance(root)
  services(root)
  finish(root, parent)
  for (const [x, z, h] of [
    [529.9, 242.9, 6.5],
    [534.8, 242.4, 6],
    [529.4, 254.5, 9.8],
    [533.4, 254.2, 11],
    [536.7, 258.4, 10.5],
    [534.8, 262, 9.3],
    [530.3, 259.5, 10.8],
    [528.6, 257.7, 9.2],
  ])
    plant(0, x, z, h)
  for (let i = 0; i < 7; i++) plant(2, 564.02, 241.82 + i * 0.96, 0.53 + 0.08 * (i % 2))
}

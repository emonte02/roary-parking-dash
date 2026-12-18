// Kat's car: a white Rivian R1S with a black roof and holiday decorations.
// The front of the car points to +z, like the other vehicles.
import * as T from 'three'
import { group, mesh, box, cyl, oval, rounded, label, labelPanel, combine } from './art.js'

const PI = Math.PI
const paint = 0xffffff,
  trim = 0x1d2126,
  dark = 0x101318,
  antler = 0x6b3f22
const bulbs = ['#e8352e', '#f6c21c', '#2f9e44', '#2b7fd9', '#f08a24']
const lineArt = '#15171a'

function decal(parent, draw, width, height, w, h, x, y, z, angle) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'))
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const m = new T.Mesh(labelPanel, new T.MeshBasicMaterial({ map, alphaTest: 0.5 }))
  m.scale.set(w, h, 1)
  m.position.set(x, y, z)
  m.rotation.y = angle
  parent.add(m)
  return m
}
function outline(g, fill, width = 5) {
  g.fillStyle = fill
  g.fill()
  g.lineWidth = width
  g.strokeStyle = lineArt
  g.lineJoin = g.lineCap = 'round'
  g.stroke()
}
function ellipse(g, x, y, rx, ry, fill, tilt = 0, width) {
  g.beginPath()
  g.ellipse(x, y, rx, ry, tilt, 0, 2 * PI)
  outline(g, fill, width)
}
function shape(g, points, fill, width) {
  g.beginPath()
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.closePath()
  outline(g, fill, width)
}
// A wire with colored bulbs through the given points.
function lights(g, points, start = 0) {
  g.beginPath()
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.lineWidth = 3
  g.strokeStyle = lineArt
  g.stroke()
  points.forEach(([x, y], i) => ellipse(g, x, y + 9, 8, 11, bulbs[(i + start) % bulbs.length], 0.3, 3))
}
function tree(g, x, top, bottom, half) {
  const tiers = 4,
    step = (bottom - top) / tiers
  const points = [[x, top]]
  for (let i = 1; i <= tiers; i++) {
    const reach = (half * i) / tiers
    points.push([x + reach, top + step * i], [x + reach * 0.45, top + step * i - 4])
  }
  points.pop()
  for (let i = tiers; i >= 1; i--) {
    const reach = (half * i) / tiers
    if (i < tiers) points.push([x - reach * 0.45, top + step * i - 4])
    points.push([x - reach, top + step * i])
  }
  shape(g, points, '#3faa4a')
}
// The side art, with the doghouse on the front door and the tree
// on the rear door. The mirrored side keeps the lettering readable.
function sideArt(mirror) {
  return (g) => {
    const W = 1024
    if (mirror) {
      g.translate(W, 0)
      g.scale(-1, 1)
    }
    // Doghouse with a small tree on the roof.
    g.fillStyle = '#7a4a2a'
    g.fillRect(178, 78, 14, 26)
    tree(g, 185, 6, 86, 52)
    lights(
      g,
      [
        [158, 60],
        [185, 44],
        [208, 66],
      ],
      2,
    )
    shape(
      g,
      [
        [70, 172],
        [300, 172],
        [300, 310],
        [70, 310],
      ],
      '#d5262b',
    )
    g.lineWidth = 3
    for (const y of [212, 250, 288]) {
      g.beginPath()
      g.moveTo(72, y)
      g.lineTo(298, y)
      g.stroke()
    }
    shape(
      g,
      [
        [40, 178],
        [185, 98],
        [330, 178],
        [312, 196],
        [185, 126],
        [58, 196],
      ],
      '#c21f25',
    )
    lights(g, [
      [52, 190],
      [88, 170],
      [122, 152],
      [156, 133],
      [185, 122],
      [214, 133],
      [248, 152],
      [282, 170],
      [318, 190],
    ])
    g.save()
    g.translate(185, 240)
    if (mirror) g.scale(-1, 1)
    g.font = '900 36px Arial'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineWidth = 5
    g.strokeStyle = '#7b5a10'
    g.strokeText('RIVIAN', 0, 0)
    g.fillStyle = '#e3b93a'
    g.fillText('RIVIAN', 0, 0)
    g.restore()
    // The beagle beside the doghouse.
    ellipse(g, 372, 270, 26, 36, '#ffffff')
    ellipse(g, 392, 300, 20, 9, '#ffffff')
    g.fillStyle = '#d5262b'
    g.fillRect(352, 236, 40, 9)
    ellipse(g, 388, 208, 40, 27, '#ffffff', -0.15)
    ellipse(g, 356, 214, 13, 26, lineArt, 0.25, 2)
    ellipse(g, 425, 203, 8, 7, lineArt, 0, 2)
    g.fillStyle = lineArt
    g.fillRect(385, 196, 5, 9)
    // Two small yellow birds along the sill.
    for (const [x, y] of [
      [476, 284],
      [528, 292],
    ]) {
      ellipse(g, x, y, 15, 12, '#f6d21f', 0, 4)
      ellipse(g, x + 12, y - 12, 11, 10, '#f6d21f', 0, 4)
      g.fillStyle = lineArt
      g.fillRect(x + 14, y - 15, 3, 4)
      g.beginPath()
      g.moveTo(x + 6, y - 22)
      g.lineTo(x + 2, y - 31)
      g.moveTo(x + 11, y - 23)
      g.lineTo(x + 11, y - 33)
      g.lineWidth = 3
      g.stroke()
    }
    // The tree on the rear door, with its string of lights.
    g.fillStyle = '#7a4a2a'
    g.fillRect(862, 262, 22, 34)
    g.fillStyle = lineArt
    g.fillRect(838, 292, 70, 8)
    tree(g, 873, 18, 268, 108)
    lights(
      g,
      [
        [760, 196],
        [800, 208],
        [842, 182],
        [884, 196],
        [926, 168],
      ],
      1,
    )
    lights(
      g,
      [
        [838, 112],
        [872, 126],
        [904, 106],
      ],
      3,
    )
    lights(g, [
      [810, 248],
      [852, 236],
      [896, 250],
      [940, 234],
    ])
    // The boy who decorates the tree. He wears a red coat.
    g.fillStyle = lineArt
    g.fillRect(668, 256, 14, 38)
    g.fillRect(694, 256, 14, 38)
    ellipse(g, 672, 298, 17, 8, '#6b4a2c', 0, 3)
    ellipse(g, 706, 298, 17, 8, '#6b4a2c', 0, 3)
    shape(
      g,
      [
        [654, 176],
        [722, 176],
        [730, 262],
        [646, 262],
      ],
      '#d5262b',
    )
    g.fillStyle = '#ffffff'
    g.fillRect(649, 250, 79, 10)
    shape(
      g,
      [
        [716, 184],
        [764, 190],
        [764, 208],
        [716, 212],
      ],
      '#d5262b',
      4,
    )
    ellipse(g, 768, 198, 9, 9, '#ffffff', 0, 3)
    ellipse(g, 688, 122, 50, 48, '#ffffff')
    g.lineWidth = 4
    g.beginPath()
    g.arc(684, 84, 9, 0.4, 5.4)
    g.stroke()
    g.beginPath()
    g.arc(694, 140, 17, 0.35, 2.6)
    g.stroke()
    g.beginPath()
    g.arc(676, 116, 8, 3.5, 5.9)
    g.stroke()
    g.beginPath()
    g.arc(706, 116, 8, 3.5, 5.9)
    g.stroke()
    g.fillStyle = lineArt
    g.fillRect(674, 118, 5, 8)
    g.fillRect(704, 118, 5, 8)
  }
}
function smile(g) {
  g.lineWidth = 11
  g.lineCap = 'round'
  g.strokeStyle = lineArt
  g.beginPath()
  g.arc(128, -80, 132, 0.25 * PI, 0.75 * PI)
  g.stroke()
  for (const s of [-1, 1]) {
    g.beginPath()
    g.moveTo(128 + s * 86, 8)
    g.lineTo(128 + s * 102, 20)
    g.stroke()
  }
}
function canes(g) {
  for (const x of [70, 215, 810, 955]) {
    g.save()
    g.translate(x, 18)
    g.rotate(x < 512 ? -0.5 : 0.5)
    for (const [color, dash] of [
      ['#ffffff', []],
      ['#e8457c', [7, 7]],
    ]) {
      g.strokeStyle = color
      g.lineWidth = 8
      g.setLineDash(dash)
      g.beginPath()
      g.moveTo(-26, 4)
      g.lineTo(14, 4)
      g.arc(14, -3, 7, PI / 2, -PI / 2, true)
      g.stroke()
    }
    g.restore()
  }
}
function panda(g) {
  for (const x of [34, 94]) ellipse(g, x, 30, 20, 20, lineArt, 0, 2)
  ellipse(g, 64, 70, 48, 44, '#ffffff')
  for (const s of [-1, 1]) {
    ellipse(g, 64 + s * 20, 62, 11, 15, lineArt, s * 0.4, 2)
    ellipse(g, 64 + s * 19, 60, 4, 4, '#ffffff', 0, 1)
  }
  ellipse(g, 64, 82, 7, 5, lineArt, 0, 2)
}
// Extrude a side profile across the width of the car. The points are
// [z, y] pairs. The nose and the tail taper in plan like the real body.
function profile(points, width, bevel, holes = [], lean = 0) {
  const path = (list, target) => {
    list.forEach(([z, y], i) => (i ? target.lineTo(z, y) : target.moveTo(z, y)))
    return target
  }
  const outline = path(points, new T.Shape())
  for (const hole of holes) outline.holes.push(path(hole, new T.Path()))
  const geo = new T.ExtrudeGeometry(outline, {
    depth: width - 2 * bevel,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 3,
    curveSegments: 1,
  })
  geo.translate(0, 0, bevel - width / 2)
  geo.rotateY(-PI / 2)
  const at = geo.attributes.position
  for (let i = 0; i < at.count; i++) {
    const end = Math.min(1, Math.max(0, (Math.abs(at.getZ(i)) - 1.85) / 0.75))
    const rise = Math.min(1, Math.max(0, (at.getY(i) - 1.25) / 0.6))
    at.setX(i, at.getX(i) * (1 - 0.11 * end * end) * (1 - lean * rise))
  }
  geo.computeVertexNormals()
  return geo
}
const arch = (c, out, top) => [
  [c + 0.5 + out, 0.3],
  [c + 0.47 + out, 0.8 + top],
  [c + 0.33 + out, 0.93 + top],
  [c - 0.33 - out, 0.93 + top],
  [c - 0.47 - out, 0.8 + top],
  [c - 0.5 - out, 0.3],
]
const axles = [1.52, -1.56]
export function rivian() {
  const p = new T.Group()
  // White body: upright nose, flat hood, straight beltline and squared arches.
  const side = [
    [2.5, 0.56],
    [2.55, 0.72],
    [2.56, 1.0],
    [2.53, 1.1],
    [2.44, 1.16],
    [2.2, 1.19],
    [1.85, 1.21],
    [1.12, 1.26],
    [-2.5, 1.26],
    [-2.57, 1.18],
    [-2.6, 0.78],
    [-2.53, 0.56],
  ]
  // Cut each arch into the lower edge, from the rear to the front.
  for (const c of [...axles].reverse()) {
    const opening = arch(c, 0, 0)
    opening[0][1] = opening[5][1] = 0.56
    side.push(...opening.reverse())
  }
  mesh(p, profile(side, 1.98, 0.07), paint, 0, 0, 0)
  // Black glass cabin with a raked windshield and a slight roof drop.
  const cabin = [
    [1.14, 1.2],
    [0.42, 1.79],
    [0.1, 1.83],
    [-1.7, 1.83],
    [-2.34, 1.79],
    [-2.46, 1.74],
    [-2.56, 1.2],
  ]
  mesh(p, profile(cabin, 1.9, 0.1, [], 0.05), dark, 0, 0, 0)
  // Chassis, rocker panels and bumpers in black cladding.
  box(p, 0x0c0e11, 0, 0.66, 0, 1.56, 0.72, 4.9)
  box(p, trim, 0, 0.44, -0.02, 2.02, 0.3, 2.12)
  rounded(p, trim, 0, 0.44, 2.3, 1.9, 0.32, 0.5, 0.1)
  rounded(p, trim, 0, 0.44, -2.33, 1.9, 0.32, 0.5, 0.1)
  for (const c of axles) {
    // Trace the trim as one U shape. A hole on the lower edge does not triangulate.
    const flare = [...arch(c, 0.06, 0.055), ...arch(c, 0, 0).reverse()]
    mesh(p, profile(flare, 2.07, 0.03), trim, 0, 0, 0)
  }
  // Front: light bar, two upright lamps, red nose and bumper.
  box(p, 0x2a2f35, 0, 1, 2.552, 1.74, 0.105, 0.03)
  box(p, 0xdde4ea, 0, 1, 2.56, 1.7, 0.07, 0.03)
  box(p, trim, 0, 0.62, 2.53, 1.5, 0.16, 0.06)
  box(p, 0xaab2b8, 0, 0.31, 2.5, 1.1, 0.07, 0.12)
  box(p, 0xf2c230, 0, 1.2, 2.2, 0.09, 0.012, 0.07)
  oval(p, 0xd81f26, 0, 1, 2.64, 0.115, 0.115, 0.115)
  // Rear: red light bar, bumper plate and reindeer tail.
  box(p, 0xc8142a, 0, 1.13, -2.585, 1.74, 0.085, 0.03)
  box(p, 0xaab2b8, 0, 0.31, -2.53, 1.1, 0.07, 0.12)
  cyl(p, antler, 0, 0.22, -2.6, 0.012, 0.12)
  oval(p, antler, 0, 0.11, -2.6, 0.07, 0.095, 0.07)
  for (const s of [-1, 1]) {
    rounded(p, dark, s * 0.6, 1, 2.56, 0.2, 0.4, 0.06, 0.09)
    rounded(p, 0xe8f0f6, s * 0.6, 1, 2.587, 0.1, 0.29, 0.03, 0.045)
    box(p, 0x30363c, s * 0.46, 0.36, 2.56, 0.1, 0.06, 0.06)
    box(p, 0xc8142a, s * 0.9, 1.13, -2.5, 0.05, 0.085, 0.2)
    // Side glass, with the white roof rail and the white rear pillars.
    box(p, 0x1c2731, s * 0.918, 1.5, -0.85, 0.012, 0.4, 2.95)
    box(p, dark, s * 0.92, 1.5, -0.24, 0.014, 0.42, 0.09)
    box(p, paint, s * 0.9, 1.775, -0.95, 0.05, 0.05, 2.85)
    box(p, paint, s * 0.915, 1.5, -1.4, 0.03, 0.5, 0.3)
    box(p, paint, s * 0.88, 1.5, -2.4, 0.03, 0.5, 0.12).rotation.x = 0.18
    box(p, 0xf2c230, s * 0.933, 1.5, -1.4, 0.008, 0.07, 0.09)
    box(p, trim, s * 0.99, 1.27, 0.92, 0.16, 0.035, 0.07)
    rounded(p, paint, s * 1.1, 1.33, 0.9, 0.17, 0.17, 0.11, 0.05)
    for (const z of [0.9, -0.24]) box(p, 0xc4c9cd, s * 0.991, 0.9, z, 0.006, 0.6, 0.012)
    // Antlers on the front windows.
    const horn = group(p, s * 0.93, 1.6, 0.3)
    horn.rotation.z = -s * 0.2
    box(horn, antler, 0, 0.3, 0, 0.055, 0.6, 0.055)
    box(horn, antler, 0, 0.42, 0.09, 0.045, 0.24, 0.045).rotation.x = 0.75
    box(horn, antler, 0, 0.24, -0.08, 0.045, 0.2, 0.045).rotation.x = -0.75
    box(horn, antler, 0, 0.6, -0.05, 0.04, 0.16, 0.04).rotation.x = -0.5
    // Holiday lights along the roof rails.
    box(p, 0x2e7d4f, s * 0.84, 1.838, -0.85, 0.015, 0.015, 2.7)
    for (let i = 0; i < 11; i++)
      oval(
        p,
        new T.Color(bulbs[(i + (s > 0 ? 0 : 2)) % 5]).getHex(),
        s * 0.84,
        1.86,
        0.45 - i * 0.26,
        0.035,
        0.035,
        0.055,
      )
    for (const z of axles) {
      cyl(p, 0x14171b, s * 0.86, 0.43, z, 0.43, 0.32).rotation.z = PI / 2
      cyl(p, 0xb9c1c8, s * 1.022, 0.43, z, 0.3, 0.012).rotation.z = PI / 2
      cyl(p, 0x2a2f35, s * 1.026, 0.43, z, 0.09, 0.012).rotation.z = PI / 2
      for (let i = 0; i < 5; i++) {
        const spoke = box(p, 0x2a2f35, s * 1.03, 0.43, z, 0.012, 0.05, 0.3)
        spoke.rotation.x = (i * 2 * PI) / 5
        spoke.translateZ(0.15)
      }
    }
  }
  combine(p)
  const body = p.children.find((o) => o.isMesh && !o.material.map)
  body.material = new T.MeshPhongMaterial({ vertexColors: true, shininess: 50, specular: 0x9aa7b5 })
  // Decals stay separate from the merged body.
  decal(p, smile, 256, 64, 0.62, 0.155, 0, 0.8, 2.572, 0)
  decal(p, canes, 1024, 36, 1.9, 0.067, 0, 1, 2.578, 0)
  label(p, 'R I V I A N', 0, 0.97, -2.61, 0.95, 0.11, PI, null, '#727b83')
  label(p, 'KAT', 0, 0.8, -2.61, 0.34, 0.17, PI, '#fbfbf4', '#1c5a3a')
  label(p, 'Polar Edition', -0.6, 0.68, -2.61, 0.4, 0.065, PI, null, '#4a535b')
  for (const s of [-1, 1]) {
    const angle = (s * PI) / 2
    decal(p, sideArt(s < 0), 1024, 304, 1.96, 0.66, s * 0.996, 0.915, -0.03, angle)
    decal(p, panda, 128, 128, 0.17, 0.17, s * 0.996, 1.1, 1.05, angle)
    label(p, 'RIVIAN', s * 0.996, 0.66, 0.5, 0.36, 0.075, angle, null, '#c9a227')
  }
  // The lamps flash when the player uses the key fob.
  const lamps = group(p)
  lamps.visible = false
  const beam = new T.MeshBasicMaterial({ color: 0xffffff })
  const amber = new T.MeshBasicMaterial({ color: 0xffa81f })
  const red = new T.MeshBasicMaterial({ color: 0xff3020 })
  box(lamps, beam, 0, 1, 2.582, 1.72, 0.08, 0.02)
  box(lamps, red, 0, 1.13, -2.605, 1.76, 0.095, 0.02)
  for (const s of [-1, 1]) {
    box(lamps, beam, s * 0.6, 1, 2.606, 0.12, 0.31, 0.02)
    box(lamps, amber, s * 0.93, 1, 2.5, 0.03, 0.08, 0.12)
    box(lamps, amber, s * 0.93, 1.13, -2.5, 0.03, 0.095, 0.22)
  }
  p.lamps = lamps
  return p
}

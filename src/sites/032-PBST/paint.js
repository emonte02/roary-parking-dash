import { drawFiu } from '../../fiu.js'
import {
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  ImageLoader,
  MeshLambertMaterial,
  SRGBColorSpace,
} from 'three'
import { box, cyl, labelPanel, mesh } from '../../art.js'
import { gates } from './plan.js'

const ink = '#102440',
  gold = '#efbe50',
  white = '#fffcf3'
function canvas(width, height) {
  const sheet = document.createElement('canvas')
  sheet.width = width
  sheet.height = height
  const g = sheet.getContext('2d')
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  return g
}
function finish(g) {
  const map = new CanvasTexture(g.canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return new MeshLambertMaterial({ map, alphaTest: 0.4, side: DoubleSide })
}

// A single painted turf strip replaces hundreds of little raised yard markers.
// The rest of the convertible field stays green outside the boundary.
function football() {
  const g = canvas(2048, 1024)
  g.translate(1024, 512)
  g.scale(2048 / 124, 1024 / 76)
  g.fillStyle = '#348348'
  g.fillRect(-62, -38, 124, 76)
  const end = 54.864,
    goal = 45.72,
    sideline = 24.384
  for (const s of [-1, 1]) {
    g.save()
    g.rotate(s === 1 ? 0 : Math.PI)
    g.fillStyle = ink
    g.fillRect(-end, -sideline, 9.144, 2 * sideline)
    g.fillStyle = white
    g.fillRect(-end - 0.45, -sideline - 0.45, 2 * end + 0.9, 0.45)
    g.fillRect(-end - 0.45, -sideline, 0.45, 2 * sideline)
    for (let n = -49; n <= 49; n++) {
      const x = n * 0.9144
      if (n % 5) {
        g.fillRect(x - 0.057, -sideline + 0.2, 0.115, 0.7)
        g.fillRect(x - 0.057, -6.7, 0.115, 0.67)
      } else if (n % 10 === 0) {
        g.font = 'bold 2.45px Arial'
        g.fillText(String(50 - Math.abs(n)), x, 17, 4)
      }
    }
    g.translate(-50.29, 0)
    g.rotate(Math.PI / 2)
    // The end-zone slogan uses the same white and gold FIU mark as the boards.
    g.save()
    g.scale(1.2, 1)
    g.font = '900 7px Georgia'
    g.textBaseline = 'alphabetic'
    g.fillText('¡DALE', -7.1, 2.45, 19.8)
    g.fillText('!', 15.46, 2.45)
    g.restore()
    drawFiu(g, 11, 0, 11.45, 5.3, true)
    g.restore()
  }
  g.fillStyle = white
  for (let i = -10; i <= 10; i++) g.fillRect(i * 4.572 - 0.067, -sideline, 0.134, 2 * sideline)
  for (const s of [-1, 1]) {
    g.fillStyle = ink
    g.font = 'italic 900 1.8px Arial'
    g.fillText('CUSA', s * 22.86, -s * 12, 7)
    g.fillStyle = white
    g.font = 'bold 1.28px Georgia'
    g.fillText('MICCOSUKEE', s * 22.86, s * 12, 8.4)
  }
  // Paint onto the existing turf in field metres so the source proportions
  // survive the different horizontal and vertical scales of the canvas.
  const material = finish(g)
  new ImageLoader().load('./sites/032-PBST/panther.png', (image) => {
    const width = 14.34
    const height = (width * image.naturalHeight) / image.naturalWidth
    g.imageSmoothingQuality = 'high'
    g.drawImage(image, -width / 2, -height / 2, width, height)
    material.map.needsUpdate = true
  })
  return material
}
export function field(p) {
  mesh(p, labelPanel, football(), 0, 0.105, 0, 124, 76).rotation.x = -Math.PI / 2
  for (const s of [-1, 1]) {
    const yellow = 0xffd633
    cyl(p, 0x102440, s * 56, 1, 0, 0.23, 2)
    cyl(p, yellow, s * 56, 2.47, 0, 0.09, 1.17)
    box(p, yellow, s * 55.4, 3.08, 0, 1.36, 0.13, 0.13)
    box(p, yellow, s * 54.86, 3.08, 0, 0.13, 0.13, 5.64)
    for (const side of [-1, 1]) cyl(p, yellow, s * 54.86, 6.14, side * 2.82, 0.074, 6.2)
  }
}

// Share the same print sheet across signs, metal railings and light grids.
// Build only two regional meshes so the far side can leave the frustum.
export function printing(root) {
  const g = canvas(1024, 1024)
  const tiles = new Map(),
    regions = new Map()
  function tile(name, x, y, w, h, draw) {
    tiles.set(name, [x, y, w, h])
    g.save()
    g.translate(x, y)
    draw(w, h)
    g.restore()
  }
  function text(value, x, y, w, size, color, family = 'Arial') {
    g.font = '900 ' + size + 'px ' + family
    g.fillStyle = color
    if (value === 'FIU') drawFiu(g, x, y, w, size * 0.8, true)
    else g.fillText(value, x, y, w)
  }
  gates.forEach(([n], i) =>
    tile(n, (i % 4) * 256, Math.floor(i / 4) * 76, 252, 72, (w, h) => {
      g.fillStyle = ink
      g.fillRect(0, 0, w, h)
      g.fillStyle = gold
      g.fillRect(0, h - 5, w, 5)
      text('GATE', 75, 36, 104, 32, white)
      text(n, 184, 36, 109, 64, gold)
    }),
  )
  const bands = [
    ['stadium', 'PITBULL STADIUM'],
    ['club', 'STADIUM CLUB'],
    ['fieldhouse', 'R. KIRK LANDON FIELDHOUSE'],
    ['office', 'BOX OFFICE   •   WILL CALL'],
    ['porch', 'THE PORCH'],
    ['shop', 'PANTHER SHOP'],
    ['north', 'SOUTH DADE KIA FIELD AT PITBULL STADIUM'],
    ['corner', 'CALLE OCHO CORNER'],
    ['garden', 'EVERGLADES'],
    ['season', 'FOOTBALL'],
    ['team', 'PANTHERS'],
    ['concessions', 'CONCESSIONS'],
  ]
  bands.forEach(([key, value], i) =>
    tile(key, (i % 2) * 512, 308 + Math.floor(i / 2) * 66, 508, 62, (w, h) => {
      g.fillStyle = key === 'season' ? gold : ink
      g.fillRect(0, 0, w, h)
      if (key === 'season') {
        for (const x of [36, 472]) text('25', x, 33, 50, 45, ink)
        drawFiu(g, 131, 31, 105, 50)
        text(value, 319, 33, 237, 51, ink)
        return
      }
      if (key === 'team') {
        drawFiu(g, 85, 31, 112, 51, true)
        text(value, 322, 33, 324, 51, gold)
        return
      }
      text(value, w / 2, 33, w - 24, 51, key === 'shop' ? gold : white)
    }),
  )
  tile('rail', 0, 709, 504, 64, (w, h) => {
    g.fillStyle = '#acb3b9'
    for (let i = 0; i < 33; i++) g.fillRect(i * 15.6, 0, i % 8 ? 2 : 4, h)
    for (let y of [0, 14, 58]) g.fillRect(0, y, w, 5)
  })
  tile('lights', 518, 709, 250, 153, () => {
    g.fillStyle = '#657080'
    g.fillRect(0, 0, 250, 153)
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 6; j++) {
        g.fillStyle = '#fff9d7'
        g.beginPath()
        g.arc(13 + i * 25, 14 + j * 25, 10.5, 0, Math.PI * 2)
        g.fill()
      }
  })
  tile('clock', 780, 709, 240, 153, (w, h) => {
    g.fillStyle = '#152338'
    g.fillRect(0, 0, w, h)
    text('PANTHERS', 120, 21, 210, 32, white)
    text('00   15:00   00', 120, 70, 220, 43, gold)
    text('DOWN     TO GO     BALL ON', 120, 118, 207, 17, white)
  })
  tile('screen', 0, 788, 504, 230, (w, h) => {
    g.fillStyle = ink
    g.fillRect(0, 0, w, h)
    for (let i = -4; i < 19; i++) {
      g.fillStyle = i % 2 ? '#18395f' : '#214165'
      g.beginPath()
      g.moveTo(i * 36, 0)
      g.lineTo(i * 36 - 118, h)
      g.lineTo(i * 36 - 77, h)
      g.fill()
    }
    text('FIU', 252, 103, 450, 185, gold, 'Georgia')
    text('P A N T H E R S', 252, 192, 465, 38, white)
  })
  tile('banner', 518, 875, 504, 143, (w, h) => {
    g.fillStyle = '#123a62'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 4; i++) {
      g.strokeStyle = i % 2 ? '#3281af' : '#6fabc6'
      g.lineWidth = 15
      g.beginPath()
      g.moveTo(0, 30 + i * 21)
      g.bezierCurveTo(180, 215 + i * 10, 330, -114 + i * 10, w, 30 + i * 21)
      g.stroke()
    }
    text('FIU', 252, 77, 255, 115, white, 'Georgia')
  })
  const material = finish(g)
  function panel(key, parent, x, y, z, w, h, angle = 0) {
    const [u, v, du, dv] = tiles.get(key)
    const c = Math.cos(angle),
      s = Math.sin(angle)
    // Panels are authored on yawed façades in the stadium frame.
    const points = [
      [-1, 1],
      [-1, -1],
      [1, -1],
      [1, 1],
    ].map(([i, j]) => {
      let a = x + (i * c * w) / 2,
        b = z - (i * s * w) / 2
      for (let p = parent; p !== root; p = p.parent) {
        const ca = Math.cos(p.rotation.y),
          sa = Math.sin(p.rotation.y)
        const u = p.position.x + ca * a + sa * b
        b = p.position.z - sa * a + ca * b
        a = u
      }
      return [a, y + (j * h) / 2, b]
    })
    const region = points[0][2] > 0
    if (!regions.has(region)) regions.set(region, { pos: [], uv: [], indices: [] })
    const { pos, uv, indices } = regions.get(region)
    const k = pos.length / 3
    pos.push(...points.flat())
    for (const [i, j] of [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 0],
    ])
      uv.push((u + 1 + i * (du - 2)) / 1024, 1 - (v + 1 + j * (dv - 2)) / 1024)
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  function install() {
    for (const { pos, uv, indices } of regions.values()) {
      const geo = new BufferGeometry()
      geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
      geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
      geo.setIndex(indices)
      geo.computeVertexNormals()
      mesh(root, geo, material, 0, 0, 0)
    }
  }
  return { panel, install }
}

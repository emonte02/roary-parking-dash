import * as T from 'three'
import { box, combine, cyl, group, mesh, labelPanel } from '../../art.js'

// On the lawn north of CW7. The plaque faces the diagonal path from GC.
// Pits and mineral flecks are much smaller than the silhouette facets.
// Use the sphere UVs to keep the grain attached to the rock as the camera turns.
function shellTexture() {
  const size = 256
  const pixels = new Uint8Array(size * size * 4)
  let seed = 1937
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < pixels.length; i += 4) {
    const v = 165 + 90 * random()
    pixels.set([v, v, v, 255], i)
  }
  for (let i = 0; i < 2100; i++) {
    const x = random() * size,
      y = random() * size,
      r = 0.5 + random() ** 3 * 3
    for (let a = Math.floor(x - r); a <= x + r; a++)
      for (let b = Math.floor(y - r); b <= y + r; b++) {
        if (Math.hypot(a - x, b - y) > r) continue
        const k = 4 * ((a & 255) + size * (b & 255))
        const v = b - y > 0.5 * r ? 251 : 32 + random() * 79
        pixels.set([v, v, v, 255], k)
      }
  }
  const map = new T.DataTexture(pixels, size, size)
  map.generateMipmaps = true
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.needsUpdate = true
  return map
}

function limestone() {
  const rock = new T.IcosahedronGeometry(1, 5)
  const p = rock.attributes.position
  const colors = []
  const round = (n) => Math.sign(n) * Math.abs(n) ** 0.61
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    // Displace by position so shared corners stay watertight. Recesses
    // run darker than the exposed shell and the underside stays in shade.
    const grain = Math.sin(93 * x + 41 * y - 53 * z) * Math.cos(62 * z - 19 * y)
    const r = 1 + 0.113 * grain + 0.042 * Math.sin(7 * x + 5 * z + 4 * y)
    const h = Math.max(0, 0.6 + 0.66 * round(y) * r)
    const front = Math.min(0.54 * round(z) * r - 0.09 * y, 0.46 - (h - 0.89) * 0.8)
    p.setXYZ(i, 0.62 * round(x) * r + 0.09 * y, h, front)
    const tone = (0.58 + 0.31 * grain) * Math.min(1, 0.34 + h)
    colors.push(tone, tone * 0.96, tone * 0.85)
  }
  rock.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  rock.computeVertexNormals()
  return rock
}

// One small texture per face keeps the fine lettering together at distance.
function panel(root, width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = Math.round((512 * height) / width)
  const ctx = canvas.getContext('2d')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  draw(ctx, canvas.height)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  mesh(root, labelPanel, new T.MeshLambertMaterial({ map }), 0, 0, 0.031, width, height)
}

function dedication(ctx, h) {
  ctx.fillStyle = '#b69e8f'
  ctx.fillRect(0, 0, 512, h)
  ctx.fillStyle = '#382e29'
  const line = (text, y, size) => {
    ctx.font = 'bold ' + size + 'px Georgia, serif'
    ctx.fillText(text, 256, y * h, 482)
  }
  line('CHARLES E. PERRY', 0.105, 36)
  line('1937 – 1999', 0.19, 22)
  line('Beloved Husband, Father, Son, Brother', 0.267, 22)
  line('◎', 0.405, 66)
  line('FIU', 0.405, 15)
  line('Founding President of', 0.545, 23)
  line('FLORIDA INTERNATIONAL UNIVERSITY', 0.63, 23)
  line('1965 – 1975', 0.712, 22)
  line('His Vision, Wisdom, Energy', 0.827, 22)
  line('and Indomitable Spirit Endure', 0.909, 22)
}

// Each flower sits on a vertex of the same uneven hedge. Merge the
// petals and leaves into one draw, including in the overhead view.
function flowers(bed) {
  const border = group(bed)
  const foliage = new T.TorusGeometry(1.44, 0.46, 6, 36)
  foliage.rotateX(-Math.PI / 2)
  const p = foliage.attributes.position
  const bloom = new T.ConeGeometry(1, 1, 5, 1, true)
  // Lower the outer rim so each small corolla meets the foliage.
  bloom.translate(0, 0.35, 0)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i),
      y = p.getY(i)
    const height = 0.12 + 0.58 * y + 0.05 * Math.sin(21 * x + 17 * z)
    p.setY(i, height)
    if (y > 0.1 && i % 37 !== 36) {
      const flower = mesh(
        border,
        bloom,
        [0xd8abea, 0xfcebf7, 0xbb86d4][i % 3],
        x,
        height + 0.01,
        z,
        0.063,
        0.042,
        0.063,
      )
      flower.rotation.y = i
    }
  }
  foliage.computeVertexNormals()
  mesh(border, foliage, 0x405826, 0, 0, 0)
  const { position, color } = combine(border).geometry.attributes
  // Vary the leaf highlights without adding another texture or draw.
  for (let i = position.count - foliage.index.count; i < position.count; i++) {
    const light =
      0.35 + position.getY(i) * 2.5 + 0.65 * Math.sin(31 * position.getX(i) + 17 * position.getZ(i))
    color.setXYZ(i, 0.063 * light, 0.108 * light, 0.019 * light)
  }
}

export function perryMemorial(root, plant) {
  const bed = group(root, 1234, 0, 699.2)
  cyl(bed, 0x98918a, 0, 0.036, 0, 2.25, 0.072)
  cyl(bed, 0x513d2a, 0, 0.078, 0, 1.9, 0.045)
  const stone = group(bed, 0, 0.19, 0)
  stone.rotation.y = Math.PI - 0.49
  box(stone, 0xd4c9b4, 0, -0.054, 0, 1.67, 0.108, 1.52)
  const rock = mesh(
    stone,
    limestone(),
    new T.MeshLambertMaterial({ vertexColors: true, map: shellTexture() }),
    0,
    0,
    0,
  )
  rock.name = 'Charles E. Perry memorial'
  rock.userData.barriers = [[1234, 699.2, 1.18, stone.rotation.y, 0, 1.43, 1.02]]
  const plaque = group(stone, 0.035, 0.9, 0.47)
  plaque.rotation.x = -Math.atan(0.8)
  box(plaque, 0x423c36, 0, 0, 0, 0.55, 0.425, 0.06)
  panel(plaque, 0.523, 0.398, dedication)
  flowers(bed)
  const spot = group(bed, 1.02, 0.19, -1.77)
  spot.rotation.y = -0.52
  spot.rotation.x = -0.46
  box(spot, 0x493e38, 0, 0, 0, 0.24, 0.18, 0.18)
  box(spot, 0xefe0bc, 0, 0, 0.095, 0.19, 0.13, 0.014)
  for (let i = 0; i < 16; i++) plant(2, 1226 + i * 1.14, 706.45, 0.85 + 0.09 * Math.sin(i))
  for (const [x, z, h] of [
    [1231.5, 705, 9],
    [1232.7, 704.8, 10.2],
    [1229, 704.4, 8.3],
  ])
    plant(0, x, z, h)
  const sign = group(root, 1232.45, 0.84, 695.5)
  sign.rotation.y = Math.PI - 1.05
  for (const x of [-0.81, 0.81]) box(sign, 0x132e55, x, -0.47, 0, 0.065, 0.74, 0.06)
  box(sign, 0xe3b759, 0, 0, -0.03, 1.91, 1.08, 0.115)
  panel(sign, 1.88, 1.04, (ctx, h) => {
    ctx.fillStyle = '#d8ac51'
    ctx.fillRect(0, 0, 512, h)
    ctx.fillStyle = '#132e55'
    ctx.fillRect(0, 56, 512, h - 56)
    ctx.font = '900 51px Georgia, serif'
    ctx.fillText('FIU', 256, 31)
    ctx.fillStyle = '#fffaf0'
    ctx.font = 'bold 36px Georgia, serif'
    ctx.fillText('Charles E. Perry', 256, 136)
    ctx.fillText('Primera Casa', 256, 189)
  })
}

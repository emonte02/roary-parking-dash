import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mesh } from '../../art.js'

// Two diagonal petals meet at the center of each block. The deep reveals
// read as a dark square from the road and separate into masonry on foot.
function lattice(ctx, size, step) {
  ctx.fillStyle = '#373536'
  ctx.fillRect(0, 0, size, size)
  ctx.lineWidth = step * 0.095
  ctx.strokeStyle = '#c8b798'
  ctx.beginPath()
  for (let y = step / 2; y < size; y += step) {
    for (let x = step / 2; x < size; x += step) {
      ctx.save()
      ctx.translate(x, y)
      const h = step / 2
      ctx.rect(-h, -h, step, step)
      for (let i = 0; i < 4; i++) {
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(0, -h, h, -h)
        ctx.quadraticCurveTo(h, 0, 0, 0)
        ctx.rotate(Math.PI / 2)
      }
      ctx.restore()
    }
  }
  ctx.stroke()
}

function material(checker) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = checker ? 512 : 128
  const ctx = canvas.getContext('2d')
  if (!checker) lattice(ctx, 128, 32)
  else {
    // Four staggered columns per bay. Only alternate half-storey openings
    // are unfilled, with a pair of horizontal rails set inside them.
    ctx.fillStyle = '#e6d9c7'
    ctx.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 3; i++) {
        const x = 29 + j * 128
        const y = 17 + 171 * i + (j % 2) * 85
        ctx.fillStyle = '#ae9980'
        ctx.fillRect(x - 2, y - 2, 74, 64)
        ctx.fillStyle = '#f6e4c8'
        ctx.fillRect(x - 1, y + 60, 73, 3)
        ctx.save()
        ctx.translate(x, y)
        if (j % 2 === 1 && i === 1) {
          ctx.fillStyle = '#252527'
          ctx.fillRect(0, 0, 70, 60)
          ctx.fillStyle = '#8b877f'
          for (const v of [40, 49]) ctx.fillRect(0, v, 70, 2)
        } else {
          ctx.scale(1, 0.86)
          lattice(ctx, 70, 35)
        }
        ctx.restore()
        ctx.fillStyle = '#30242055'
        ctx.fillRect(x, y, 70, 5)
        ctx.fillRect(x, y + 5, 4, 55)
      }
    }
    ctx.fillStyle = '#ab957580'
    for (const x of [0, 256]) ctx.fillRect(x, 0, 1.5, 512)
    for (const y of [85, 256, 427]) ctx.fillRect(0, y, 512, 1.6)
  }
  const map = new T.CanvasTexture(canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshLambertMaterial({ map })
}

// Group UV-scaled faces into one draw for each pattern, including the
// different widths on the short stair returns.
export function screens(root) {
  const field = [],
    grilles = []
  function add(list, x, y, z, angle, w, h, u, v) {
    const geo = new T.PlaneGeometry(w, h)
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, uv.getY(i) * v)
    list.push(geo.rotateY(angle).translate(x, y, z))
  }
  return {
    field(wall) {
      const { x, z, angle, length, bays } = wall
      const w = length - 0.72
      add(
        field,
        x + (Math.cos(angle) * length) / 2,
        6.86,
        z - (Math.sin(angle) * length) / 2,
        angle,
        w,
        6.34,
        bays,
        1,
      )
    },
    grille(x, y, z, angle, w, h) {
      add(grilles, x, y, z, angle, w, h, w / 1.76, h / 1.76)
    },
    finish() {
      for (const list of [field, grilles])
        mesh(root, mergeGeometries(list), material(list === field), 0, 0, 0).userData.staticPanels = true
    },
  }
}

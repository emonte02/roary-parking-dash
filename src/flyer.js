import * as T from 'three'
import { group, roary } from './art.js'
import { groundBlend } from './flight.js'

function capeFabric() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const c = canvas.getContext('2d')
  const blue = c.createLinearGradient(0, 0, 0, 512)
  blue.addColorStop(0, '#073278')
  blue.addColorStop(0.6, '#095ee7')
  blue.addColorStop(1, '#082c77')
  c.fillStyle = blue
  c.fillRect(0, 0, 512, 512)
  c.strokeStyle = '#ffcd35'
  c.lineWidth = 16
  c.strokeRect(8, -16, 496, 520)
  c.lineWidth = 5
  c.strokeRect(28, -16, 456, 496)
  c.textAlign = 'center'
  c.font = 'bold 220px Georgia, serif'
  c.fillStyle = '#041c4a'
  c.fillText('FIU', 256, 364, 382)
  c.fillStyle = '#ffdb54'
  c.fillText('FIU', 256, 351, 382)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshPhongMaterial({ map, side: T.DoubleSide, shininess: 12, specular: 0x303962 })
}

// The flight pose pivots at the shoulders. Keep the walking rig and the
// driver independent, including when restarting a race after a flight.
export function createFlyer(scene) {
  const root = group(scene)
  const torso = group(root)
  const mascot = group(torso, 0, -1)
  roary(mascot, false)
  const cloth = new T.PlaneGeometry(1, 1, 14, 18)
  const { position, uv } = cloth.attributes
  position.setUsage(T.DynamicDrawUsage)
  const cape = new T.Mesh(cloth, capeFabric())
  cape.frustumCulled = false
  root.add(cape)
  function pose(s, scale) {
    root.visible = scale > 0
    if (!root.visible) return
    const { point, t, bank, glide } = s
    const low = groundBlend(point)
    root.position.copy(point)
    // Flight pivots at the shoulders. At street level keep the shoes and
    // trailing cloth clear of the paving and tuck in for narrow entrances.
    root.position.y += 1.17 * low + (0.085 - 0.055 * low) * Math.sin(t * 2.8) * scale
    root.scale.setScalar(scale)
    root.rotation.set(0, point.angle, bank * (0.38 - 0.26 * low), 'YXZ')
    torso.rotation.x = 0.46 + 0.52 * glide + 0.18 * low * (1 - glide)
    for (const [i, side] of [-1, 1].entries()) {
      const spread = 1.3 + 0.4 * glide + 0.055 * Math.sin(3 * t)
      mascot.arms[i].rotation.set(-0.45, 0, side * spread * (1 - 0.75 * low))
      mascot.legs[i].rotation.x = 0.28 + side * (0.22 + 0.08 * Math.sin(3 * t))
    }
    // Pin the collar. Let travelling ripples grow towards the flared
    // hem and sweep it outwards as Roary banks into a turn.
    for (let i = 0; i < position.count; i++) {
      const u = 1 - 2 * uv.getX(i),
        v = 1 - uv.getY(i)
      const wave = Math.sin(t * (6 + 3 * glide) - 7 * v + 1.3 * u)
      const folds = 0.05 * Math.cos(8 * u + v * 2) - 0.14 * u * u
      const x = u * (0.32 + (0.42 - 0.23 * low) * Math.sqrt(v)) + bank * (0.38 - 0.3 * low) * v * v
      const y = 0.25 + 0.27 * glide + folds + v * (0.1 * wave - v * (0.69 - 0.37 * glide))
      const z = -0.18 - v * (1.55 + 0.26 * glide + 0.09 * Math.cos(u * 6))
      position.setXYZ(i, x, y, z)
    }
    position.needsUpdate = true
    cloth.computeVertexNormals()
  }
  return { root, pose }
}

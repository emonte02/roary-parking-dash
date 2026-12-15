import { CanvasTexture, DoubleSide, MeshBasicMaterial, RepeatWrapping } from 'three'
import { box } from '../../art.js'
import { surfaces } from './surfaces.js'

let net
function weave() {
  if (net) return net
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')
  g.fillStyle = '#182735'
  g.fillRect(0, 0, 1.3, 32)
  g.fillRect(0, 0, 32, 1.3)
  const map = new CanvasTexture(c)
  map.wrapS = map.wrapT = RepeatWrapping
  net = new MeshBasicMaterial({ map, side: DoubleSide, transparent: true, depthWrite: false, opacity: 0.64 })
  return net
}

export function screens(root, detail) {
  const sheet = surfaces()
  const points = [
    [428.47, 789, 6.4],
    [428.47, 809, 7.9],
    [428.47, 819.6, 9.3],
    [439.4, 830.53, 9.3],
    [450, 830.53, 7.9],
    [470, 830.53, 6.4],
  ]
  for (const [i, [x, z, y]] of points.entries()) {
    box(root, 0x758085, x, (y + 2.41) / 2, z, 0.092, y - 2.41, 0.092)
    if (!i) continue
    const [a, b, h] = points[i - 1]
    const p = (t, k) => [a + (x - a) * t, h + (y - h) * t - 0.78 * t * (1 - t) + k, b + (z - b) * t]
    const length = Math.hypot(x - a, z - b)
    for (let j = 0; j < 4; j++) {
      const l = j / 4,
        r = (j + 1) / 4
      const u = p(l, 0),
        v = p(r, 0)
      detail.quad(0x566270, u, v, p(r, 0.047), p(l, 0.047))
      sheet.quad(0xffffff, [u[0], 2.46, u[2]], [v[0], 2.46, v[2]], v, u, [
        l * length * 6,
        0,
        r * length * 6,
        (h + y - 4.92) * 3,
      ])
    }
  }
  sheet.quad(0xffffff, [477, 0.2, 834], [482, 0.2, 834], [482, 2.8, 834], [477, 2.8, 834], [0, 0, 30, 16])
  sheet.install(root, weave(), [437, 820, 133])
}

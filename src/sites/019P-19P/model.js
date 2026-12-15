import { terrace } from './terrace.js'
import { apron, deck, fence, poolWater } from './plan.js'
import { distance, frame, mix, panels, screen } from './panels.js'
import { basin } from './basin.js'
import { pavilion } from './pavilion.js'

function perimeter(s, d) {
  for (let i = 1; i < fence.length; i++) {
    const a = fence[i - 1],
      b = fence[i]
    const count = Math.ceil(distance(a, b) / 2.5)
    const f = frame(a, b)
    for (let j = 0; j < count; j++) {
      const p = mix(a, b, j / count),
        q = mix(a, b, (j + 1) / count)
      s.wall(0xffffff, p, q, 0.06, 1.52, screen)
      const t = distance(a, p)
      d.wall(0x1f3039, f(t - 0.04), f(t + 0.04), 0, 1.6)
    }
    s.barrier(a, b, 0, 1.55)
  }
}

export function pantherPool(root, plant) {
  const s = panels(),
    d = panels()
  s.flat(0xe2d6c4, deck, 0.067, poolWater)
  s.flat(0xdbcdbc, apron, 0.06)
  basin(root, s, d)
  pavilion(s, d, plant)
  perimeter(s, d)
  terrace(s, d, plant)
  s.install(root)
  d.install(root, 85)
}

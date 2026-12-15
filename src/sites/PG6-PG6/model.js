import { box } from '../../art.js'
import { garageFacade } from '../../garage-facades.js'
import { perimeter } from '../../garage-art.js'
import { top } from './plan.js'

export function front(base, shell, g, accent) {
  perimeter(base, shell, g, accent)
}
export function upper(roof, g, rise, accent) {
  const { w, h } = g
  const H = top - rise,
    pitch = H / 5
  box(roof, accent, 0, 0.26, 0, w, 0.52, h)
  for (let j = 0; j < 5; j++) {
    box(roof, j < 2 ? accent : 0xe7e2d9, 0, pitch - 0.38 + j * pitch, 0, w, 1.35, h)
    box(roof, 0x233247, 0, (pitch - 0.98) / 2 + j * pitch, 0, w - 1.48, pitch - 1.15, h - 1.48)
  }
  box(roof, 0x525862, 0, H + 0.28, 0, w - 0.35, 0.22, h - 0.35)
  garageFacade(roof, g, H, rise)
  return H + 0.424
}

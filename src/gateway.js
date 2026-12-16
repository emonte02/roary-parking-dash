import { mainEntrance } from './sites/GATE-GATE/model.js'
import { eastEntrance } from './sites/EAST-EAST/model.js'
import { batch, box, cyl, group, label, navy, white } from './art.js'
import { glazing } from './materials.js'
import { northGate, bridgePiers } from './streets.js'

// SW 112th Avenue and the PG6 footbridge, in ground metres from the
// northwest corner of the aerial. Keep overhead spans separate for cutaways.
export function gateways(scene, grounds, plant) {
  const { x: gateX, z: gateZ } = northGate
  const gate = group(scene)
  const bridge = group(scene, 1157, 0, 216)
  mainEntrance(grounds, gate, plant)
  eastEntrance(grounds, plant)

  // PG6's elevated pedestrian connection has open steel rails, silver
  // cross-bracing and an elevator beside the south landing.
  box(bridge, 0x9da4a7, 0, 6.83, 0, 4.46, 0.51, 49)
  for (const s of [-1, 1]) {
    const x = s * 2.15
    box(bridge, navy, x, 6.57, 0, 0.23, 0.72, 49)
    for (const y of [7.23, 8, 8.78]) box(bridge, 0xc1c6c9, x, y, 0, 0.16, 0.14, 49)
    for (let i = -12; i <= 12; i++) {
      box(bridge, 0xc8d0ce, x, 7.91, i * 2, 0.12, 1.88, 0.13)
      if (i < 12)
        box(bridge, 0x8b969c, x, 7.97, 2 * i + 1, 0.08, 0.075, 2.48).rotation.x = (i % 2 ? -1 : 1) * 0.63
    }
    label(bridge, 'FIU', s * 2.33, 7.61, 0, 4.62, 1.94, (s * Math.PI) / 2, '#092342', '#ffcf20')
  }
  for (const [x, z] of bridgePiers) cyl(grounds, white, x, 3.35, z, 0.51, 6.65)
  box(grounds, white, 1157, 6.62, 242, 5.8, 13.28, 5.82)
  box(grounds, glazing, 1157, 6.5, 238.9, 4.52, 12.8, 0.42)
  for (let i = 0; i < 5; i++) box(grounds, white, 1157, i * 2.91 + 1.11, 238.59, 4.76, 0.12, 0.21)
  box(grounds, 0x477737, 1153.91, 6.21, 242, 0.59, 12.4, 5.5)
  box(grounds, white, 1157, 13.41, 242, 6.65, 0.36, 6.65)
  batch(bridge)
  // The low chase camera fits beneath both spans. Cut away the elevated
  // geometry only when the sight line to the player passes through it.
  return (cam, p) => {
    function blocked(y, x, z, w, d) {
      if (cam.y < y || p.y > y) return false
      const t = (y - 1) / (cam.y - 1)
      return Math.abs(p.x + (cam.x - p.x) * t - x) < w && Math.abs(p.z + (cam.z - p.z) * t - z) < d
    }
    gate.visible = !(blocked(6, gateX, gateZ, 16, 5) || blocked(10, gateX, gateZ, 16, 5))
    bridge.visible = !blocked(7.35, 1157, 216, 5, 27)
  }
}

import { mainEntrance } from './sites/GATE-GATE/model.js'
import { eastEntrance } from './sites/EAST-EAST/model.js'
import { roundabout } from './sites/SW16-SW16/model.js'
import { group } from './art.js'
import { techBridge } from './sites/PG6-PG6/bridge.js'
import { northGate } from './streets.js'

// SW 112th Avenue and the PG6 footbridge, in ground metres from the
// northwest corner of the aerial. Only the entrance gate needs a cutaway.
export function gateways(scene, grounds, plant) {
  const { x: gateX, z: gateZ } = northGate
  const gate = group(scene)
  mainEntrance(grounds, gate, plant)
  eastEntrance(grounds, plant)
  roundabout(grounds, plant)

  techBridge(grounds, plant)

  return (cam, p) => {
    function blocked(y, x, z, w, d) {
      if (cam.y < y || p.y > y) return false
      const t = (y - 1) / (cam.y - 1)
      return Math.abs(p.x + (cam.x - p.x) * t - x) < w && Math.abs(p.z + (cam.z - p.z) * t - z) < d
    }
    gate.visible = !(blocked(6, gateX, gateZ, 16, 5) || blocked(10, gateX, gateZ, 16, 5))
  }
}

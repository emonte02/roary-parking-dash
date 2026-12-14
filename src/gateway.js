import * as T from 'three'
import { batch, box, cyl, group, label, mesh, navy, white, yellow } from './art.js'
import { glazing } from './materials.js'
import { northGate, bridgePiers } from './streets.js'

// SW 112th Avenue and the PG6 footbridge, in ground metres from the
// northwest corner of the aerial. Keep overhead spans separate for cutaways.
export function gateways(scene, grounds, plant) {
  const stone = 0xf1d09f
  const { x: gateX, z: gateZ, piers } = northGate
  const gate = group(scene, gateX, 0, gateZ)
  const bridge = group(scene, 1157, 0, 216)
  const profile = new T.Shape()
  profile.moveTo(-14.9, 12)
  profile.lineTo(-14.9, 4.4)
  for (const dx of [-7, 7]) {
    profile.lineTo(dx - 6.2, 4.4)
    profile.bezierCurveTo(dx - 6.2, 11.55, dx + 6.2, 11.55, dx + 6.2, 4.4)
  }
  profile.lineTo(14.9, 4.4)
  profile.lineTo(14.9, 12)
  profile.closePath()
  const arch = new T.ExtrudeGeometry(profile, {
    depth: 1.96,
    bevelEnabled: true,
    bevelSegments: 2,
    bevelSize: 0.065,
    bevelThickness: 0.085,
  })
  mesh(gate, arch, stone, 0, 0, -0.98)
  for (const dx of piers) {
    box(grounds, stone, gateX + dx, 2.2, gateZ, 1.68, 4.42, 2.09)
    box(grounds, 0xd4ac7a, gateX + dx, 0.52, gateZ, 2.06, 1.04, 2.36)
    box(gate, white, dx, 4.5, 0, 1.96, 0.23, 2.32)
  }
  box(gate, white, 0, 12.15, 0, 30.5, 0.34, 2.4)
  box(gate, 0xd7ae7e, 0, 11.8, 0, 30.2, 0.18, 2.15)
  for (const sign of [-1, 1]) {
    label(
      gate,
      'Florida International University',
      0,
      10.71,
      sign * 1.13,
      26.3,
      1.92,
      sign < 0 ? Math.PI : 0,
      null,
      '#162d49',
    )
    for (let j = 0; j < 7; j++) {
      const x = gateX + sign * (16.61 + 4.12 * j),
        z = gateZ - 0.25 - 0.247 * j * j
      const bay = group(grounds, x, 0, z)
      bay.rotation.y = sign * Math.atan(0.12 * j)
      box(bay, stone, 0, 3.35, 0, 4.36, 6.7, 1.88)
      box(bay, white, 0, 6.75, 0, 4.4, 0.27, 2.14)
      box(bay, 0xe2bc8e, 2.04 * sign, 3.35, 0, 0.51, 6.92, 2.22)
      plant(0, x, z - 6.2, 12 + (j % 3))
      plant(1, x, z + 9, 10 + (j % 4))
      for (let k = -1; k <= 1; k++) plant(j % 3 === 1 ? 3 : 2, x + k * 1.4, z - 2.94, 1.7)
    }
  }
  for (let j = 0; j < 9; j++)
    for (const s of [-1, 1]) {
      const z = 125 + 10 * j,
        x = 941 + s * (14.7 + Math.max(0, j - 2) * 1.74)
      plant(0, x, z, 12 + (j % 4))
      plant(1, x + s * 8, z, 14 + (j % 3))
    }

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
    label(bridge, 'FIU', s * 2.33, 7.61, 0, 4.62, 1.94, (s * Math.PI) / 2, '#092342', '#ffcf20', 'Georgia')
  }
  for (const [x, z] of bridgePiers) cyl(grounds, white, x, 3.35, z, 0.51, 6.65)
  box(grounds, white, 1157, 6.62, 242, 5.8, 13.28, 5.82)
  box(grounds, glazing, 1157, 6.5, 238.9, 4.52, 12.8, 0.42)
  for (let i = 0; i < 5; i++) box(grounds, white, 1157, i * 2.91 + 1.11, 238.59, 4.76, 0.12, 0.21)
  box(grounds, 0x477737, 1153.91, 6.21, 242, 0.59, 12.4, 5.5)
  box(grounds, white, 1157, 13.41, 242, 6.65, 0.36, 6.65)
  batch(gate)
  batch(bridge)
  // The low chase camera fits beneath both spans. Cut away the elevated
  // geometry only when the sight line to the player passes through it.
  return (cam, p) => {
    function blocked(y, x, z, w, d) {
      if (cam.y < y) return false
      const t = (y - 1) / (cam.y - 1)
      return Math.abs(p.x + (cam.x - p.x) * t - x) < w && Math.abs(p.z + (cam.z - p.z) * t - z) < d
    }
    gate.visible = !(blocked(6, gateX, gateZ, 16, 5) || blocked(10, gateX, gateZ, 16, 5))
    bridge.visible = !blocked(7.35, 1157, 216, 5, 27)
  }
}

export function techStation(roof, w, h, H) {
  // The two-storey blue podium and recessed shopfronts distinguish Tech
  // Station from the stucco arcades on the south side of campus.
  for (const side of [-1, 1]) {
    const front = group(roof, 0, 0, side * (h / 2 + 0.86))
    if (side < 0) front.rotation.y = Math.PI
    box(front, glazing, 0, 2.11, 0, w - 4, 4.21, 0.54)
    for (let k = -6; k <= 6; k++) {
      box(front, white, k * 8, 2.16, 1.82, 0.61, 4.32, 0.62)
      box(front, 0xc9cecc, k * 8 + 1.86, 2, 0.32, 0.17, 4, 0.12)
    }
    box(front, white, 0, 4.47, 1, w, 0.42, 3.72)
    for (let j = 0; j < 4; j++) {
      const finish = j < 2 ? 0x1b4368 : 0xeee9da
      box(front, finish, 0, 5.41 + 4.11 * j, 0, w, 1.92, 0.67)
      for (let k = -5; k <= 5; k++) {
        box(front, finish, 9.32 * k, 7.07 + 4.11 * j, 0, 1.15, 2.28, 0.67)
        box(front, j < 2 ? glazing : 0x3a4249, 9.32 * k + 4.64, 7.45 + j * 4.11, 0.07, 8.18, 1.98, 0.23)
      }
    }
    box(front, white, 0, H, 0, w + 0.8, 0.49, 1)
    for (const s of [-1, 1]) {
      const stair = group(front, s * (w / 2 - 5.42), 0, 0.36)
      box(stair, 0xe8e4db, 0, H / 2, 0, 10.88, H + 1.2, 4.75)
      box(stair, 0x234764, 0, 7.92, 2.42, 10.9, 7.74, 0.43)
      for (let j = 0; j < 6; j++)
        for (let k = -1; k <= 1; k++) box(stair, glazing, k * 3.04, 1.95 + j * 3.46, 2.72, 1.88, 2.5, 0.28)
      box(stair, white, 0, H + 0.66, 0, 11.41, 0.4, 5.26)
    }
    label(front, 'PG6   •   TECH STATION', 0, 5.63, 1.12, 24, 2.05, 0, '#092756', '#fff8e8')
    box(front, yellow, 0, 4.67, 1.09, 24, 0.13, 0.18)
  }
}

import { market } from './sites/PG5-PG5/model.js'
import { link } from './sites/044-ACC/plan.js'
import { box, group, label, navy, white, yellow } from './art.js'

// Market Station wraps the shared playable deck and the clinic bridge.
const half = Math.PI / 2
const concrete = 0xb8b9b5
const trim = 0xece5d5
export function garageFacade(roof, g, H) {
  const { w, h } = g
  for (const s of [-1, 1]) {
    for (const end of [true, false]) {
      const p = group(roof, end ? 0 : (s * w) / 2, 0, end ? (s * h) / 2 : 0)
      p.rotation.y = end ? (s < 0 ? Math.PI : 0) : (s * Math.PI) / 2
      market(p, end ? w : h, H, end, s, g)
    }
  }
}

export function upper(roof, g, rise, accent) {
  const { w, h } = g
  const floors = 5,
    // County BuildingModel3D 299712 separates the 78 ft roof deck
    // from the 93 ft caps. Keep the L2 approach at the clinic datum.
    H = 19.57,
    pitch = H / floors
  // In PG5 the open bridge reaches L2 through the north panel.
  // Recess the core only at the door and leave a 3 m clear opening.
  const portal = (finish, y, thickness, inset = 0) => {
    for (const [l, r] of [
      [g.left + inset, link.x - link.width / 2],
      [link.x + link.width / 2, g.right - inset],
    ])
      box(roof, finish, (l + r) / 2 - g.cx, y, 0, r - l, thickness, h - 2 * inset)
    box(roof, finish, link.x - g.cx, y, 2, link.width, thickness, h - 4 - 2 * inset)
  }
  portal(accent, 0.26, 0.52)
  box(roof, accent, link.x - g.cx, 0.19, 2 - h / 2, link.width, 0.38, 4)
  box(roof, accent, link.x - g.cx, (pitch + 3.68) / 2, 2 - h / 2, link.width, pitch - 3.09, 4)
  for (let j = 0; j < floors; j++) {
    if (j === 0) {
      portal(accent, pitch - 0.38, 1.35)
      portal(0x233247, (pitch - 0.98) / 2, pitch - 1.15, 0.74)
    } else {
      box(roof, j < 2 ? accent : 0xe7e2d9, 0, pitch - 0.38 + j * pitch, 0, w, 1.35, h)
      box(roof, 0x233247, 0, (pitch - 0.98) / 2 + j * pitch, 0, w - 1.48, pitch - 1.15, h - 1.48)
    }
  }
  box(roof, 0x525862, 0, H + 0.28, 0, w - 0.35, 0.22, h - 0.35)
  garageFacade(roof, g, H)
  return H + 0.424
}
// The low wall stays in view during the cutaway. The fascia, columns and all
// higher stories sit on the same solid spans, never across a vehicle portal.
export function front(base, shell, g, accent) {
  for (const [face, x, z, angle, length, sign] of [
    ['S', g.cx, g.bottom, 0, g.w, 1],
    ['N', g.cx, g.top, Math.PI, g.w, -1],
    ['W', g.left, g.cz, -half, g.h, 1],
    ['E', g.right, g.cz, half, g.h, -1],
  ]) {
    const wall = group(base, x, 0, z),
      front = group(shell, x, 0, z)
    wall.rotation.y = front.rotation.y = angle
    function span(a, b) {
      const w = b - a,
        center = (a + b) / 2
      if (w <= 0) return
      box(wall, concrete, center, 0.53, -0.18, w, 1.06, 0.46)
      box(wall, trim, center, 1.06, -0.18, w, 0.13, 0.53)
      box(front, accent, center, 0.64, 0.068, w, 0.32, 0.05)
      box(front, 0x334352, center, 2.48, -0.29, w, 2.78, 0.32)
      const n = Math.ceil(w / 6.8)
      for (let j = 0; j <= n; j++) {
        const u = a + 0.32 + ((w - 0.64) * j) / n
        box(front, trim, u, 1.97, -0.04, 0.63, 3.94, 0.78)
      }
    }
    const coordinate = (gate) => sign * (gate.at - (gate.dx ? z : x))
    let start = -length / 2
    for (const gate of g.gates.filter((t) => t.face === face).sort((a, b) => coordinate(a) - coordinate(b))) {
      const w = gate.width,
        u = coordinate(gate)
      span(start, u - w / 2)
      start = u + w / 2
      const exit = gate.flow === 'out',
        ramp = gate.flow === 'ramp'
      const text = exit ? 'EXIT ONLY' : ramp ? '↑  PARKING  L2' : 'THRU'
      const color = exit ? 0xbf3b35 : ramp ? yellow : 0x00b686
      const door = group(front, u, 0, 0)
      if (ramp) {
        // Market Station has a round arch springing just above grade.
        const spring = 0.65
        const radius = w / 2 + 1.12
        const height = radius
        box(door, 0xece1ca, 0, 5.04, 1.04, w + 1.86, 1.52, 0.42)
        for (let j = 0; j <= 28; j++) {
          const a = (j * Math.PI) / 28
          const length = (Math.hypot(radius * Math.cos(a), height * Math.sin(a)) * Math.PI) / 28
          box(
            door,
            0xf3e8ce,
            radius * Math.sin(a - Math.PI / 2),
            spring + height * Math.sin(a),
            1.18,
            length + 0.16,
            0.58,
            0.57,
          ).rotation.z = Math.atan2(height * Math.cos(a), radius * Math.sin(a))
        }
        for (const side of [-1, 1])
          box(door, 0xe8dcc3, side * radius, spring / 2, 1.18, 0.58, spring + 0.07, 0.57)
      }
      for (const s of [-1, 1]) {
        const post = s * (w / 2 + 0.36)
        box(door, navy, post, 2.15, 0.23, 0.72, 4.3, 0.86)
        box(door, color, post, 1.59, 0.68, 0.71, 2.67, 0.055)
        for (let j = 0; j < 3; j++)
          box(door, navy, post, 0.58 + j * 0.51, 0.72, 0.69, 0.22, 0.055).rotation.z = s * 0.36
      }
      box(door, navy, 0, 4.21, 0.45, w + 1.44, 1.52, 1.85)
      box(door, color, 0, 4.99, 0.45, w + 1.5, 0.12, 1.96)
      box(door, white, 0, 3.51, 1.39, w + 0.08, 0.087, 0.06)
      label(
        door,
        g.name + '   ' + text,
        0,
        4.26,
        ramp ? 1.52 : 1.39,
        ramp ? w - 1.15 : w + 0.66,
        1.26,
        0,
        exit ? '#ac3028' : '#092756',
        ramp ? '#ffda45' : '#ffffff',
      )
      // In the local frame the driveway points toward -Z.
      const apron = group(wall, u, 0, 0)
      for (const s of [-1, 1]) {
        box(apron, white, s * (w / 2 - 0.32), 0.092, 1.2, 0.12, 0.02, 6.3)
      }
      const two = gate.width > 7
      if (gate.split) box(apron, white, -w / 6, 0.093, 1.1, 0.14, 0.022, 6.6)
      if (two) box(apron, yellow, gate.split ? w / 6 : 0, 0.093, 1.1, 0.14, 0.022, 6.6)
      for (const lane of gate.split ? [-1, 0, 1] : two ? [-1, 1] : [exit ? -1 : 1]) {
        const dir = lane || -1
        const arrow = group(apron, gate.split ? lane * gate.offset : two ? (lane * w) / 4 : 0, 0.099, 2.49)
        if (dir < 0) arrow.rotation.y = Math.PI
        box(arrow, white, 0, 0, 0.05, 0.27, 0.022, 2.35)
        for (const side of [-1, 1])
          box(arrow, white, side * 0.34, 0, -0.67, 0.26, 0.022, 1.31).rotation.y = side * 0.65
      }
    }
    span(start, length / 2)
  }
}

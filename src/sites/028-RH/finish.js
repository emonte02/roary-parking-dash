import { Color, Group, InstancedMesh, LOD, Matrix4, Vector3 } from 'three'
import { labelPanel } from '../../art.js'
import { masonry } from '../../materials.js'
import { axis, east, front, porch, terrace, west } from './plan.js'

const trim = 0xf4ebda,
  frame = 0xd0d3ce,
  shadow = 0x857564,
  glass = 0x384951,
  limestone = 0xcab9a4

// Instance flat trim and paving in the same form as campus signage.
// This lets the game's four-metre visibility cells discard pieces behind
// the player, especially at the two ends of the colonnade.
const material = masonry()
export function surfaces() {
  const faces = []
  function quad(tint, a, b, c, d) {
    const p = new Vector3(...a)
    const across = new Vector3(...b).sub(p)
    const up = new Vector3(...d).sub(p)
    const normal = new Vector3().crossVectors(across, up).normalize()
    const matrix = new Matrix4().makeBasis(across, up, normal)
    matrix.setPosition(p.lerp(new Vector3(...c), 0.5))
    faces.push([tint, matrix])
  }
  function slab(tint, x, z, u, v, y) {
    quad(tint, [x, y, v], [u, y, v], [u, y, z], [x, y, z])
  }
  function install(root, center, range) {
    const m = new InstancedMesh(labelPanel, material, faces.length)
    const color = new Color()
    faces.forEach(([tint, matrix], i) => {
      m.setMatrixAt(i, matrix)
      m.setColorAt(i, color.setHex(tint))
    })
    if (!center) return root.add(m)
    const lod = new LOD()
    lod.position.set(...center)
    m.position.copy(lod.position).negate()
    // Switch the group, not the mesh. LOD.update would otherwise turn
    // a fully culled batch visible again in the same frame.
    lod.addLevel(new Group().add(m), 0)
    lod.addLevel(new Group(), range, 0.06)
    root.add(lod)
  }
  return { quad, slab, install }
}

// In wall coordinates u runs to the right as seen from outside. All
// reveals open away from the opaque core, including the glazed doors.
function elevation(base, detail, x, z, dx = 1, dz = 0) {
  const at = (u, y, d) => [x + dx * u - dz * d, y, z + dz * u + dx * d]
  function panel(s, tint, l, r, b, t, d) {
    s.quad(tint, at(l, b, d), at(r, b, d), at(r, t, d), at(l, t, d))
  }
  function reveal(l, r, b, t, depth, a = 0.028) {
    detail.quad(limestone, at(l, b, depth), at(l, b, a), at(l, t, a), at(l, t, depth))
    detail.quad(shadow, at(r, b, a), at(r, b, depth), at(r, t, depth), at(r, t, a))
    detail.quad(trim, at(l, b, depth), at(r, b, depth), at(r, b, a), at(l, b, a))
    detail.quad(shadow, at(l, t, a), at(r, t, a), at(r, t, depth), at(l, t, depth))
  }
  function sash(u, b, w = 1.21, h = 2.02, deep = false) {
    const l = u - w / 2,
      r = u + w / 2,
      t = b + h
    panel(base, b > 5 ? 0x36444a : 0x81909b, l, r, b, t, 0.03)
    if (deep) {
      panel(detail, frame, l - 0.062, r + 0.062, b - 0.06, t + 0.06, 0.046)
      panel(detail, b > 5 ? 0x52606b : 0x8f989f, l + 0.03, r - 0.03, b + 0.03, t - 0.03, 0.055)
    }
    panel(detail, frame, u - 0.038, u + 0.038, b, t, 0.066)
    panel(detail, frame, l, r, t - 0.61, t - 0.536, 0.068)
    if (deep) {
      reveal(l - 0.06, r + 0.06, b - 0.07, t + 0.06, 0.18)
      panel(detail, limestone, l - 0.11, r + 0.11, b - 0.13, b - 0.07, 0.18)
    }
  }
  function door(u, b, w) {
    const l = u - w / 2,
      r = u + w / 2,
      t = b + 3.38
    panel(base, glass, l, r, b, t, 0.032)
    reveal(l, r, b, t, 0.22)
    panel(detail, 0x83929b, u - w * 0.19, u + w * 0.19, t - 0.96, t - 0.15, 0.071)
    for (const x of [u - w * 0.18, u + 0.04])
      panel(detail, 0x455461, x, x + w * 0.14, b + 0.12, t - 1.12, 0.071)
    for (const j of [-1, 0, 1])
      panel(detail, 0x302f2b, u + j * w * 0.21 - 0.045, u + j * w * 0.21 + 0.045, b, t - 1, 0.065)
    panel(detail, 0x302f2b, l, r, t - 1.06, t - 0.97, 0.067)
    for (const s of [-1, 1]) {
      const a = u + s * 0.106
      panel(detail, trim, a - 0.021, a + 0.021, b + 0.89, b + 1.44, 0.085)
      const v = u + s * w * 0.395
      panel(detail, 0x82969c, v - 0.18, v + 0.18, b + 0.42, t - 1.14, 0.07)
    }
  }
  return { panel, sash, door, reveal }
}

function entrance(root, base) {
  const fine = surfaces()
  const { panel, sash, door, reveal } = elevation(base, fine, axis, front)
  for (const side of [-1, 1]) {
    for (const offset of [4.32, 8.12, 11.92]) {
      const u = side * offset
      sash(u, 1.72, 1.16, 2, true)
      sash(u, 6.04, 1.16, 1.85, true)
    }
    // Pair of full-height pilasters behind the outside columns.
    const u = side * 9.8
    panel(base, 0xf5e5c9, u - 0.35, u + 0.35, 0.64, 8.22, 0.17)
    for (const sign of [-1, 1]) {
      const v = axis + u + sign * 0.35
      const a = sign > 0 ? front + 0.17 : front,
        b = sign > 0 ? front : front + 0.17
      fine.quad(limestone, [v, 0.64, a], [v, 0.64, b], [v, 8.22, b], [v, 8.22, a])
    }
  }
  sash(0, 6.04, 1.16, 1.85, true)
  panel(base, limestone, -13.73, 13.73, 5.84, 5.93, 0.07)
  for (const x of [-1.82, 1.29]) panel(base, trim, x, x + 0.53, 0.64, 4.02, 0.21)
  panel(base, trim, -1.82, 1.82, 4.02, 4.74, 0.21)
  door(0, 0.64, 2.58)
  reveal(-1.82, 1.82, 0.64, 4.74, 0.02, 0.21)
  panel(fine, limestone, -1.87, 1.87, 4.72, 4.81, 0.25)
  for (const x of [-1.52, 1.52]) {
    panel(fine, 0x584e43, x - 0.09, x + 0.09, 2.55, 3.09, 0.236)
    panel(fine, 0xffebbc, x - 0.047, x + 0.047, 2.62, 3.02, 0.245)
  }
  const line = elevation(base, fine, axis, porch).panel
  line(base, shadow, -13.85, 13.85, 8.89, 9.02, 0.03)
  line(base, limestone, -13.85, 13.85, 9.02, 9.39, 0.03)
  line(base, 0x867968, -13.85, 13.85, 9.33, 9.4, 0.055)
  fine.slab(shadow, west, front, east, front + 0.32, 0.655)
  // Warm reflected shadow where the wall meets the soffit.
  panel(fine, 0xc1ae95, -13.74, 13.74, 8.15, 8.22, 0.08)
  for (let i = 0; i < 4; i++) {
    const z = porch + 0.4 * i,
      y = 0.64 - 0.16 * i
    fine.slab(trim, axis - 2.62, z - 0.055, axis + 2.62, z, y + 0.007)
  }
  fine.install(root, [axis, 4, 686], 45)
}

function pavilion(root, base) {
  const fine = surfaces()
  const frontFace = elevation(base, fine, 1596.35, 683.35)
  for (const offset of [-4.18, 0, 4.18]) frontFace.sash(offset, 1.36, 1.15, 2.07, true)
  for (const y of [0.4, 4.41, 5.95]) {
    frontFace.panel(base, limestone, -6.7, 6.7, y, y + 0.15, 0.08)
    frontFace.panel(fine, trim, -6.7, 6.7, y + 0.15, y + 0.21, 0.085)
  }
  frontFace.panel(base, trim, -6.7, 6.7, 6.38, 6.55, 0.06)
  const link = elevation(base, fine, 1606.4, 682.95)
  link.panel(base, limestone, -3.35, 3.35, 5.8, 5.98, 0.05)
  elevation(base, fine, 1603.05, 679.7, 0, -1).door(0, 0.07, 1.4)
  elevation(base, fine, west, 679.7, 0, 1).door(0, 0.07, 1.72)
  const court = elevation(base, fine, 1596.35, 675.95, -1)
  for (const x of [-4.18, 0, 4.18]) court.sash(x, 1.36, 1.15, 2.07)
  fine.install(root, [1600, 3, 679], 31)
}

function gallery(root, base) {
  const fine = surfaces()
  for (const side of [-1, 1]) {
    const outer = elevation(base, fine, side === 1 ? east : west, 671.8, 0, -side)
    const inner = elevation(base, fine, axis + 5.95 * side, 668.2, 0, side)
    const end = elevation(base, fine, axis + 9.85 * side, 660, -1)
    // Sparse flank openings. Keep the west link clear below its belt.
    for (const y of [1.72, 6.16]) {
      for (const u of [-8.4, -3.1, 3.1, 8.4]) {
        if (side === 1 || y > 5 || u < 4) outer.sash(u, y)
      }
      for (const u of [-1.89, 1.89]) end.sash(u, y)
      for (const u of [-5.4, 0, 5.4]) inner.sash(u, y, 1.54)
    }
    outer.panel(base, limestone, -12, 12, 6, 6.12, 0.045)
    outer.panel(base, trim, -12, 12, 10.08, 10.35, 0.04)
    end.panel(base, trim, -3.9, 3.9, 10.08, 10.35, 0.04)
  }
  const north = elevation(base, fine, axis, terrace, -1)
  north.door(0, 0.07, 2.65)
  north.sash(0, 6.16)
  for (const u of [-3.9, 3.9]) {
    north.sash(u, 1.72, 1.5)
    north.sash(u, 6.16, 1.5)
  }
  fine.install(root, [axis, 4, 665], 24)
}

export function elevations(root, base) {
  entrance(root, base)
  gallery(root, base)
  pavilion(root, base)
}

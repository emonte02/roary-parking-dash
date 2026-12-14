// Distinct silhouettes and public entrances. Anchors use the survey frame in metres.
import * as T from 'three'
import { box, cyl, group, mesh, label, white, navy, yellow, oval } from './art.js'
import { glazing } from './materials.js'
import { clearForProp } from './route.js'

const steel = 0x829197,
  cream = 0xe8dfcb,
  pi = Math.PI
function stair(p, flights, run, rise) {
  for (let f = 0; f < flights; f++) {
    const sign = f % 2 ? -1 : 1,
      y = f * rise,
      z = 0.76 + sign * 0.36
    const tilt = Math.atan2(sign * rise, run)
    for (let i = 0; i < 11; i++)
      box(
        p,
        steel,
        sign * run * ((i + 0.5) / 11 - 0.5),
        y + (rise * (i + 1)) / 11,
        z,
        run / 11 + 0.025,
        0.11,
        1.28,
      )
    box(p, steel, sign * (run / 2 + 0.61), y + rise, 0.71, 1.24, 0.18, 2.02)
    for (const depth of [z - 0.64, z + 0.64]) {
      for (const dy of [0, 0.59, 1.06])
        box(p, steel, 0, y + dy + rise / 2, depth, Math.hypot(run, rise), dy ? 0.06 : 0.19, 0.08).rotation.z =
          tilt
      for (const j of [-0.5, 0, 0.5])
        box(p, steel, j * run * sign, y + rise * (j + 0.5) + 0.53, depth, 0.065, 1.06, 0.065)
    }
  }
}
function controlTower(p) {
  const t = group(p, 932, 0, 605)
  box(t, cream, 0, 6, 0, 8.82, 12, 9.87)
  box(t, white, 0, 12.08, 0, 9.55, 0.29, 10.56)
  box(t, 0x80949c, 0, 13.44, 0, 5.38, 2.72, 5.38)
  box(t, aluminum, 0, 15.02, 0, 6.02, 0.47, 6.02)
  for (let i = 0; i < 4; i++) {
    const side = group(t)
    side.rotation.y = (i * pi) / 2
    const edge = i % 2 ? 4.43 : 4.96
    for (const x of [-1.87, 1.87])
      for (let j = 0; j < 3; j++) {
        box(side, glazing, x, 2.7 + 3.48 * j, edge, 1.41, 1.58, 0.16)
        box(side, white, x, 1.91 + 3.48 * j, edge + 0.08, 1.72, 0.12, 0.27)
      }
    box(side, glazing, 0, 13.83, 2.77, 5.41, 1.67, 0.24)
    for (let j = -3; j <= 3; j++) {
      box(side, white, j * 0.89, 13.83, 2.9, 0.1, 1.77, 0.15)
      box(side, steel, (j * edge) / 3, 12.71, edge, 0.08, 1, 0.08)
    }
    for (const y of [12.67, 13.16]) box(side, steel, 0, y, edge, edge * 2, 0.07, 0.07)
  }
  const stairs = group(t, 0, 0, -5.35)
  stairs.rotation.y = pi
  stair(stairs, 6, 4.8, 2)
  cyl(t, steel, 1.4, 17.76, 1.6, 0.048, 5.73)
  label(t, 'VETERAN AND MILITARY AFFAIRS', -10.75, 4.34, 5.77, 10.2, 0.81)
}
function conservatory(p) {
  // Paired pitched glass ranges and the perpendicular lower propagation wing.
  for (const [x, z, w, d, angle] of [
    [1253.8, 248, 7.54, 20.75, 0],
    [1261, 248, 7.12, 20.75, 0],
    [1255, 272, 10.34, 29.2, 0],
    [1242, 265.45, 10.62, 16.5, pi / 2],
  ]) {
    const ridge = group(p, x, 5.64, z)
    ridge.rotation.y = angle
    const slope = 0.38
    for (const sign of [-1, 1]) {
      const pane = group(ridge, (sign * w) / 4, w * 0.25 * Math.tan(slope), 0)
      pane.rotation.z = -sign * slope
      const length = (w * 0.5) / Math.cos(slope)
      box(pane, glazing, 0, 0, 0, length, 0.13, d)
      for (let i = 0; i <= d; i += 1.54) box(pane, aluminum, 0, 0.12, i - d * 0.5, length + 0.05, 0.13, 0.085)
      for (let i = -1; i <= 1; i++) box(pane, steel, (i * length) / 3, 0.09, 0, 0.074, 0.12, d)
      const gable = mesh(
        ridge,
        new T.CircleGeometry(w * 0.5, 3, pi / 2),
        0x819a9d,
        0,
        0.58,
        sign * d * 0.5,
        1.15,
        0.285,
        1,
      )
      if (sign === -1) gable.rotation.y = pi
    }
    box(ridge, white, 0, w * 0.5 * Math.tan(slope), 0, 0.24, 0.25, d + 0.32)
  }
}
const aluminum = 0xe2e6e2
function rotunda(p, x, z, r, h, finish, panes, levels) {
  const drum = group(p, x, 0, z)
  const geo = new T.CylinderGeometry(r, r, h, 32)
  mesh(drum, geo, finish, 0, h / 2, 0)
  for (const y of [0.35, h - 0.25, h + 0.22]) mesh(drum, geo, white, 0, y, 0, 1.045, 0.39 / h, 1.045)
  for (let i = 0; i < panes; i++) {
    const bay = group(drum)
    bay.rotation.y = (i * 2 * pi) / panes
    const pitch = 2 * r * Math.tan(pi / panes)
    for (let f = 0; f < levels; f++) {
      const y = ((f + 0.5) * (h - 0.9)) / levels + 0.41
      box(bay, glazing, 0, y, r, pitch * 0.86, (h - 0.9) / levels - 0.48, 0.21)
      box(bay, cream, pitch * 0.5, y, r, 0.25, (h - 0.9) / levels, 0.42)
    }
  }
  return drum
}
function satellite(p, x, y, z, r, angle) {
  const dish = group(p, x, y, z)
  cyl(dish, steel, 0, r * 0.43, 0, r * 0.143, r * 0.86)
  const reflector = group(dish, 0, r * 0.97, 0)
  reflector.rotation.y = angle
  reflector.rotation.x = 1.03
  const shape = new T.LatheGeometry(
    Array.from({ length: 10 }, (_, i) => new T.Vector2((r * i) / 9, r * 0.39 * (i / 9) ** 2)),
    24,
  )
  const mat = new T.MeshLambertMaterial({ color: 0xe8e9e3, side: T.DoubleSide })
  mesh(reflector, shape, mat, 0, 0, 0)
  for (let i = 0; i < 3; i++) {
    const rod = group(reflector)
    rod.rotation.y = (i * 2 * pi) / 3
    box(rod, steel, r * 0.4, r * 0.62, 0, r, 0.08, 0.08).rotation.z = -0.57
  }
  cyl(reflector, steel, 0, r * 0.91, 0, 0.16, 0.44)
}
function primeraCasa(root, plant) {
  const p = group(root, 1183, 0, 636)
  p.rotation.y = pi
  box(p, cream, 0, 11.65, 1.28, 30, 12.72, 1.4)
  box(p, glazing, 0, 2.67, 1.45, 30, 5.34, 1.83)
  box(p, cream, 0, 18, 3.72, 32, 0.75, 6.65)
  box(p, 0x262a2e, 0, 19.24, 3.05, 33, 1.67, 6.88)
  box(p, aluminum, 0, 20.48, 3.03, 35, 0.9, 7)
  for (const s of [-1, 1]) {
    box(p, cream, 15.77 * s, 10.5, 3.26, 4.46, 21, 9.57)
    box(p, cream, 21.15 * s, 11, 1, 6.8, 22, 4)
    for (let j = 0; j < 5; j++) box(p, aluminum, s * 15.8, j * 4.06 + 1, 8.06, 4.52, 0.085, 0.14)
    cyl(p, cream, 10.7 * s, 9, 5, 0.44, 18)
    plant(0, 1183 + 9 * s, 624, 13)
  }
  for (let i = -11; i <= 11; i++) {
    const y = 10.3 + Math.cos(i * 0.54) * 1.07
    box(p, 0x434345, i * 0.77, y, 2.61, 0.84, 1.8 + 1.32 * Math.sin(i * 1.63), 0.8).rotation.z = i * 0.52
  }
  label(p, 'PRIMERA CASA', 0, 5.97, 2.29, 10, 0.85, 0, null, '#293747')
  box(p, 0xd3c9bc, 0, 0, 12, 37, 0.059, 24)
  const art = group(p, 5.86, 1.51, 16.22)
  art.rotation.y = -0.52
  for (let i = 0; i < 3; i++) {
    const blade = box(art, 0xc63a22, 0, 0, 0, 4.51, 2.82, 0.89)
    blade.rotation.set(0.25, (pi * i) / 3, 0.34)
  }
}
function sports(root) {
  // Field-facing press box at soccer and the navy entry tower at baseball.
  const soccer = group(root, 443, 0, 639)
  box(soccer, navy, 0, 4.05, 0, 8, 8.1, 9.44)
  box(soccer, glazing, 0, 7.82, 0, 8.32, 2.04, 9.78)
  box(soccer, navy, 0, 9.07, 0, 9.88, 0.49, 11.21)
  box(soccer, yellow, 0, 8.74, 0, 9.64, 0.15, 11)
  label(soccer, 'FIU', -4.11, 4.1, 0, 6.26, 3, -pi / 2, null, '#ffffff', 'Georgia')
  for (let j = 0; j < 7; j++)
    box(soccer, j % 2 ? navy : 0xb8c4c7, 6.3 + j * 0.71, 3.11 - j * 0.43, 0, 0.8, 0.43, 38)
  const baseball = group(root, 446, 0, 839)
  box(baseball, cream, 0, 4.54, 0, 31, 9.08, 7.41)
  box(baseball, navy, 0, 5.52, 0.8, 10.8, 11.04, 8)
  mesh(baseball, new T.CylinderGeometry(5.4, 5.4, 8, 24, 1, false, pi / 2, pi), navy, 0, 11, 0.8).rotation.x =
    pi / 2
  label(baseball, 'FIU', 0, 10.11, 4.91, 7.75, 4.26, 0, null, '#f3c455', 'Georgia')
  for (let i = -3; i <= 3; i++) box(baseball, glazing, 4 * i, 4.4, 4.85, 2, 2.66, 0.27)
  for (const z of [411, 424]) box(root, 0x275a92, 312, 1.09, z, 31, 2.2, 0.18)
}
// The crouched bronze panther on the circular plaza outside the arena.
function bronzePanther(root) {
  const base = group(root, 655, 0, 508)
  cyl(base, 0xb2a89d, 0, 0.17, 0, 4.52, 0.34)
  cyl(base, cream, 0, 0.36, 0, 4.27, 0.1)
  const rock = 0x514c46,
    bronze = 0x3e3932
  const cat = group(base, 0, 0.41, 0)
  cat.rotation.y = -1.62
  cat.scale.setScalar(1.34)
  for (const [x, y, w, h] of [
    [-0.37, 0.48, 1.68, 0.63],
    [0.62, 0.93, 1.07, 0.67],
    [-0.87, 0.83, 0.78, 0.53],
  ]) {
    oval(cat, rock, x, y, 0, w, h, 0.95).rotation.z = 0.15
  }
  oval(cat, bronze, 0.13, 1.83, 0, 1.22, 0.5, 0.46).rotation.z = 0.21
  oval(cat, bronze, -0.76, 1.84, 0, 0.65, 0.5, 0.47)
  oval(cat, bronze, -1.38, 1.69, 0, 0.53, 0.47, 0.42)
  oval(cat, 0x655847, -1.79, 1.56, 0, 0.33, 0.24, 0.31)
  oval(cat, bronze, -2.02, 1.63, 0, 0.13, 0.09, 0.16)
  for (const side of [-1, 1]) {
    oval(cat, bronze, -1.26, 2.04, 0.31 * side, 0.14, 0.19, 0.13)
    oval(cat, 0x17191b, -1.71, 1.81, 0.266 * side, 0.066, 0.042, 0.049)
    const x = side > 0 ? -1.13 : -0.77
    oval(cat, bronze, x, 1.36, side * 0.39, 0.2, 0.62, 0.16).rotation.z = -0.34
    oval(cat, bronze, x - 0.2, 0.88, side * 0.39, 0.26, 0.13, 0.16)
    oval(cat, bronze, 0.95, 1.83, side * 0.32, 0.46, 0.61, 0.29).rotation.z = -0.44
    oval(cat, bronze, 1.21, 1.33, side * 0.33, 0.21, 0.42, 0.16).rotation.z = 0.33
  }
  const curve = new T.CatmullRomCurve3(
    [
      [1, 2.01, 0],
      [1.57, 1.64, 0.24],
      [1.93, 0.9, 0.36],
      [2.18, 0.67, 0.74],
      [2.28, 0.85, 0.96],
    ].map((coords) => new T.Vector3(...coords)),
  )
  mesh(cat, new T.TubeGeometry(curve, 14, 0.086, 6), bronze, 0, 0, 0)
}
export function skyline(root, plant) {
  bronzePanther(root)
  controlTower(root)
  conservatory(root)
  primeraCasa(root, plant)
  sports(root)
  rotunda(root, 900, 264, 7.57, 16.8, cream, 12, 2)
  const gym = rotunda(root, 721, 601, 9.05, 13.06, 0xad473e, 12, 1)
  mesh(gym, new T.CylinderGeometry(9.6, 9.6, 8.35, 36), 0xac483b, 0, 8.75, 0)
  label(gym, 'WELLNESS & RECREATION', 0, 7.12, -9.81, 9.34, 0.87, Math.PI, null)
  rotunda(root, 1428, 76, 4.86, 9.8, 0x285982, 16, 2)
  rotunda(root, 918, 878, 7.6, 16.7, cream, 14, 4)
  satellite(root, 193, 5.77, 791, 4.23, 1.2)
  satellite(root, 204, 5.77, 769, 3.53, 2.6)
  if (clearForProp(166, 779, 6.6)) satellite(root, 166, 0, 779, 5.53, -1.3)
  const stairs = group(root, 1091, 0, 445.6)
  stair(stairs, 6, 6.3, 1.85)
  const child = group(root, 355, 0, 545)
  for (const x of [-3.42, 3.42]) cyl(child, 0xbf4634, x, 2.26, 2.87, 0.47, 4.52)
  box(child, 0xf1cc72, 0, 4.05, 1.7, 8.19, 1.34, 3.94)
  mesh(child, new T.ConeGeometry(3.26, 1.98, 4), 0xad3f32, 2.36, 5.65, 2.05).rotation.y = pi / 4
  const chapel = group(root, 1502, 0, 597)
  for (const x of [-6, 6]) box(chapel, cream, x, 3.45, 1, 1.19, 6.9, 2.75)
  box(chapel, cream, 0, 7, 1, 13.2, 1.07, 2.74)
  box(chapel, glazing, 0, 3.3, 0.64, 10.8, 6.6, 0.53)
  label(chapel, 'TRISH AND DAN BELL CHAPEL', 0, 7, 2.41, 11.7, 0.74, 0, null, '#283649')
}

import { pitbullStadium } from './sites/032-PBST/model.js'
import { fountain } from './plazas.js'
import { scale } from './streets.js'
import * as T from 'three'
import { photo } from './facades.js'
import { box, cyl, group, mesh, navy, white, yellow, label } from './art.js'
const pi = Math.PI
export function landmarks(p, plant, surveyed = plant) {
  const at = (x, z) => group(p, x * scale, 0, z * scale)
  pitbullStadium(p, surveyed)
  sportsFields(at)
  fountain(p, 715, 539)
  const memorial = at(886, 854)
  cyl(memorial, 0xe1d9c3, 0, 0.25, 0, 16, 0.5)
  for (let j = 0; j < 16; j++)
    cyl(memorial, white, 13 * Math.sin((j * pi) / 8), 2, 13 * Math.cos((j * pi) / 8), 0.48, 4)
  const red = at(879, 1045)
  label(red, 'RED LOT', 0, 3, 0, 10, 2.4, pi, '#9a3131')
  for (const s of [-1, 1]) cyl(red, navy, 4.5 * s, 1.3, 0, 0.15, 2.6)
  for (let i = 0; i < 190; i++)
    plant(
      i % 7 === 0 ? 0 : 1,
      (547 + Math.sin(i * 2.4) * Math.sqrt(i) * 5.6) * scale,
      (690 + Math.cos(i * 2.4) * Math.sqrt(i) * 5.4) * scale,
      6 + (i % 7),
    )
}
// Home plates and foul lines follow the diamonds on the Navigate plan.
function sportsFields(at) {
  const turf = 0x37794a
  for (const [x, z, r, dir, code] of [
    [234, 343, 75, 0, 'SC'],
    [375, 683, 96, 0, 'BBS'],
    [379, 952, 98, -1],
    [409, 952, 98, 0],
    [409, 984, 98, 1],
    [379, 984, 98, 2],
  ]) {
    const g = at(x, z)
    g.rotation.y = (-dir * pi) / 2
    const radius = r * scale
    const arc = (start, end, c, y, offset = 0) => {
      const disk = new T.RingGeometry(start, end, 36, 1, 0, pi / 2)
      mesh(g, disk, c, offset, y, -offset).rotation.x = -pi / 2
    }
    arc(0, radius, turf, 0.024)
    arc(radius - 3.3, radius, 0xca9963, 0.04)
    const base = code === 'SC' ? 18.3 : 27.4
    arc(0, base * 1.72, 0xd69053, 0.047)
    if (code !== 'SC') box(g, turf, base / 2, 0.055, -base / 2, base - 4, 0.011, base - 4)
    cyl(g, 0xcd8448, base / 2, 0.071, -base / 2, 3.1, 0.02)
    for (const i of [0, base]) for (const j of [0, base]) box(g, white, i, 0.1, -j, 0.51, 0.04, 0.51)
    for (const j of [0, 1]) {
      box(
        g,
        white,
        (j * radius) / 2,
        0.082,
        (-(1 - j) * radius) / 2,
        j ? radius : 0.17,
        0.018,
        j ? 0.17 : radius,
      )
      cyl(g, yellow, j * radius, 3.5, -(1 - j) * radius, 0.11, 7)
    }
    if (!code) continue
    for (let i = 0; i < 28; i++) {
      const a = ((i + 0.5) * pi) / 56
      box(
        g,
        navy,
        radius * Math.cos(a),
        1.22,
        -radius * Math.sin(a),
        0.23,
        2.45,
        (radius * pi) / 56 + 0.1,
      ).rotation.y = a
    }
    const stand = group(g, -6, 0, 6)
    stand.rotation.y = (3 * pi) / 4
    const width = code === 'SC' ? 24 : 36
    for (let j = 0; j < 7; j++)
      box(stand, j % 2 ? navy : 0xc6cfd9, 0, 0.5 + j * 0.39, -j * 0.61, width, 1, 0.67)
    box(stand, navy, 0, 6, -4.6, width, 7, 1.4)
    photo(stand, code, 0, 6, -3.84, width - 0.2, 6.9)
    box(stand, white, 0, 9.6, -3, width + 0.5, 0.25, 4.8)
  }
  for (const [x, z] of [
    [411, 536],
    [482, 543],
    [448, 151],
    [517, 173],
    [567, 1047],
    [626, 1047],
    [686, 1047],
  ]) {
    const pitch = at(x, z),
      w = 55 * scale,
      d = 88 * scale
    for (let j = 0; j < 10; j++)
      box(pitch, j % 2 ? turf : 0x408656, 0, 0.011, ((j - 4.5) * d) / 10, w, 0.035, d / 10)
    for (const s of [-1, 1]) {
      box(pitch, white, s * (w / 2 - 1), 0.055, 0, 0.15, 0.02, d - 2)
      box(pitch, white, 0, 0.055, s * (d / 2 - 1), w - 2, 0.02, 0.15)
      box(pitch, white, 0, 0.055, s * (d / 2 - 15), 34, 0.02, 0.15)
      for (const k of [-1, 1]) box(pitch, white, 17 * k, 0.055, s * (d / 2 - 8), 0.15, 0.02, 14)
      box(pitch, white, 0, 2.44, s * (d / 2 - 1), 7.32, 0.13, 0.13)
      for (const k of [-1, 1]) cyl(pitch, white, 3.66 * k, 1.22, s * (d / 2 - 1), 0.07, 2.44)
    }
    box(pitch, white, 0, 0.055, 0, w - 2, 0.02, 0.15)
    mesh(pitch, new T.RingGeometry(9, 9.15, 32), white, 0, 0.056, 0).rotation.x = -pi / 2
  }
  for (const [x, z, turn] of [
    [265, 384, false],
    [343, 329, true],
  ]) {
    const courts = at(x, z)
    if (turn) {
      courts.rotation.y = pi / 2
      courts.scale.x = 0.76
    }
    box(courts, 0x439778, 0, 0.01, 0, 108, 0.055, 38)
    for (let j = -2; j <= 2; j++) {
      const x = j * 20
      box(courts, 0x337fba, x, 0.06, 0, 14, 0.02, 26)
      box(courts, navy, x, 0.53, 0, 13, 0.94, 0.075)
      for (const s of [-1, 1]) {
        for (const w of [4.12, 5.49]) box(courts, white, x + s * w, 0.08, 0, 0.1, 0.02, 23.8)
        box(courts, white, x, 0.08, 11.9 * s, 11, 0.02, 0.11)
        box(courts, white, x, 0.08, 6.4 * s, 8.25, 0.02, 0.11)
      }
    }
  }
}

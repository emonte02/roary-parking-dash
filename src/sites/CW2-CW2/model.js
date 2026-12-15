import { box, group } from '../../art.js'
import { mass } from '../../core-art.js'

const fascia = 0x77777e
const post = 0xc0bdb5
const halfWidth = 1.73

// Offset the two 45° bends on their bisectors. The short landings
// and the diagonal share the same mitres at every height.
function edge([[x, south], [, z], [u, north], [east]], offset) {
  const inset = offset * Math.tan(Math.PI / 8)
  return [
    [x + offset, south],
    [x + offset, z + inset],
    [u + inset, north + offset],
    [east, north + offset],
  ]
}

function deck(root, path) {
  const strip = (a, b, low, high, color) =>
    mass(root, [...edge(path, a), ...edge(path, b).reverse()], low, high, color)
  strip(-1.71, 1.71, -0.015, 0.055, 0xc4bbac)
  strip(-halfWidth, halfWidth, 2.88, 2.94, 0xb8b7b2)
  strip(-1.49, 1.49, 2.76, 2.88, 0xaba99f)
  for (const s of [-1, 1]) {
    strip(s * 1.49, s * halfWidth, 2.4, 2.88, fascia)
    strip(s * 1.49, s * 1.69, 2.39, 2.4, 0x4b4c51)
    strip(s * 1.29, s * 1.71, 0.055, 0.059, 0xb3aa9b)
  }
}

// Use the shared box batch for the recessed soffit and its downstands.
// These also limit the follow camera, including at both angled corners.
function soffit(root, path, low, width, color) {
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i]
    const length = Math.hypot(u - x, v - z)
    box(root, color, (x + u) / 2, low + 0.065, (z + v) / 2, length, 0.13, width).rotation.y = Math.atan2(
      z - v,
      u - x,
    )
  }
}

export function libraryArcade(root, path) {
  const [[x, south], [, z], [u, v], [east]] = path
  deck(root, path)
  soffit(root, path, 2.65, 2.98, 0xc4c1b9)
  for (const s of [-1, 1]) soffit(root, edge(path, s * 1.59), 2.38, 0.16, 0x48474a)

  // A square beam end alone leaves a wedge outside each elbow. Span it
  // with a crosshead so the elevated camera pulls in on diagonal sweeps.
  for (const [a, b, angle] of [
    [x, z, (3 * Math.PI) / 8],
    [u, v, Math.PI / 8],
  ]) {
    box(root, 0x999690, a, 2.61, b, 1.18, 0.32, 3.19).rotation.y = angle
  }

  const run = group(root, x, 0, z)
  run.rotation.y = Math.PI / 4
  for (let i = 0; i < 12; i++) {
    const station = 2.13 + i * 3.6
    for (const side of [-1, 1]) {
      box(run, post, station, 1.29, side * 1.45, 0.25, 2.58, 0.25)
      box(run, 0x716d68, station, 0.099, side * 1.45, 0.27, 0.085, 0.27)
    }
    box(run, 0x999690, station, 2.54, 0, 0.25, 0.26, 3.04)
    box(run, 0x736f69, station, 2.635, 0, 0.33, 0.05, 2.98)
    box(run, 0x938b7c, station, 0.059, 0, 0.025, 0.009, 3.41)
  }

  // The inner corner at GL is open. Only the outside row returns
  // around the bend, then the last pair spans the longer gallery bay.
  const end = south - 1.3
  for (const side of [-1, 1]) box(root, post, x + side * 1.5, 1.29, end, 0.2, 2.58, 0.3)
  box(root, fascia, x, 2.55, end, 3.18, 0.28, 0.3)
  box(root, post, u - 0.55, 1.29, v - 1.5, 0.3, 2.58, 0.2)
  for (const a of [u + 2.76, east - 0.55]) {
    for (const side of [-1, 1]) box(root, post, a, 1.29, v + side * 1.5, 0.3, 2.58, 0.2)
    box(root, fascia, a, 2.55, v, 0.3, 0.28, 3.18)
    box(root, 0x938b7c, a, 0.059, v, 0.025, 0.009, 3.41)
  }

  // Close the ends of the fascia without lowering either entrance.
  box(root, fascia, x, 2.66, south - 0.06, 3.44, 0.44, 0.15)
  box(root, fascia, east - 0.06, 2.66, v, 0.15, 0.44, 3.44)
}

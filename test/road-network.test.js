import { fitsGarage } from '../src/garages.js'
import { driveRoute, garages } from '../src/route.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { paintParkingRows, paintStreets, inCrossing } from '../src/markings.js'
import { lanes, onStreet } from '../src/streets.js'
import { drive } from './drive.js'

function sweep(x, z, u, v, offset = 0) {
  const angle = Math.atan2(u - x, v - z)
  const steps = Math.ceil(Math.hypot(u - x, v - z) / 0.25)
  for (let i = 0; i <= steps; i++) {
    const a = x + ((u - x) * i) / steps + Math.cos(angle) * offset
    const b = z + ((v - z) * i) / steps - Math.sin(angle) * offset
    assert.equal(drive(a, b, 0, angle), 0, 'Blocked at ' + [a, b])
  }
}

test('SW 107th has six clear through lanes, protected medians and open intersections', () => {
  const avenue = lanes.filter(([name]) => name === 'SW 107th Ave')
  assert.equal(avenue.length, 2)
  for (const [i, [, count, oneWay, , path]] of avenue.entries()) {
    assert.ok(oneWay && count === 3)
    assert.equal(Math.sign(path.at(-1)[1] - path[0][1]), i ? -1 : 1)
    for (let k = 1; k < path.length; k++)
      for (const offset of [-3.18, 0, 3.18]) sweep(...path[k - 1], ...path[k], offset)
  }
  for (const [x, z] of [
    [1730, 300],
    [1741.5, 600],
    [1774, 1300],
  ])
    assert.ok(!onStreet(x, z))
  for (const [x, z] of [
    [1732, 366],
    [1749, 810],
    [1755, 940],
    [1771, 1220],
  ])
    assert.ok(onStreet(x, z))
  for (const [x, z] of [
    [1723, 343],
    [1740, 343],
    [1732, 381],
    [1748, 789],
    [1749, 834],
  ])
    assert.ok(inCrossing(x, z))
})

test('A car clears both directions of the parking aisles and cannot cross planted islands', () => {
  for (const [x, z, u, v] of [
    [751, 260, 751, 333],
    [770, 260, 770, 330],
    [791, 262, 790, 322],
    [810, 270, 810, 322],
    [1368, 1056, 1605, 1042],
    [1610, 1041, 1697, 1038],
    [438, 973, 635, 970],
    [389, 501.5, 454, 502],
    [423, 463, 477, 463],
    [686, 1166, 866, 1163],
    [711, 1100, 712, 1164],
  ]) {
    sweep(x, z, u, v)
    sweep(u, v, x, z)
  }
  for (const [x, z] of [
    [761, 282.5],
    [780, 304.5],
    [722, 296],
    [486, 980],
    [817, 1143],
  ])
    assert.ok(!onStreet(x, z))
})

test('Solid edge lines have no short scraps, folds or reversals', () => {
  let last = null,
    heading,
    run = 0,
    total = 0
  const edge = {
    add(a, b, offset, width) {
      if (width !== 0.13) return
      const dx = b[0] - a[0],
        dz = b[1] - a[1]
      const length = Math.hypot(dx, dz)
      if (last === a) {
        const dot = (dx * heading[0] + dz * heading[1]) / length
        assert.ok(dot > Math.cos(Math.PI / 15), 'Kink at ' + a)
      } else {
        if (last) assert.ok(run >= 3, 'Short edge at ' + last)
        run = 0
      }
      total += length
      run += length
      last = b
      heading = [dx / length, dz / length]
    },
  }
  paintStreets(edge, edge, { add() {} })
  assert.ok(run >= 3)
  assert.ok(total > 25000)
})

test('Adjacent parking bays share one stripe even when facing opposite directions', () => {
  const lines = []
  paintParkingRows(
    {
      add(a, b, offset) {
        lines.push(a[0] + offset * a[2])
      },
    },
    [
      { x: 10, z: 10, angle: 0 },
      { x: 12.72, z: 10, angle: Math.PI },
      { x: 17, z: 10, angle: 0 },
    ],
  )
  assert.equal(lines.length, 5)
  assert.equal(lines.filter((x) => x > 11 && x < 12).length, 1)
})

test('Free Drive checks the tires even when the center is still on pavement', () => {
  assert.ok(onStreet(761, 280))
  assert.ok(!fitsGarage(761, 280, 0, 0))
  assert.ok(fitsGarage(761, 279, 0, 0))
})

test('Guided routes keep tires on pavement at steering limits and obstacle offsets', () => {
  for (const g of garages) {
    for (const mode of [undefined, 'class']) {
      const path = driveRoute(g, mode)
      for (const side of [-5.8, -3, 0, 3, 5.8]) {
        for (let d = 0; d < path.length; d += 0.25) {
          const p = path.sample(d, side)
          assert.ok(fitsGarage(p.x, p.z, p.angle, p.y), g.name + ' at ' + [d, side])
        }
      }
    }
  }
})

test('Lot 9 keeps two-way clearance beside the continuous diagonal median', () => {
  const west = [692, 386.22]
  const east = [790, 323.5]
  for (const lateral of [-1.35, 0, 1.35]) {
    sweep(...west, ...east, lateral)
    sweep(...east, ...west, lateral)
  }
  for (let x = 703; x < 763; x += 0.25) {
    const z = 383.81 - 0.642 * (x - 701.21)
    assert.ok(onStreet(x, z - 0.75), 'Grass in the approach at ' + x)
    assert.ok(!onStreet(x, z + 0.75), 'Pavement in the divider at ' + x)
  }
  // The short rows terminate on asphalt. Only the westernmost pair
  // has a curb cap. The next three pairs open onto the cross aisle.
  assert.ok(!onStreet(699, 376))
  for (const [x, z] of [
    [721, 362],
    [740, 351],
    [760, 338],
  ]) {
    for (let dx = -4; dx <= 4; dx += 0.5)
      for (let dz = -1; dz <= 1; dz += 0.5) assert.ok(onStreet(x + dx, z + dz))
  }
})

test('Lot 9 south has a single connected return beside the diagonal stalls', () => {
  for (let z = 390; z <= 399; z += 0.25) {
    assert.ok(!onStreet(800, z))
    assert.ok(onStreet(804, z))
  }
})

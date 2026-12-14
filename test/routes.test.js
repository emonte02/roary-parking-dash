import { areas, north, circles, labels, stalls, scale, ways } from '../src/streets.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { nearby, lotSpaces, walkRoute, garages, driveRoute, drivable, obstacles } from '../src/route.js'

for (const g of garages) {
  for (const day of [1, 2]) {
    test(g.name + ' route ' + day + ' follows roads and ends alongside the available space', () => {
      const route = driveRoute(g, 'semester', day)
      for (let d = 0; d < route.length; d++) {
        for (const lane of [-5.8, 0, 5.8]) {
          const p = route.sample(d, lane)
          assert.ok(drivable(p.x, p.z), 'Off road at ' + d + ' m')
        }
      }
      const end = route.sample(route.length)
      assert.ok(Math.hypot(end.x - g.x, end.z - g.z) < 0.1)
      const hazards = obstacles(route.length, day)
      assert.ok(hazards.some((o) => o.kind === 'car'))
      assert.ok(hazards.every((o) => o.d > 0 && o.d < route.length - 45))
    })
  }
}
test('Free drive follows University Drive and excludes the roundabout island', () => {
  assert.equal(drivable(...north[8]), true)
  for (const center of circles) assert.equal(drivable(...center), false)
  const library = labels.find(([code]) => code === 'GL')
  assert.equal(drivable(library[2] * scale, library[3] * scale), false)
  for (const g of garages) assert.equal(drivable(g.x, g.z), true)
})

test('Taking the first available space adds a longer run to the same class', () => {
  for (let i = 1; i < 3; i++) {
    const dest = garages[i]
    const early = walkRoute(garages[i - 1], dest),
      close = walkRoute(dest, dest)
    assert.ok(early.length > close.length + 50)
    assert.equal(Math.round(early.sample(early.length).x), Math.round(dest.finish[0]))
  }
})

test('Each guide stop lands in a driveable lane', () => {
  for (const { x, z, name } of areas) assert.equal(drivable(x, z), true, name)
})
test('Each sprint ends at its assigned class', () => {
  for (const g of garages) {
    const path = walkRoute(g, g),
      start = path.sample(0),
      end = path.sample(path.length)
    assert.ok(Math.hypot(start.x - g.x, start.z - g.z) < 0.1)
    assert.ok(Math.hypot(end.x - g.finish[0], end.z - g.finish[1]) < 0.1)
  }
})

test('Every simulated surface vacancy, tour stop and garage aisle has a connected approach', () => {
  const seen = new Set()
  const pending = [[Math.round(areas[0].x), Math.round(areas[0].z)]]
  // Sample the playable area on a one-metre grid, including the space between parked cars.
  const id = (x, z) => Math.round(x) * 3000 + Math.round(z)
  while (pending.length) {
    const [x, z] = pending.pop()
    if (seen.has(id(x, z)) || !drivable(x, z) || nearby(x, z, false, 2.25)) continue
    seen.add(id(x, z))
    pending.push([x - 1, z], [x + 1, z], [x, z - 1], [x, z + 1])
  }
  for (const { name, x, z } of [...areas, ...garages]) assert.ok(seen.has(id(x, z)), name)
  for (const bay of lotSpaces) {
    if (!bay.open) continue
    let reachable = false
    for (let x = Math.ceil(bay.x - 8); x < bay.x + 8 && !reachable; x++)
      for (let z = Math.ceil(bay.z - 8); z < bay.z + 8; z++) {
        if (Math.hypot(x - bay.x, z - bay.z) < 8 && seen.has(id(x, z))) {
          reachable = true
          break
        }
      }
    assert.ok(reachable, 'Disconnected parking space at ' + bay.x + ', ' + bay.z)
  }
  for (const z of [218, 223, 237]) {
    const x = 631 * scale
    assert.ok(seen.has(id(x, z * scale)))
    assert.ok(nearby(x, z * scale, true, 8))
  }
})
test('Survey contains six decks, numbered surface lots and tagged lane counts', () => {
  const namedLots = labels.filter(([c]) => c.startsWith('Lot '))
  assert.equal(new Set(namedLots.map((l) => l[0])).size, 29)
  for (const [name, , x, z] of namedLots)
    assert.ok(
      lotSpaces.some((b) => Math.hypot(x * scale - b.x, z * scale - b.z) < 48),
      name,
    )
  assert.ok(ways.filter(([, n]) => n > 0).length >= 200)
  assert.ok(lotSpaces.length > 3500)
  for (const g of garages) {
    const [, , x, z] = labels.find(([c]) => c === g.name)
    assert.ok(Math.hypot(x * scale - g.cx, z * scale - g.cz) < 12)
    const deck = stalls.filter((b) => b[3] === g.number)
    assert.ok(deck.length > 180)
    for (const [x, z] of deck)
      assert.ok(Math.abs(x - g.cx) <= g.w / 2 + 0.2 && Math.abs(z - g.cz) <= g.h / 2 + 0.2)
  }
})
test('Quick drive stays on roads and the PG4 choice shares the PG5 approach', () => {
  const quick = driveRoute(garages[0], 'quick')
  for (let d = 0; d < quick.length; d += 0.5) {
    const p = quick.sample(d)
    assert.ok(drivable(p.x, p.z))
  }
  const first = driveRoute(garages[1], 'class'),
    last = driveRoute(garages[2], 'class')
  for (let d = 0; d < first.length - 155; d++) {
    let a = first.sample(d),
      b = last.sample(d)
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 1)
  }
})

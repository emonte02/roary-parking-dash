import test from 'node:test'
import assert from 'node:assert/strict'
import {
  garages,
  garageAt,
  fitsGarage,
  floorAt,
  garageBays,
  openGarageBay,
  inAisle,
  rampHeight,
  deckRise,
} from '../src/garages.js'
import { driveRoute, walkRoute, nearby, obstacles } from '../src/route.js'
import { landingAt } from '../src/teleport.js'
import { onStreet, areas, extent } from '../src/streets.js'

const faces = ['', 'SE', 'NE', 'EEE', 'WEEE', 'WEWEW', 'WEWEE']

test('The resized convertible clears the PG6 east ramp with 5 cm to spare at either mirror', () => {
  const pg6 = garages.find((g) => g.number === 6)
  const gate = pg6.gates.find((g) => g.face === 'E' && g.flow === 'ramp')
  for (const side of [-1, 1]) {
    const jamb = gate.z + side * (gate.width / 2)
    const fits = (gap) => fitsGarage(gate.x, jamb - side * gap, Math.PI / 2, 0)
    assert.ok(fits(1.145))
    assert.equal(fits(1.045), false)
  }
})

for (const g of garages) {
  test(g.name + ' has connected driveways and solid walls between openings', () => {
    assert.equal(g.gates.map((t) => t.face).join(''), faces[g.number])
    for (const gate of g.gates) {
      let { x, z, dx, dz, width } = gate
      for (const [u, v] of gate.path) {
        const d = Math.hypot(u - x, v - z)
        for (let i = 0; i < d; i += 0.25) {
          const a = x + ((u - x) * i) / d,
            b = z + ((v - z) * i) / d
          assert.ok(onStreet(a, b))
          assert.equal(nearby(a, b, false, 2.6), null)
          assert.ok(fitsGarage(a, b, Math.atan2(u - x, v - z), 0))
        }
        x = u
        z = v
      }
      const angle = Math.atan2(dx, dz)
      for (let d = -5; d <= 6; d += 0.25) {
        const a = gate.x + d * dx,
          b = gate.z + d * dz
        for (const facing of [angle, angle + Math.PI]) assert.ok(fitsGarage(a, b, facing, 0))
      }
      // Center of car in the opening, but a mirror would strike the jamb.
      for (const side of [-1, 1]) {
        const at = side * (width / 2 - 0.65)
        assert.equal(fitsGarage(gate.x + at * dz, gate.z + at * dx, angle, 0), false)
      }
    }
    function wall(x, z, face, at) {
      const open = g.gates.some((t) => t.face === face && Math.abs(t.at - at) <= t.width / 2)
      assert.equal(floorAt(x, z, 0) === 0, open, [x, z, face].join(' '))
      assert.equal(floorAt(x, z, deckRise), null)
    }
    for (let x = g.left; x <= g.right; x += 0.25) {
      wall(x, g.top, 'N', x)
      wall(x, g.bottom, 'S', x)
    }
    for (let z = g.top; z <= g.bottom; z += 0.25) {
      wall(g.left, z, 'W', z)
      wall(g.right, z, 'E', z)
    }
  })
  test(g.name + ' guided drive, parking, teleport and return stay on the correct level', () => {
    const level = g.number >= 5 ? deckRise : 0
    assert.equal(g.y, level)
    const p = landingAt(g.cx, g.cz)
    assert.equal(p.y, level)
    assert.ok(fitsGarage(p.x, p.z, p.angle, p.y))
    const drive = driveRoute(g, 'semester')
    const gate = g.gates[0]
    for (const aim of [-5.8, 0, 5.8]) {
      const pt = drive.sample(drive.entry, aim)
      const offset = (pt.z - gate.z) * gate.dx - (pt.x - gate.x) * gate.dz
      assert.ok(Math.abs(offset - gate.offset) < 0.15)
    }
    assert.ok(obstacles(drive.length, 1, drive.entry).every((o) => o.d < drive.entry - 20))
    for (const side of [-5.8, 0, 5.8]) {
      let y = 0
      for (let i = drive.entry - 20; i < drive.length; i += 0.25) {
        const p = drive.sample(i, side)
        assert.equal(floorAt(p.x, p.z, y), p.y)
        assert.ok(fitsGarage(p.x, p.z, p.angle, p.y))
        assert.ok(Math.abs(p.y - y) < 0.05)
        y = p.y
      }
      assert.equal(y, level)
    }
    const walk = walkRoute(g, g)
    let y = level
    for (let i = 0; i <= drive.length - drive.entry + 4; i += 0.25) {
      const p = walk.sample(i)
      assert.equal(floorAt(p.x, p.z, y), p.y)
      assert.ok(Math.abs(p.y - y) < 0.05)
      y = p.y
    }
    assert.equal(y, 0)
  })
  test(g.name + ' simulated stalls and mission bay keep the travel aisles clear', () => {
    const bays = garageBays(g)
    assert.equal(bays.filter((b) => b.target && b.open).length, 1)
    for (const [i, b] of bays.entries()) {
      if (b.open) {
        const p = { x: b.aimX, z: b.aimZ, y: g.y }
        assert.ok(fitsGarage(p.x, p.z, b.angle + Math.PI / 2, g.y))
        assert.ok(openGarageBay(g, p)?.open)
        if (g.y) assert.equal(openGarageBay(g, { ...p, y: 0 }), null)
      }
      for (const s of [-1, 1])
        for (const t of [-1, 1]) assert.equal(inAisle(g.aisles, b.x + b.rx * s, b.z + b.rz * t), false)
      for (const other of bays.slice(i + 1))
        assert.ok(Math.abs(other.x - b.x) >= b.rx + other.rx || Math.abs(other.z - b.z) >= b.rz + other.rz)
    }
  })
  if (g.number < 5) continue
  test(g.name + ' ramps work in both directions without transferring through traffic upstairs', () => {
    assert.equal(g.ramps.length, 2)
    for (const ramp of g.ramps) {
      for (const dir of [-1, 1]) {
        const up = dir === 1
        let y = up ? 0 : deckRise
        const start = up ? ramp.x : ramp.end
        for (let d = -4; d <= Math.abs(ramp.end - ramp.x) + 4; d += 0.25) {
          const x = start + dir * d * ramp.dx
          const next = floorAt(x, ramp.z, y)
          assert.equal(next, rampHeight(ramp, x))
          assert.ok(fitsGarage(x, ramp.z, Math.PI / 2, next))
          assert.ok(Math.abs(next - y) < 0.04)
          y = next
        }
        assert.equal(y, up ? deckRise : 0)
      }
    }
    for (const [x, z, u, v] of g.ground) {
      const length = Math.hypot(u - x, v - z)
      for (let i = 0; i <= length; i += 0.25) {
        const a = x + ((u - x) * i) / length,
          b = z + ((v - z) * i) / length
        assert.equal(floorAt(a, b, 0), 0)
        assert.ok(fitsGarage(a, b, Math.atan2(u - x, v - z), 0))
      }
    }
  })
}

test('All garage approaches connect to the main gate using exterior pavement alone', () => {
  const cols = Math.ceil(extent[0]),
    rows = Math.ceil(extent[1])
  const id = (x, z) => Math.round(x) + cols * Math.round(z)
  const seed = areas.find((a) => a.code === 'GATE')
  const pending = [id(seed.x, seed.z)]
  const seen = new Uint8Array(cols * rows)
  while (pending.length) {
    const i = pending.pop()
    if (seen[i]) continue
    seen[i] = 1
    const x = i % cols,
      z = Math.floor(i / cols)
    if (!onStreet(x, z) || garageAt(x, z) || nearby(x, z, false, 2.25)) continue
    if (!onStreet(x - 1.5, z) || !onStreet(x + 1.5, z) || !onStreet(x, z - 1.5) || !onStreet(x, z + 1.5))
      continue
    seen[i] = 2
    pending.push(i - 1, i + 1, i - cols, i + cols)
  }
  for (const g of garages)
    for (const t of g.gates) {
      assert.equal(seen[id(t.x - 3 * t.dx, t.z - 3 * t.dz)], 2, g.name + ' ' + t.face + ' ' + t.at)
    }
})

test('Market Station accommodates all three west lanes and keeps the south court separate', () => {
  const g = garages.find(({ number }) => number === 5)
  const [west, east] = g.ramps
  assert.equal(west.offset, 4.2)
  assert.equal(west.width, 12.6)
  assert.equal(east.z, 139)
  assert.equal(floorAt(1399, 151.5, 0), null)
  assert.equal(floorAt(1399, 139, 0), null)
  for (const lane of [-1, 0, 1]) {
    const z = west.z + lane * west.offset
    let y = 0
    for (let x = g.left - 6; x <= west.end + 4; x += 0.2) {
      y = floorAt(x, z, y)
      assert.ok(Number.isFinite(y) && fitsGarage(x, z, Math.PI / 2, y))
    }
    assert.equal(y, deckRise)
  }
})

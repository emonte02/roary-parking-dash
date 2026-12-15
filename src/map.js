import { paved } from './sites/052-MANGO/paths.js'
import { deck } from './sites/CW8-CW8/plan.js'
import { entryApron } from './sites/014A-MMCIC/plan.js'
import { palmCourt, glassPaths, northWalk, parkingTurn, serviceWalk } from './sites/006A-WC/paths.js'
import { groundPlans } from './core-plans.js'
import { walks, bridges } from './passages.js'
import { cscPoint } from './csc-site.js'
import { roads, scale, labels, namedPlaces, apartmentStops, sipa2, extent, areas, stalls } from './streets.js'
import photos from '../data/photos.json' with { type: 'json' }
import { garages } from './route.js'
import { fountain, paths, water } from './court-site.js'
import buildings from '../data/buildings.json' with { type: 'json' }
import zones from '../data/zones.json'
export function garageMap(m, g, upper = false) {
  m.save()
  const line = (a, b, c, d, w, color) => {
    m.strokeStyle = color
    m.lineWidth = w
    m.beginPath()
    m.moveTo(a, b)
    m.lineTo(c, d)
    m.stroke()
  }
  if (upper || !g.y) for (const [a, b, c, d, w = 7.6] of g.aisles) line(a, b, c, d, w, '#b8dcee87')
  else for (const [a, b, c, d, w] of g.ground) line(a, b, c, d, w, '#b8dcee87')
  for (const r of g.ramps) line(r.x, r.z, r.end, r.z, 5, '#ffd442')
  for (const t of g.gates) {
    const color = t.flow === 'out' ? '#ff947c' : t.flow === 'ramp' ? '#ffd442' : '#f5ffff'
    line(t.x - t.dx * 5, t.z - t.dz * 5, t.x + t.dx * 5, t.z + t.dz * 5, t.width, color)
  }
  m.restore()
}
export function mapLayer() {
  const canvas = document.createElement('canvas')
  canvas.width = 3072
  canvas.height = Math.round((canvas.width * extent[1]) / extent[0])
  const m = canvas.getContext('2d')
  m.scale(canvas.width / extent[0], canvas.height / extent[1])
  m.fillStyle = '#195043'
  m.fillRect(0, 0, ...extent)
  function fill(rings, color) {
    m.beginPath()
    for (const ring of rings) {
      m.moveTo(...ring[0])
      for (const p of ring) m.lineTo(...p)
      m.closePath()
    }
    m.fillStyle = color
    m.fill('evenodd')
  }
  for (const poly of paths) fill(poly, '#b2be98')
  for (const ring of [
    ...paved,
    deck,
    entryApron,
    palmCourt,
    ...glassPaths,
    northWalk,
    serviceWalk,
    parkingTurn,
  ])
    fill([ring], '#b2be98')
  for (const poly of roads) fill(poly, '#66859a')
  for (const poly of water) fill(poly, '#1784a0')
  m.save()
  for (const paths of [walks, bridges]) {
    m.strokeStyle = paths === walks ? '#83a892' : '#a2bfaf'
    m.lineWidth = paths === walks ? 2.5 : 3.7
    m.beginPath()
    for (const path of paths) {
      m.moveTo(...path[0])
      for (const p of path.slice(1)) m.lineTo(...p)
    }
    m.stroke()
  }
  m.restore()
  for (const [code, poly] of buildings) fill(poly, groundPlans[code] ? '#a5bda2' : '#549581')
  for (const floors of Object.values(groundPlans)) for (const ring of floors) fill([ring], '#549581')
  for (const g of garages) {
    m.fillStyle = '#20518a'
    m.fillRect(g.cx - g.w / 2, g.cz - g.h / 2, g.w, g.h)
  }
  for (const [id, name, poly] of zones) fill([poly], /ADA/i.test(name) ? '#008bffc2' : '#ffe07935')
  m.fillStyle = '#d4e6ec'
  for (const [x, z, a] of stalls) {
    m.save()
    m.translate(x, z)
    m.rotate(-a)
    m.fillRect(-0.35, -2.5, 0.7, 5)
    m.restore()
  }
  for (const g of garages) garageMap(m, g)
  return canvas
}
export function parkedPin(ctx, x, z, radius) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(x, z, radius, 0, Math.PI * 2)
  ctx.fillStyle = '#0752b9'
  ctx.fill()
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = radius * 0.14
  ctx.stroke()
  ctx.fillStyle = '#fff'
  ctx.font = 'bold ' + radius * 1.55 + 'px Arial'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('P', x, z + radius * 0.08)
  ctx.restore()
}
let photography
export function campusGuide(sheet, layer, current, teleport, parked, flying = false) {
  const map = sheet.querySelector('canvas')
  map.height = Math.round((map.width * extent[1]) / extent[0])
  const ctx = map.getContext('2d')
  const travel = sheet.querySelector('.travel'),
    select = sheet.querySelector('#findPlace')
  const details = sheet.querySelector('#place')
  // Navigate has a single pin on the shops roof. Center each search result
  // on its own building, including the focus ring in aerial mode.
  const admin = cscPoint(32, 10)
  const shops = cscPoint(-26, -27)
  const places = [
    ['Founders Court', fountain.name, fountain.x / scale, fountain.z / scale],
    ...namedPlaces.map(([code, name, a, b]) =>
      code === 'CSC'
        ? [code, name, admin[0] / scale, admin[1] / scale]
        : [code === 'SIPA2' ? 'SIPA II' : code, name, a, b],
    ),
  ].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true }))
  const duplicates = new Map()
  for (const [i, [code, name]] of places.entries()) {
    const n = (duplicates.get(code) || 0) + 1
    duplicates.set(code, n)
    select.add(new Option(code === name ? name + (n > 1 ? ' · ' + n : '') : code + ' · ' + name, String(i)))
  }
  const aerial = sheet.querySelector('#aerial')
  let usePhoto = false
  aerial.onclick = async () => {
    if (!photography) {
      photography = new Image()
      photography.src = './photos/MMC.webp'
    }
    if (!photography.naturalWidth) {
      aerial.disabled = true
      aerial.textContent = 'Loading…'
      try {
        await photography.decode()
      } catch {
        aerial.textContent = 'Retry'
        photography = null
        return
      } finally {
        aerial.disabled = false
      }
      // The pause menu may have replaced this guide while the image decoded.
      if (!map.isConnected) return
    }
    usePhoto = !usePhoto
    aerial.textContent = usePhoto ? 'Street' : 'Aerial'
    aerial.setAttribute('aria-pressed', String(usePhoto))
    paint()
  }
  const [width, height] = extent
  let zoom = 1,
    x = width / 2,
    z = height / 2
  let focus
  const pinRadius = 53
  let pins = []
  const bounds = () => map.getBoundingClientRect()
  const project = (u, v) => [(u - x) * zoom + width / 2, (v - z) * zoom + height / 2]
  const clamp = (n, l, h) => Math.max(l, Math.min(h, n))
  // At street level draw the actual stripe pairs again in screen space.
  function paint() {
    x = clamp(x, width / (2 * zoom), width - width / (2 * zoom))
    z = clamp(z, height / (2 * zoom), height - height / (2 * zoom))
    ctx.setTransform(map.width / width, 0, 0, map.height / height, 0, 0)
    ctx.drawImage(
      usePhoto ? photography : layer,
      width / 2 - x * zoom,
      height / 2 - z * zoom,
      width * zoom,
      height * zoom,
    )
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    // On foot, leave the whole map tappable down to individual paths.
    // Scenic stops are still available from the buttons below the map.
    pins =
      travel && !parked ? areas.map((a) => (flying ? project(a.view[3], a.view[5]) : project(a.x, a.z))) : []
    // Offset close pairs at campus-wide zoom, keeping the actual landing
    // positions unchanged. Hit testing uses the visible pin centers.
    for (const [i, a] of pins.entries()) {
      for (let j = 0; j < i; j++) {
        const b = pins[j],
          dx = a[0] - b[0],
          dy = a[1] - b[1]
        const gap = Math.hypot(dx, dy)
        if (!gap || gap >= 2 * pinRadius + 16) continue
        const move = (pinRadius + 8) / gap - 0.5
        a[0] += dx * move
        a[1] += dy * move
        b[0] -= dx * move
        b[1] -= dy * move
      }
    }
    const [hereX, hereY] = project(current.x, current.z)
    const taken = pins.map(([u, v]) => [u, v, pinRadius, pinRadius])
    taken.push([hereX, hereY, 26, 26])
    if (parked) taken.push([...project(parked.x, parked.z), 42, 42])
    function text(name, u, v, size, color) {
      const [px, py] = project(u, v)
      if (px < 0 || py < 0 || px > width || py > height) return
      ctx.font = 'bold ' + size + 'px Arial'
      const half = ctx.measureText(name).width * 0.5 + 10
      if (taken.some(([a, b, w, h]) => Math.abs(px - a) < w + half && Math.abs(py - b) < h + size * 0.58))
        return
      taken.push([px, py, half, size * 0.58])
      ctx.lineWidth = 14
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#0b2347'
      ctx.strokeText(name, px, py)
      ctx.fillStyle = color
      ctx.fillText(name, px, py)
    }
    if (zoom >= 4 && !usePhoto) {
      ctx.strokeStyle = '#fbf8ee'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      for (const [x, z, a, , pitch] of stalls) {
        const [u, v] = project(x, z)
        if (u < -80 || u > width + 80 || v < -80 || v > height + 80) continue
        const dx = 2.66 * zoom * Math.sin(a),
          dz = 2.66 * zoom * Math.cos(a)
        const half = pitch ? pitch / (2 * 2.66) : 0.5
        for (const t of [-half, half]) {
          ctx.moveTo(u + t * dz - dx, v - t * dx - dz)
          ctx.lineTo(u + t * dz + dx, v - t * dx + dz)
        }
      }
      ctx.stroke()
    }
    for (const g of garages) text(g.name, g.cx, g.cz, zoom > 2 ? 72 : 56, '#ffdf42')
    if (zoom >= 4) {
      text('CSC', ...admin, 68, 'white')
      text('CSCS', ...shops, 68, 'white')
      if (zoom >= 8) {
        for (const [code, , a, b] of apartmentStops) text(code, a * scale, b * scale, 56, 'white')
        text('SIPA II', ...sipa2, 56, 'white')
        for (const [code, , a, b] of namedPlaces) {
          if (['LHN', 'LHS', 'GH1', 'SPE'].includes(code)) text(code, a * scale, b * scale, 60, 'white')
        }
      }
    }
    for (const [code, , a, b] of labels) {
      if (code === 'CSC' || ((code === 'LH' || code === 'UA') && zoom >= 8)) continue
      if (code.startsWith('PG')) continue
      const lot = code.startsWith('Lot ')
      if (zoom >= 4 || (zoom >= 2 && lot) || ['GL', 'GC', 'PBST', 'WPAC', 'PPFAM', 'OBCC'].includes(code))
        text(code, a * scale, b * scale, zoom > 2 ? 68 : 54, lot ? '#ffebac' : 'white')
    }
    ctx.beginPath()
    ctx.arc(hereX, hereY, 25, 0, Math.PI * 2)
    ctx.fillStyle = '#ffbb04'
    ctx.fill()
    ctx.lineWidth = 8
    ctx.strokeStyle = 'white'
    ctx.stroke()
    pins.forEach(([px, py], i) => {
      const here = Math.hypot(hereX - px, hereY - py) < pinRadius
      ctx.fillStyle = here ? '#ffcf18' : '#092654'
      ctx.strokeStyle = 'white'
      ctx.lineWidth = 8
      ctx.beginPath()
      ctx.arc(px, py, pinRadius, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = here ? '#092654' : 'white'
      ctx.font = 'bold 63px Arial'
      ctx.fillText(i + 1, px, py + 3)
    })
    if (parked) {
      const [px, py] = project(parked.x, parked.z)
      if (Math.hypot(hereX - px, hereY - py) < 75) {
        const offset = px < width / 2 ? 82 : -82
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(px + offset, py)
        ctx.lineWidth = 7
        ctx.strokeStyle = 'white'
        ctx.stroke()
        parkedPin(ctx, px + offset, py, 39)
      } else parkedPin(ctx, px, py, 39)
    }
    if (focus) {
      ctx.strokeStyle = '#ffbb04'
      ctx.lineWidth = 7
      ctx.beginPath()
      ctx.arc(...project(focus[0], focus[1]), 80, 0, 2 * Math.PI)
      ctx.stroke()
    }
    const metres = zoom > 4 ? 20 : zoom > 1 ? 50 : 200
    ctx.fillStyle = 'white'
    ctx.fillRect(42, height - 44, metres * zoom, 6)
    ctx.font = 'bold 42px Arial'
    ctx.fillText(metres + ' m', 42 + (metres * zoom) / 2, height - 80)
    sheet.querySelector('#less').disabled = zoom === 1
    sheet.querySelector('#more').disabled = zoom === 16
  }
  function reset() {
    zoom = 1
    focus = null
    details.hidden = true
    select.value = ''
    paint()
    sheet.scrollTop = 0
  }
  select.onchange = () => {
    if (!select.value) return reset()
    const [code, name, a, b] = places[+select.value]
    x = a * scale
    z = b * scale
    zoom = 8
    focus = [x, z]
    const key = apartmentStops.some(([key]) => key === code)
      ? 'UA'
      : { SHC: 'TDBC', SHSC: 'SHC', 'Nature Preserve': 'Preserve', 'Lot 9': 'Lot9' }[code] || code
    details.replaceChildren()
    details.hidden = false
    const title = document.createElement('strong')
    title.textContent = name
    details.append(title)
    if (teleport) {
      const button = document.createElement('button')
      button.className = 'primary'
      button.textContent = flying ? 'Fly here' : parked ? 'Explore on foot' : 'Teleport here'
      button.onclick = () => teleport(a * scale, b * scale, name)
      details.append(button)
    }
    if (photos[key]) {
      const img = new Image()
      img.alt = name
      img.src = './photos/' + key + '.webp'
      const source = document.createElement('a')
      source.href = photos[key][0] ? 'https://navigate.fiu.edu/?id=2317#!m/' + photos[key][0] : photos[key][1]
      source.rel = 'noopener'
      source.target = '_blank'
      source.textContent = photos[key][0]
        ? 'Photo · FIU Navigate ↗'
        : photos[key][1].startsWith('https://gisweb.miamidade.gov/')
          ? 'Aerial · Miami-Dade County GIS ↗'
          : key === 'SC'
            ? 'Photo · FIU Athletics ↗'
            : 'Photo · FIU Facilities ↗'
      details.append(img, source)
    }
    paint()
  }
  sheet.querySelector('#more').onclick = () => {
    if (zoom === 1) {
      x = current.x
      z = current.z
    }
    zoom = Math.min(16, zoom * 2)
    paint()
  }
  sheet.querySelector('#less').onclick = () => {
    zoom = Math.max(1, zoom / 2)
    paint()
  }
  sheet.querySelector('#resetMap').onclick = reset
  // Anchor the campus point under the midpoint while pinching. Once the
  // second thumb touches the map neither finger can trigger a teleport.
  const fingers = new Map()
  let drag
  function gesture() {
    const [a, b] = fingers.values()
    if (!b) return { u: a.x, v: a.y, span: 0 }
    return { u: (a.x + b.x) / 2, v: (a.y + b.y) / 2, span: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) }
  }
  map.onpointerdown = (e) => {
    if (e.button !== 0 || fingers.size >= 2) return
    map.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    drag = { ...gesture(), x, z, zoom, moved: fingers.size > 1 }
  }
  map.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const { u, v, span } = gesture()
    if (Math.hypot(u - drag.u, v - drag.v) > 8) drag.moved = true
    if (!drag.moved) return
    const r = bounds()
    if (span) zoom = clamp((drag.zoom * span) / drag.span, 1, 16)
    const cx = r.left + r.width / 2,
      cy = r.top + r.height / 2
    x = drag.x + (((drag.u - cx) / drag.zoom - (u - cx) / zoom) * width) / r.width
    z = drag.z + (((drag.v - cy) / drag.zoom - (v - cy) / zoom) * height) / r.height
    paint()
  }
  function release(e) {
    if (!fingers.delete(e.pointerId)) return
    drag = fingers.size ? { ...gesture(), x, z, zoom, moved: true } : null
  }
  map.onpointercancel = map.onlostpointercapture = release
  map.onpointerup = (e) => {
    if (!fingers.has(e.pointerId)) return
    const moved = drag.moved || Math.hypot(e.clientX - drag.u, e.clientY - drag.v) > 8
    release(e)
    if (moved) return
    const r = bounds()
    function distance([u, v]) {
      return Math.hypot(
        e.clientX - r.left - (u * r.width) / width,
        e.clientY - r.top - (v * r.height) / height,
      )
    }
    let best = teleport ? Math.max(10, (pinRadius * r.width) / width) : zoom > 1 ? 14 : 20,
      hit = -1
    if (travel)
      pins.forEach((pin, i) => {
        const d = distance(pin)
        if (d < best) {
          best = d
          hit = i
        }
      })
    if (hit >= 0) return travel.querySelector('[data-act="travel-' + hit + '"]').click()
    if (teleport) {
      const u = x + (((e.clientX - r.left) / r.width - 0.5) * width) / zoom
      const v = z + (((e.clientY - r.top) / r.height - 0.5) * height) / zoom
      return teleport(u, v)
    }
    places.forEach(([, , a, b], i) => {
      const d = distance(project(a * scale, b * scale))
      if (d < best) {
        best = d
        hit = i
      }
    })
    if (hit >= 0) {
      select.value = String(hit)
      select.onchange()
    }
  }
  paint()
  // A previous destination's photo may have scrolled the north edge out of view.
  sheet.scrollTop = 0
}

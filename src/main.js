import './style.css'
import {
  createIcons,
  Trophy,
  Volume2,
  VolumeX,
  Play,
  CircleHelp,
  MapPin,
  Camera,
  Pause,
  Timer,
  PawPrint,
  CarFront,
  Footprints,
  Octagon,
  ChevronsUp,
  ChevronsDown,
  Plane,
  Maximize,
  X,
  ChevronRight,
  Search,
  KeyRound,
  GraduationCap,
  Compass,
  Hand,
  CircleParking,
  RotateCcw,
  Home,
} from 'lucide'

const $ = (id) => document.getElementById(id)
const icons = () =>
  createIcons({
    icons: {
      Trophy,
      Volume2,
      VolumeX,
      Play,
      CircleHelp,
      MapPin,
      Camera,
      Pause,
      Timer,
      PawPrint,
      CarFront,
      Footprints,
      Octagon,
      ChevronsUp,
      ChevronsDown,
      Plane,
      Maximize,
      X,
      ChevronRight,
      Search,
      KeyRound,
      GraduationCap,
      Compass,
      Hand,
      CircleParking,
      RotateCcw,
      Home,
    },
  })
const icon = (name) => '<i data-lucide="' + name + '"></i>'
const sheet = $('sheet')
let game,
  mode,
  scene,
  audio,
  motor,
  loading = false
const prefs = { sound: true, chase: false, best: {}, wins: 0 }
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem('roary-v1')))
} catch {}
function save() {
  try {
    localStorage.setItem('roary-v1', JSON.stringify(prefs))
  } catch {}
}
function soundIcon() {
  for (const el of document.querySelectorAll('[data-act="sound"]')) {
    el.innerHTML = icon(prefs.sound ? 'volume-2' : 'volume-x')
    el.setAttribute('aria-label', prefs.sound ? 'Mute sound' : 'Turn sound on')
  }
  icons()
}
function beep(freq = 500, length = 0.09, delay = 0, pan = 0, level = 0.15) {
  if (!audio || !prefs.sound) return
  const t = audio.currentTime + delay,
    o = audio.createOscillator(),
    gain = audio.createGain()
  o.type = 'triangle'
  o.frequency.value = freq
  gain.gain.setValueAtTime(level, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + length)
  if (pan && audio.createStereoPanner) {
    const side = audio.createStereoPanner()
    side.pan.value = pan
    o.connect(gain).connect(side).connect(audio.destination)
  } else o.connect(gain).connect(audio.destination)
  o.start(t)
  o.stop(t + length)
}
function engine(speed, running) {
  if (!audio) return
  if (!motor) {
    const tone = audio.createOscillator(),
      volume = audio.createGain()
    tone.type = 'triangle'
    volume.gain.value = 0
    tone.connect(volume).connect(audio.destination)
    tone.start()
    motor = { tone, volume }
  }
  const now = audio.currentTime
  motor.tone.frequency.setTargetAtTime(52 + Math.abs(speed) * 3.1, now, 0.08)
  motor.volume.gain.setTargetAtTime(running && prefs.sound ? 0.028 : 0, now, 0.04)
}
function flag() {
  let d = ''
  const pt = (i, j) => i * 26 + ' ' + (j * 18 - 9 * Math.sin(i * 1.23 + j * 0.16))
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 5; i++) {
      d +=
        '<path d="M' +
        pt(i, j) +
        ' L' +
        pt(i + 1, j) +
        ' ' +
        pt(i + 1, j + 1) +
        ' ' +
        pt(i, j + 1) +
        'Z" fill="' +
        ((i + j) % 2 ? '#061b42' : '#fff') +
        '" stroke="#061b42" stroke-width="1"/>'
    }
  $('flag').innerHTML = d
}
flag()
soundIcon()

const modes = {
  shuttle: [
    'car-front',
    'Class Dash',
    'Choose a ride and race to the green ring. Each on-time drop-off adds time to your clock.',
  ],
  kat: [
    'search',
    'Find Kat’s Car',
    'Search MMC for the reindeer Rivian. Use the key fob and follow the bells.',
  ],
  class: ['graduation-cap', 'Late to Class', 'Take an early space or head for PG5. Sprint to AHC4.'],
  free: ['compass', 'Free Drive', 'Explore MMC. Tap anywhere on the map to teleport.'],
  flight: ['plane', 'Free Flight', 'Glide through alleyways or soar above campus with Roary.'],
}
function row(symbol, title, description, action = '') {
  const tag = action ? 'button' : 'div'
  return (
    '<' +
    tag +
    ' class="row" data-act="' +
    action +
    '">' +
    icon(symbol) +
    '<div><b>' +
    title +
    '</b><span>' +
    description +
    '</span></div>' +
    (action ? icon('chevron-right') : '') +
    '</' +
    tag +
    '>'
  )
}
function button(action, label, symbol, primary = false) {
  return (
    '<button class="' +
    (primary ? 'primary' : 'secondary') +
    '" data-act="' +
    action +
    '">' +
    icon(symbol) +
    label +
    '</button>'
  )
}
function panel(name, title, html, closable = true) {
  scene = name
  sheet.classList.remove('win')
  sheet.innerHTML =
    '<h2 id="panelHeading">' +
    title +
    '</h2>' +
    (closable ? '<button class="close" data-act="close" aria-label="Close">' + icon('x') + '</button>' : '') +
    '<div class="stack">' +
    html +
    '</div>'
  if (!sheet.open) sheet.showModal()
  soundIcon()
  sheet.scrollTop = 0
}
function menu() {
  panel(
    'modes',
    'Choose a mode',
    Object.entries(modes)
      .map(([key, [i, name, info]]) => row(i, name, info, key))
      .join(''),
  )
}
function stats(label, value) {
  return '<div class="stats">' + label + '<b>' + value + '</b></div>'
}
function records() {
  panel(
    'records',
    'Personal records',
    stats('On-time finishes', prefs.wins) +
      Object.entries(modes)
        .filter(([k]) => k !== 'free' && k !== 'flight')
        .map(([k, [, name]]) => stats(name + ' best', prefs.best[k] ? prefs.best[k] + ' pts' : '—'))
        .join('') +
      button('close', 'Done', 'chevron-right', true),
  )
}
function help() {
  panel(
    'help',
    'How to play',
    row(
      'car-front',
      'Class Dash',
      'Hold Gas and drag to turn, or use WASD. Brake to stop and reverse. Pick a student by ring color. Gold rides (400–499 m) add 25 seconds, blue (500–599 m) add 35, and pink (600 m or more) add 50. Follow the arrow to green before class starts. Keep going until the clock hits zero.',
    ) +
      row(
        'hand',
        'Slide to steer',
        'Drag left or right anywhere to dodge traffic. Your car follows the route. Hold Gas to accelerate or Brake to slow down.',
      ) +
      row(
        'circle-parking',
        'Claim the space',
        'Enter an earlier garage for a longer run or keep driving. Tap Park beside the glowing bay. Tap Sprint on the way to class.',
      ) +
      row(
        'camera',
        'Change your view',
        'Tap the camera to switch views. In Free Drive, drag to turn, hold Brake to reverse and tap the minimap to teleport.',
      ) +
      row(
        'plane',
        'Free Flight',
        'Drag to fly and turn. Hold Down to reach 0 m and glide through open doorways. Hold Up in the open to climb. Tap Full campus to see it all.',
      ) +
      '<p>Flight keys · W/S fly, A/D turn, Space climbs, Shift descends, C switches views, H shows all of MMC.</p>' +
      row(
        'key-round',
        'Find Kat’s Car',
        'Drag to turn and look for the white reindeer Rivian. Tap Fob or press F to make it honk and flash. The meter and the bells show how near you are.',
      ) +
      '<p>Free Drive secret · Look for a paw beside ∞.</p>' +
      '<p>Keyboard · ← → steer, ↑ or W for gas, ↓ brake, Space to park or sprint, C for camera, Esc to pause.</p>' +
      button('modes', 'Play', 'play', true),
  )
}
function guide() {
  if (scene !== 'drive') return
  game.pause()
  const choices =
    mode === 'free' || mode === 'flight'
      ? '<div class="travel">' +
        game.areas
          .map((a, i) => '<button data-act="travel-' + i + '"><b>' + (i + 1) + '</b>' + a.name + '</button>')
          .join('') +
        '</div>'
      : ''
  panel(
    'guide',
    'Modesto A. Maidique',
    '<div class="mapPicker">' +
      (mode === 'flight'
        ? '<p>Tap the map to fly there. Pinch to zoom.</p>'
        : game.walking
          ? '<p>Tap the map to explore on foot. P marks your car. Tap Drive to return to it.</p>'
          : mode === 'free'
            ? '<p>Tap a road or garage to teleport. Gold ramps lead to L2 at PG5 and PG6. Pinch to zoom.</p>'
            : '') +
      '<div class="chart"><canvas id="atlas" width="1200" height="772" aria-label="Campus parking and buildings"></canvas></div>' +
      '<div class="chartTools"><button aria-label="Zoom out" id="less">−</button><button id="resetMap">Full map</button><button id="aerial" aria-pressed="false">Aerial</button><button aria-label="Zoom in" id="more">+</button></div>' +
      '<select aria-label="Find a building or parking lot" id="findPlace"><option value="">Find a building or lot…</option></select><div id="place" hidden></div></div>' +
      choices +
      button(
        'resume',
        mode === 'flight' ? 'Back to flight' : game.walking ? 'Back to walk' : 'Back to drive',
        'play',
      ) +
      '<small>Aerial · <a href="https://gisweb.miamidade.gov/arcgis/rest/services/MapCache/MDCImagery_WebMercator/MapServer" target="_blank" rel="noopener">Miami-Dade County GIS</a> · Map &amp; photography · <a target="_blank" rel="noopener" href="https://navigate.fiu.edu/?id=2317">FIU Navigate</a> · <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></small>',
  )
  game.guide(sheet, close)
}
$('map').addEventListener('click', guide)
$('map').addEventListener('keydown', (e) => {
  if (['Enter', ' '].includes(e.key)) {
    e.preventDefault()
    guide()
  }
})
function pause() {
  if (scene !== 'drive') return
  game.pause()
  panel(
    'pause',
    'Paused',
    button('resume', 'Resume', 'play', true) +
      button('retry', 'Restart', 'rotate-ccw') +
      button('home', 'Main menu', 'home') +
      '<div class="stats">Game sound<button class="circle" data-act="sound"></button></div>',
  )
}
function close() {
  if (scene === 'end' || loading) return
  sheet.close()
  if (scene === 'pause' || scene === 'guide') {
    // Space controls altitude again as soon as the flight map closes.
    if (mode === 'flight' && scene === 'guide') $('map').blur()
    scene = 'drive'
    game.resume()
  } else scene = 'home'
}
function home() {
  game?.pause()
  sheet.close()
  $('home').hidden = false
  $('drive').hidden = true
  scene = 'home'
}
function finish(won, score, detail) {
  game.pause()
  const best = score > (prefs.best[mode] || 0)
  if (won) {
    prefs.wins++
    if (best) prefs.best[mode] = score
    save()
  }
  ;(won ? [523, 659, 784, 1046] : [330, 220, 146]).forEach((f, i) => beep(f, 0.36, 0.13 * i))
  panel(
    'end',
    mode === 'shuttle'
      ? 'Time’s up!'
      : won
        ? mode === 'kat'
          ? 'You found Kat’s car!'
          : 'Made it to class!'
        : 'Time’s up!',
    '<p>' +
      detail +
      '</p>' +
      stats('Score', score + ' pts') +
      stats(best && won ? 'New best!' : 'Personal best', prefs.best[mode] || '—') +
      button('retry', 'Play again', won ? 'play' : 'rotate-ccw', true) +
      button('home', 'Main menu', 'home'),
    false,
  )
  sheet.classList.toggle('win', won)
}
async function start(key) {
  mode = key
  loading = true
  panel(
    'loading',
    'Heading to MMC…',
    key === 'shuttle'
      ? '<p>Charging the shuttle…</p>'
      : key === 'flight'
        ? '<p>Fastening Roary’s cape.</p>'
        : '<p>Getting Roary’s convertible ready.</p>',
    false,
  )
  try {
    if (!game) {
      const { createGame } = await import('./game.js')
      game = createGame({ $, finish, beep, prefs, engine, audio })
    }
    $('drive').hidden = false
    game.start(mode)
    $('home').hidden = true
    sheet.close()
    scene = 'drive'
  } catch (e) {
    console.error(e)
    home()
    panel(
      'error',
      'Couldn’t load campus',
      '<p>Check your connection and make sure WebGL is enabled, then try again.</p>',
    )
  } finally {
    loading = false
  }
}
function camera() {
  if (mode === 'flight') return game.camera()
  prefs.chase = !prefs.chase
  save()
  game.camera()
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('button')?.dataset.act
  if (!a || loading) return
  if (!audio && window.AudioContext) audio = new AudioContext()
  if (audio?.state === 'suspended') audio.resume()
  if (a === 'sound') {
    prefs.sound = !prefs.sound
    save()
    soundIcon()
  }
  beep()
  if (a.startsWith('travel-')) {
    game.travel(game.areas[+a.split('-')[1]])
    close()
    return
  }
  if (Object.hasOwn(modes, a)) return start(a)
  const actions = {
    modes: menu,
    records,
    help,
    close,
    home,
    resume: close,
    pause,
    retry: () => start(mode),
    camera,
    overview: () => game.overview(),
    explore: () => game.explore(),
    park: () => game.action(),
    fob: () => game.fob(),
  }
  actions[a]?.()
})
sheet.addEventListener('cancel', (e) => {
  e.preventDefault()
  close()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
window.addEventListener('blur', pause)
window.addEventListener('keydown', (e) => {
  if (scene !== 'drive' || e.repeat) return
  if (e.code === 'Escape' || e.code === 'KeyP') {
    e.preventDefault()
    pause()
  }
  if (e.code === 'KeyC') camera()
  if (mode === 'flight' && e.code === 'KeyH') game.overview()
  if (mode === 'free' && e.code === 'KeyE') game.explore(true)
  if (mode === 'kat' && e.code === 'KeyF') game.fob()
  if (e.code === 'Space') {
    e.preventDefault()
    if (mode !== 'flight') game.action()
  }
})

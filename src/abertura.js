// A água da página inicial: a rolagem leva a câmera da superfície para baixo dela.
import { createWater } from './water.js'
import { createDrops } from './gotas.js'
import { $, $$, clamp, mix, smooth, reduce } from './util.js'

const dive = $('#mergulho')
const words = $$('.frase span')
const glass = $('#gotas')
const canvas = $('#agua')

const water = createWater(canvas, () => reduce.matches && still())
const drops = water && createDrops(glass, canvas)
if (!water) document.documentElement.classList.add('sem-webgl')

function camera(scroll) {
  const sink = clamp(scroll / dive.offsetTop) // da superfície até logo abaixo dela
  const stay = clamp((scroll - dive.offsetTop) / Math.max(1, dive.offsetHeight - innerHeight))
  return {
    y: mix(1.75, -1.7, smooth(sink)) - stay * 2.4,
    pitch: mix(-0.13, 0.16, smooth(clamp((sink - 0.35) / 0.65))) - stay * 0.1,
    stay,
  }
}

const pointer = { x: 40, z: 40, tx: 40, tz: 40 }
let shown = scrollY
let clock = 0
let last = 0
let slow = 0
let frames = 0
let raf = 0
let wasUnder = null

function paint() {
  const c = camera(shown)
  pointer.x = mix(pointer.x, pointer.tx, 0.12)
  pointer.z = mix(pointer.z, pointer.tz, 0.12)
  water?.draw({ ...c, time: clock + 20, px: pointer.x, pz: pointer.z })
  return c
}

function tick(now) {
  raf = requestAnimationFrame(tick)
  const dt = Math.min(now - last, 100)
  last = now
  const end = dive.getBoundingClientRect().bottom
  // fora da abertura não há água para desenhar
  if (!dive.offsetHeight || end <= 0) {
    shown = scrollY
    frames = slow = 0
    glass.style.visibility = 'hidden'
    return
  }
  glass.style.visibility = ''
  // as gotas ficam só sobre a água, nunca sobre o conteúdo que vem depois
  glass.style.clipPath = end < innerHeight ? `inset(0 0 ${innerHeight - end}px 0)` : ''
  clock += dt / 1000
  const before = shown
  shown = mix(shown, scrollY, 1 - Math.exp(-dt / 90))
  const c = paint()
  words.forEach((w, i) => { w.style.opacity = mix(0.55, 1, clamp(((c.stay + 0.25) / 0.8) * words.length - i)) })
  if (drops) {
    const under = c.y < 0
    if (wasUnder !== null && under !== wasUnder) drops.splash(under)
    wasUnder = under
    drops.step(Math.min(dt, 50) / 1000, shown - before, under ? 0 : 0.7)
  }
  // mede de 40 em 40 quadros e reduz a resolução se estiver abaixo de ~40 fps
  frames++
  slow += dt
  if (frames === 40) {
    // mudar o tamanho limpa o canvas, então redesenha no mesmo quadro
    if (slow / frames > 25 && water?.lower()) paint()
    frames = slow = 0
  }
}

function still() {
  if (!dive.offsetHeight) return
  shown = scrollY
  paint()
}

function run() {
  cancelAnimationFrame(raf)
  removeEventListener('scroll', still)
  if (reduce.matches) {
    drops?.clear()
    words.forEach((w) => w.removeAttribute('style'))
    addEventListener('scroll', still, { passive: true })
    still()
  } else {
    last = performance.now()
    frames = slow = 0
    raf = requestAnimationFrame(tick)
  }
}

reduce.addEventListener('change', run)
document.addEventListener('visibilitychange', () => (document.hidden ? cancelAnimationFrame(raf) : run()))
addEventListener('resize', () => { water?.resize(); drops?.resize(); if (reduce.matches) still() })
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || !dive.offsetHeight) return
  const c = camera(shown)
  if (c.y < 0.7) return
  // projeta o ponteiro no plano da água
  const ux = ((e.clientX * 2 - innerWidth) / innerHeight) * 0.62
  const uy = (1 - (e.clientY * 2) / innerHeight) * 0.62
  const dy = uy * Math.cos(c.pitch) + Math.sin(c.pitch)
  const dz = uy * Math.sin(c.pitch) - Math.cos(c.pitch)
  if (dy > -0.04) return
  pointer.tx = (ux * c.y) / -dy
  pointer.tz = (dz * c.y) / -dy
}, { passive: true })
run()

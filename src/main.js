import '@fontsource-variable/archivo/wdth.css'
import './style.css'
import { createWater } from './water.js'

const WHATSAPP = '5531992950355'
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const canvas = document.querySelector('#agua')
const dive = document.querySelector('#mergulho')
const words = [...document.querySelectorAll('.frase span')]
const water = createWater(canvas)

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (t) => t * t * (3 - 2 * t)

// ---- a rolagem decide onde a câmera está
function camera(scroll) {
  const vh = innerHeight
  const start = dive.offsetTop
  const sink = clamp(scroll / start) // da superfície até logo abaixo dela
  const stay = clamp((scroll - start) / (dive.offsetHeight - vh)) // com o disco de Secchi
  const end = document.documentElement.scrollHeight - vh
  const deep = clamp((scroll - start - dive.offsetHeight + vh) / Math.max(1, end - start - dive.offsetHeight + vh))
  const y = mix(1.75, -1.9, smooth(sink)) - stay * 1.1 - deep * 13
  const pitch = mix(-0.13, 0.12, smooth(clamp((sink - 0.35) / 0.65))) - smooth(stay) * 0.62 + smooth(clamp(deep * 3)) * 0.42
  return { y, pitch, stay, seen: 1 - clamp((stay - 0.86) / 0.12), disc: -2.3 - Math.pow(clamp((stay - 0.12) / 0.8), 1.3) * 7.5, discX: innerWidth > innerHeight ? 1.75 : 0.35 }
}

const pointer = { x: 40, z: 40, tx: 40, tz: 40 }
let shown = scrollY
let clock = 0
let last = 0
let slow = 0
let frames = 0
let raf = 0

function paint() {
  const c = camera(shown)
  pointer.x = mix(pointer.x, pointer.tx, 0.12)
  pointer.z = mix(pointer.z, pointer.tz, 0.12)
  water?.draw({ ...c, time: clock + 20, px: pointer.x, pz: pointer.z })
  words.forEach((w, i) => {
    w.style.opacity = reduce.matches ? 1 : mix(0.22, 1, clamp(c.stay * 1.9 * words.length - i))
  })
}

function tick(now) {
  const dt = Math.min(now - last, 100)
  last = now
  clock += dt / 1000
  shown = mix(shown, scrollY, 1 - Math.exp(-dt / 90))
  paint()
  // mede de 40 em 40 quadros e reduz a resolução se estiver abaixo de ~40 fps
  frames++
  slow += dt
  if (frames === 40) {
    // mudar o tamanho limpa o canvas, então redesenha no mesmo quadro
    if (slow / frames > 25 && water?.lower()) paint()
    frames = slow = 0
  }
  raf = requestAnimationFrame(tick)
}

function still() {
  shown = scrollY
  paint()
}

function run() {
  cancelAnimationFrame(raf)
  if (reduce.matches || !water) {
    addEventListener('scroll', still, { passive: true })
    still()
  } else {
    removeEventListener('scroll', still)
    last = performance.now()
    frames = slow = 0
    raf = requestAnimationFrame(tick)
  }
}

if (!water) document.documentElement.classList.add('sem-webgl')
reduce.addEventListener('change', run)
document.addEventListener('visibilitychange', () => (document.hidden ? cancelAnimationFrame(raf) : run()))
addEventListener('resize', () => { water?.resize(); still() })
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return
  const c = camera(shown)
  if (c.y < 0.7) return
  // projeta o ponteiro no plano da água
  const ux = ((e.clientX * 2 - innerWidth) / innerHeight) * 0.62
  const uy = (1 - (e.clientY * 2) / innerHeight) * 0.62
  const dy = uy * Math.cos(c.pitch) + Math.sin(c.pitch)
  const dz = uy * Math.sin(c.pitch) - Math.cos(c.pitch)
  if (dy > -0.04) return
  const t = c.y / -dy
  pointer.tx = ux * t
  pointer.tz = dz * t
}, { passive: true })
run()

// ---- o cabeçalho ganha fundo depois da primeira tela
const header = document.querySelector('.topo')
new IntersectionObserver(([e]) => header.classList.toggle('solto', !e.isIntersecting)).observe(document.querySelector('#sentinela'))

const menu = document.querySelector('.menu')
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false })
menu.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  menu.open = false
  menu.querySelector('summary').focus()
})

// ---- o formulário abre o WhatsApp com a mensagem pronta
document.querySelector('#form').addEventListener('submit', (e) => {
  e.preventDefault()
  const d = new FormData(e.target)
  const empresa = d.get('empresa').trim()
  const texto = `Olá, sou ${d.get('nome').trim()}${empresa ? `, da ${empresa}` : ''}. ${d.get('mensagem').trim()}`
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener')
})

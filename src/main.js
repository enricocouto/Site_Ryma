import '@fontsource-variable/archivo/wdth.css'
import './style.css'
import { createWater } from './water.js'
import { createDrops } from './gotas.js'
import { vida } from './vida.js'

const WHATSAPP = '5531992950355'
const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (t) => t * t * (3 - 2 * t)

const root = document.documentElement
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const dive = $('#mergulho')
const phrase = $('.frase')
const words = $$('.frase span')
const beings = $$('.ser')
const photo = $('.foto img')
const profile = $('.perfil')
const pale = ['.clientes', '.trabalho', '.empresa'].map($)

for (const b of beings) b.querySelector('.figura').innerHTML = vida[b.dataset.ser]

const water = createWater($('#agua'), () => reduce.matches && still())
const drops = water && createDrops($('#gotas'), $('#agua'))

// ---- a rolagem decide onde a câmera está
function camera(scroll) {
  const vh = innerHeight
  const start = dive.offsetTop
  const sink = clamp(scroll / start) // da superfície até logo abaixo dela
  const stay = clamp((scroll - start) / Math.max(1, dive.offsetHeight - vh)) // entre os organismos
  const end = root.scrollHeight - vh
  const after = start + dive.offsetHeight - vh
  const deep = clamp((scroll - after) / Math.max(1, end - after))
  return {
    y: mix(1.75, -1.7, smooth(sink)) - stay * 5.2 - deep * 8,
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

// ---- mergulho: a frase acende e dá lugar aos organismos, um por vez
function stage(stay) {
  const intro = 1.15
  const at = stay * (beings.length + intro) - intro
  const out = clamp((at + 0.32) / 0.3)
  words.forEach((w, i) => { w.style.opacity = mix(0.55, 1, clamp(((at + intro) / 0.6) * words.length - i)) })
  phrase.style.opacity = 1 - out
  phrase.style.transform = `translateY(${-out * 9}vh)`
  beings.forEach((b, i) => {
    const t = at - i // 0..1 é a vez deste organismo
    const enter = i === 0 ? clamp((t + 0.06) / 0.24) : clamp((t + 0.1) / 0.24)
    const leave = i === beings.length - 1 ? 0 : clamp((t - 0.84) / 0.16)
    const on = enter > 0 && leave < 1
    b.style.visibility = on ? 'visible' : 'hidden'
    if (!on) return
    const e = 1 - Math.pow(1 - enter, 3)
    const [fig, text] = b.children
    // sobe do escuro fora de foco, como ao ajustar o microscópio
    fig.style.opacity = e * (1 - leave)
    fig.style.transform = `translateY(${(1 - e) * 26 - leave * 22}vh) scale(${mix(0.62, 1, e) + leave * 0.12 + clamp(t) * 0.05}) rotate(${(t - 0.5) * 7}deg)`
    fig.style.filter = e < 1 || leave ? `blur(${((1 - e) * 14 + leave * 9).toFixed(1)}px)` : 'none'
    text.style.opacity = clamp(enter * 1.6 - 0.6) * (1 - leave)
    text.style.transform = `translateY(${(1 - e) * 60 - leave * 40}px)`
  })
}

// ---- o que se move junto com a rolagem nas outras seções
function scrub() {
  const vh = innerHeight
  const f = photo.parentElement.getBoundingClientRect()
  if (f.bottom > 0 && f.top < vh) photo.style.transform = `translateY(${((f.top + f.height / 2) / vh - 0.5) * -9}%) scale(1.2)`
  const p = profile.getBoundingClientRect()
  profile.style.setProperty('--p', clamp((vh * 0.88 - p.top) / (vh * 0.62)).toFixed(3))
}

const lights = new Float32Array(6)
function lightBands() {
  pale.forEach((el, i) => {
    const r = el.getBoundingClientRect()
    lights[i * 2] = r.top
    lights[i * 2 + 1] = r.bottom
  })
  return lights
}

function tick(now) {
  const dt = Math.min(now - last, 100)
  last = now
  clock += dt / 1000
  const before = shown
  shown = mix(shown, scrollY, 1 - Math.exp(-dt / 90))
  const c = paint()
  stage(c.stay)
  scrub()
  if (drops) {
    const under = c.y < 0
    if (wasUnder !== null && under !== wasUnder) drops.splash(under)
    wasUnder = under
    const l = lightBands()
    // menos gotas onde o fundo é claro, para não disputar com logos e textos
    const dry = [0, 1, 2].some((i) => l[i * 2] < innerHeight * 0.5 && l[i * 2 + 1] > innerHeight * 0.5)
    drops.step(Math.min(dt, 50) / 1000, (shown - before) * (dry ? 0.3 : 1), under ? 0 : 0.7, l)
  }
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
  root.classList.toggle('anima', !reduce.matches)
  if (reduce.matches) {
    drops?.clear()
    for (const el of [phrase, photo, ...words, ...beings, ...beings.flatMap((b) => [...b.children])]) el.removeAttribute('style')
    profile.style.setProperty('--p', 1)
    addEventListener('scroll', still, { passive: true })
    still()
  } else {
    removeEventListener('scroll', still)
    last = performance.now()
    frames = slow = 0
    raf = requestAnimationFrame(tick)
  }
}

if (!water) root.classList.add('sem-webgl')
reduce.addEventListener('change', run)
document.addEventListener('visibilitychange', () => (document.hidden ? cancelAnimationFrame(raf) : run()))
addEventListener('resize', () => { water?.resize(); drops?.resize(); if (reduce.matches) still() })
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

// ---- títulos: chegam como se vistos através da água, até ela se acalmar
const NS = 'http://www.w3.org/2000/svg'
function settle(el, i) {
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('class', 'filtro')
  svg.innerHTML = `<filter id="onda${i}" x="-10%" y="-40%" width="120%" height="180%"><feTurbulence type="fractalNoise" baseFrequency=".011 .045" numOctaves="2" seed="${i + 3}"/><feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>`
  document.body.append(svg)
  const map = svg.querySelector('feDisplacementMap')
  el.style.filter = `url(#onda${i})`
  const t0 = performance.now()
  const go = (now) => {
    const t = clamp((now - t0) / 1300)
    const k = Math.pow(1 - t, 3)
    map.setAttribute('scale', (k * 95).toFixed(1))
    el.style.opacity = clamp(t * 3.2)
    if (t < 1) return requestAnimationFrame(go)
    el.removeAttribute('style')
    svg.remove()
  }
  requestAnimationFrame(go)
}
if (!reduce.matches) {
  const io = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return
    io.unobserve(e.target)
    settle(e.target, titles.indexOf(e.target))
  }), { rootMargin: '0px 0px -12% 0px' })
  const titles = $$('main h2').filter((h) => h.getBoundingClientRect().top > innerHeight)
  titles.forEach((h) => { h.style.opacity = 0; io.observe(h) })
}

// ---- cabeçalho e menu
const header = $('.topo')
// sobre as seções claras, o degradê vira uma barra sólida
const over = () => header.classList.toggle('claro', pale.some((el) => { const r = el.getBoundingClientRect(); return r.top < 60 && r.bottom > 40 }))
addEventListener('scroll', over, { passive: true })
over()
const menu = $('.menu')
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false })
menu.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  menu.open = false
  menu.querySelector('summary').focus()
})

// ---- clientes por setor: as logos se reorganizam no lugar
const filters = $$('[data-filtro]')
filters.forEach((b) => b.addEventListener('click', () => {
  const apply = () => {
    filters.forEach((o) => o.setAttribute('aria-pressed', o === b))
    $$('[data-setor]').forEach((li) => { li.hidden = b.dataset.filtro !== 'todos' && li.dataset.setor !== b.dataset.filtro })
  }
  if (document.startViewTransition && !reduce.matches) document.startViewTransition(apply)
  else apply()
}))

// ---- contato: a frase preenchida vira a mensagem do WhatsApp
const form = $('#form')
const send = $('#enviar')
function compose() {
  const v = Object.fromEntries([...new FormData(form)].map(([k, s]) => [k, s.trim()]))
  let t = 'Olá'
  if (v.nome) t += `, sou ${v.nome}`
  if (v.empresa) t += v.nome ? `, da ${v.empresa}` : `, falo da ${v.empresa}`
  t += '. '
  t += v.servico ? `Preciso de ${v.servico}` : 'Gostaria de falar sobre um projeto'
  if (v.local) t += ` em ${v.local}`
  send.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`${t}.`)}`
}
form.addEventListener('input', compose)
form.addEventListener('submit', (e) => { e.preventDefault(); send.click() })
compose()

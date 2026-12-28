import '@fontsource-variable/archivo/wdth.css'
import './style.css'
import { $, $$, clamp, smooth, reduce } from './util.js'

if ($('#agua')) import('./abertura.js')

// ---- cabeçalho: ganha fundo quando a página rola
const header = $('.topo')
const over = () => header.classList.toggle('solto', scrollY > 40)
addEventListener('scroll', over, { passive: true })
over()
const menu = $('.menu')
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false })
menu.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  menu.open = false
  $('summary', menu).focus()
})

// ---- mapa da Pampulha
const maps = $$('[data-lagoa]')
if (maps.length) import('./lagoa.js').then(({ createLake }) => maps.forEach((el) => (el.dataset.lagoa === 'rolagem' ? process : entrance)(el, createLake($('canvas', el)))))

// na página do Rafael o levantamento se desenha uma vez, ao entrar na tela
function entrance(el, lake) {
  let t = reduce.matches ? 1 : 0
  const render = () => {
    lake.draw({ margin: smooth(clamp(t / 0.16)), boat: clamp((t - 0.12) / 0.5), lines: smooth(clamp((t - 0.6) / 0.4)), fade: clamp((t - 0.62) / 0.3) * 0.72 })
    el.classList.toggle('pronto', t > 0.88)
  }
  new ResizeObserver(() => lake.resize() && render()).observe(el)
  new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return
    io.disconnect()
    if (t) return
    const t0 = performance.now()
    const go = (now) => {
      t = clamp((now - t0) / 7000)
      render()
      if (t < 1) requestAnimationFrame(go)
    }
    requestAnimationFrame(go)
  }, { threshold: 0.35 }).observe(el)
}

// em Como trabalhamos, cada etapa do texto comanda uma etapa do mapa
function process(el, lake) {
  const steps = $$('.etapas article')
  const stage = $('.palco')
  const count = $('.conta')
  const total = count.textContent
  let shown = -1
  const target = () => {
    const line = innerWidth > 1000 ? innerHeight * 0.62 : innerHeight * 0.86
    return steps.reduce((sum, s) => { const r = s.getBoundingClientRect(); return sum + clamp((line - r.top) / r.height) }, 0)
  }
  const render = (p) => {
    const n = lake.draw({ margin: smooth(clamp(0.4 + p * 0.9)), boat: clamp((p - 1.02) / 0.8), lines: smooth(clamp((p - 2.02) / 0.75)), fade: clamp((p - 2) / 0.6) * 0.8 })
    count.textContent = p > 1 && p < 1.82 ? n.toLocaleString('pt-BR') : total
    el.classList.toggle('margem', p > 0.55)
    el.classList.toggle('pronto', p > 2.6)
    stage.classList.toggle('final', p > 3.25)
    steps.forEach((s, i) => s.classList.toggle('vez', Math.min(3, Math.floor(p)) === i))
  }
  const go = () => {
    const goal = target()
    const next = reduce.matches ? goal : shown + (goal - shown) * 0.14
    if (Math.abs(next - shown) > 0.0004) render((shown = next))
    if (el.offsetHeight) requestAnimationFrame(go)
    else running = false
  }
  let running = false
  new ResizeObserver(() => {
    if (!lake.resize()) return
    render(shown < 0 ? (shown = target()) : shown)
    if (!running) { running = true; go() }
  }).observe(el)
}

// ---- serviços: índice acompanha a leitura
const index = $('.indice')
if (index) {
  const links = $$('a', index)
  const io = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.toggleAttribute('data-atual', a.hash === `#${e.target.id}`))
  }), { rootMargin: '-25% 0px -70% 0px' })
  $$('.grupo').forEach((g) => io.observe(g))
}

// ---- serviços: abas dos organismos
const tabs = $$('[role=tab]')
if (tabs.length) {
  import('./vida.js').then(({ vida }) => $$('.figura').forEach((f) => { f.innerHTML = vida[f.dataset.ser] }))
  const select = (tab) => tabs.forEach((t) => {
    const on = t === tab
    t.setAttribute('aria-selected', on)
    t.tabIndex = on ? 0 : -1
    $(`#${t.getAttribute('aria-controls')}`).hidden = !on
  })
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t))
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
      if (!d) return
      e.preventDefault()
      const next = tabs[(i + d + tabs.length) % tabs.length]
      select(next)
      next.focus()
    })
  })
}

// ---- clientes por setor: as logos se reorganizam no lugar
const filters = $$('[data-filtro]')
filters.forEach((b) => b.addEventListener('click', () => {
  const apply = () => {
    filters.forEach((o) => o.setAttribute('aria-pressed', o === b))
    $('.setor').textContent = b.dataset.texto
    $$('[data-setor]').forEach((li) => { li.hidden = b.dataset.filtro !== 'todos' && li.dataset.setor !== b.dataset.filtro })
  }
  if (!document.startViewTransition || reduce.matches) return apply()
  document.documentElement.classList.add('filtrando')
  document.startViewTransition(apply).finished.finally(() => document.documentElement.classList.remove('filtrando'))
}))

// ---- contato: a frase preenchida vira a mensagem do WhatsApp
const form = $('#form')
if (form) {
  const send = $('#enviar')
  const compose = () => {
    const v = Object.fromEntries([...new FormData(form)].map(([k, s]) => [k, s.trim()]))
    let t = 'Olá'
    if (v.nome) t += `, sou ${v.nome}`
    if (v.empresa) t += v.nome ? `, da ${v.empresa}` : `, falo da ${v.empresa}`
    t += '. '
    t += v.servico ? `Preciso de ${v.servico}` : 'Gostaria de falar sobre um projeto'
    if (v.local) t += ` em ${v.local}`
    send.href = `https://wa.me/5531992950355?text=${encodeURIComponent(`${t}.`)}`
  }
  form.addEventListener('input', compose)
  form.addEventListener('submit', (e) => { e.preventDefault(); send.click() })
  compose()
}

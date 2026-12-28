import * as React from "react"
import { gsap, asset, useIso, useReduced, clamp } from "./base"
import { Video } from "./Janela"
import { createLake } from "./lagoa.js"

const CV = "http://rymaambiental.com.br/wp-content/uploads/2019/07/Curriculo-Rafael-Resck-1.pdf"
const ARTIGO = "https://periodicos.ufmg.br/index.php/geografias/article/view/13230"

export function Rafael() {
  const box = React.useRef<HTMLElement>(null)
  const reduced = useReduced()
  useIso(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      const st = { trigger: box.current, start: "top 85%", end: "top top", scrub: 0.7 }
      gsap.fromTo(".retrato-foto", { scale: 1.16, yPercent: 7 }, { scale: 1, yPercent: 0, ease: "none", scrollTrigger: st })
      gsap.fromTo(".retrato h2 span:first-child", { xPercent: -45, opacity: 0 }, { xPercent: 0, opacity: 1, ease: "none", scrollTrigger: st })
      gsap.fromTo(".retrato h2 span:last-child", { xPercent: 45, opacity: 0 }, { xPercent: 0, opacity: 1, ease: "none", scrollTrigger: st })
      gsap.to(".retrato-foto", { yPercent: 9, ease: "none", immediateRender: false, scrollTrigger: { trigger: box.current, start: "top top", end: "bottom top", scrub: true } })
    }, box)
    return () => ctx.revert()
  }, [reduced])
  return (
    <section className="retrato" data-sec="rafael" ref={box}>
      <img className="retrato-foto" src={asset("rafael-resck.webp")} alt="Rafael Resck, de braços cruzados, sorrindo" width="1122" height="1402" />
      <div className="retrato-in">
        <h2 aria-label="Rafael Resck"><span aria-hidden="true">Rafael</span> <span aria-hidden="true">Resck</span></h2>
        <ul>
          <li>Sócio-diretor e responsável técnico da Ryma</li>
          <li>Biólogo e mestre em Ecologia pela UFMG</li>
          <li>Manejo de recursos hídricos na Unesco/IHE, em Delft, Holanda</li>
        </ul>
      </div>
    </section>
  )
}

const N = 64
const PASSO = 3 // de quantos em quantos quadros a sequência é carregada
const suave = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const metros = (u: number) => Math.min(16.17, 16.6 * suave(0.12, 0.92, u))

// O mapa do mestrado se desenha, vira relevo e a água desce até o ponto mais fundo.
export function Pampulha() {
  const sec = React.useRef<HTMLElement>(null)
  const tela = React.useRef<HTMLCanvasElement>(null)
  const mapa = React.useRef<HTMLCanvasElement>(null)
  const pontos = React.useRef<HTMLElement>(null)
  const fundo = React.useRef<HTMLElement>(null)
  const reduced = useReduced()
  React.useEffect(() => {
    const s = sec.current!, c = tela.current!, m = mapa.current!
    const ctx = c.getContext("2d")!
    const lago = createLake(m)
    let pe = false, quadros: (HTMLImageElement | null)[] = [], pedidos = false, p = -1, ultimo = -1, raf = 0, vivo = true, feito = -1

    const carregar = () => {
      pedidos = true
      quadros = Array(N).fill(null)
      const de = pe
      const pedir = (i: number) => {
        const im = new Image()
        im.onload = () => { if (vivo && de === pe) { quadros[i] = im; ultimo = -1; acordar() } }
        im.src = asset(`lagoa/${pe ? "c" : "l"}${String(i).padStart(2, "0")}.webp`)
      }
      // primeiro o começo e o fim, depois os do meio
      const ordem = [0, 63, ...[8, 4, 2, 1].flatMap((d) => Array.from({ length: N }, (_, i) => i).filter((i) => i % d === 0 && (d === 8 || i % (d * 2) !== 0)))]
      ;[...new Set(ordem)].filter((i) => i % PASSO === 0).forEach(pedir)
    }
    const medir = () => {
      const w = c.clientWidth, h = c.clientHeight
      if (!w || !h) return
      const novo = w / h < 0.9
      if (novo !== pe) { pe = novo; if (pedidos) carregar() }
      const d = Math.min(devicePixelRatio || 1, 1.5)
      c.width = Math.round(w * d); c.height = Math.round(h * d)
      // o mapa em linhas cai exatamente sobre o primeiro quadro do relevo
      const [iw, ih] = pe ? [640, 1200] : [1440, 810]
      const k = Math.max(w / iw, h / ih)
      const lado = (pe ? (18 / 26.5) * 1200 : (18 / 25.6) * 1440) * k
      m.style.width = lado + "px"
      m.style.transform = `translate(-50%, -50%) rotate(${pe ? -90 : 0}deg)`
      lago.resize()
      ultimo = -1; feito = -1
      acordar()
    }
    const alvo = () => {
      if (reduced) return 1
      const r = s.getBoundingClientRect()
      return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1)
    }
    const pintar = () => {
      const barco = clamp((p - 0.02) / 0.24, 0, 1)
      const linhas = clamp((p - 0.24) / 0.08, 0, 1)
      const some = suave(0.34, 0.42, p)
      const u = clamp((p - 0.34) / 0.54, 0, 1)
      if (Math.abs(p - feito) > 0.0004) {
        feito = p
        m.style.opacity = String(1 - some)
        if (some < 1) {
          const n = lago.draw({ margin: 1, boat: barco, lines: linhas, fade: linhas * 0.7 })
          pontos.current!.textContent = n.toLocaleString("pt-BR")
        }
        fundo.current!.textContent = metros(u).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        s.style.setProperty("--fundo", String(metros(u) / 16.17))
        s.dataset.cena = p < 0.35 ? "0" : p < 0.86 ? "1" : "2"
      }
      let i = Math.round(u * (N - 1))
      for (let d = 0; d < N && !quadros[i]; d++) { const a = Math.round(u * (N - 1)); if (quadros[a - d]) i = a - d; else if (quadros[a + d]) i = a + d }
      const im = quadros[i]
      if (im && i !== ultimo) {
        ultimo = i
        const k = Math.max(c.width / im.width, c.height / im.height)
        ctx.drawImage(im, (c.width - im.width * k) / 2, (c.height - im.height * k) / 2, im.width * k, im.height * k)
      }
    }
    const passo = () => {
      raf = 0
      const a = alvo()
      p = p < 0 ? a : p + (a - p) * 0.16
      if (Math.abs(a - p) < 0.0005) p = a
      pintar()
      if (p !== a) acordar()
    }
    const acordar = () => { if (!raf && vivo) raf = requestAnimationFrame(passo) }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !pedidos) { carregar(); acordar() } }, { rootMargin: "150% 0px" })
    io.observe(s)
    const ro = new ResizeObserver(medir)
    ro.observe(c)
    medir()
    addEventListener("scroll", acordar, { passive: true })
    return () => { vivo = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener("scroll", acordar) }
  }, [reduced])
  return (
    <section className={"pampulha" + (reduced ? " parada" : "")} data-sec="pesquisa" data-cena="0" ref={sec}>
      <div className="pampulha-palco">
        <canvas ref={tela} className="pampulha-tela" role="img" aria-label="Relevo do fundo da Lagoa da Pampulha enquanto a água desce" />
        <canvas ref={mapa} className="pampulha-mapa" aria-hidden="true" />
        <div className="pampulha-cena c0">
          <h2>E se a gente esvaziasse a Lagoa da Pampulha?</h2>
          <p><b ref={pontos}>22.183</b> pontos medidos de barco no mestrado de Rafael</p>
        </div>
        <div className="pampulha-cena c1" aria-hidden="true"><p><b><span ref={fundo as React.RefObject<HTMLSpanElement>}>0,00</span> m</b> de água a menos</p></div>
        <div className="pampulha-cena c2">
          <h3>16,17 m no ponto mais fundo</h3>
          <p>E metade da água está nos primeiros 4 metros.</p>
          <a className="cnl-pill is-lg is-light" href={ARTIGO} target="_blank" rel="noopener">Ler a pesquisa</a>
        </div>
        <div className="regua" aria-hidden="true"><i /><span>0</span><span>4</span><span>8</span><span>12</span><span>16 m</span></div>
        <small className="pampulha-nota">Relevo reconstruído do mapa de 2007, com a altura ampliada para visualização</small>
      </div>
    </section>
  )
}

const USINAS = [["Retiro Baixo", "Ferreira Gomes", "Santa Clara", "Jauru", "Itaocara I"], ["Indaiá Grande", "Paracambi", "Senhora do Porto", "Serra das Agulhas", "Jupiá"]]

export function Usinas() {
  const box = React.useRef<HTMLElement>(null)
  const reduced = useReduced()
  useIso(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".usinas-linha").forEach((l, k) => {
        const s = () => Math.max(0, l.scrollWidth - innerWidth) + innerWidth * 0.12
        gsap.fromTo(l, { x: () => (k ? -s() : innerWidth * 0.12) }, { x: () => (k ? innerWidth * 0.12 : -s()), ease: "none", scrollTrigger: { trigger: box.current, start: "top bottom", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true } })
      })
    }, box)
    return () => ctx.revert()
  }, [reduced])
  return (
    <section className="usinas" ref={box}>
      <Video nome="vertedouro" />
      <h3>Usinas no currículo de Rafael</h3>
      {USINAS.map((l, k) => <ul className="usinas-linha" key={k}>{l.map((u) => <li key={u}>{u}</li>)}</ul>)}
      <a className="cnl-pill is-lg vidro-btn" href={CV} target="_blank" rel="noopener">Ver o currículo completo</a>
    </section>
  )
}

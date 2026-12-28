import * as React from "react"
import { gsap, ScrollTrigger, useIso, useReduced } from "./base"
import { Nav } from "./Nav"
import { Hero } from "./Hero"
import { Servicos } from "./Servicos"
import { Processo } from "./Processo"
import { Empresa } from "./Empresa"
import { Rafael, Pampulha, Usinas } from "./Rafael"
import { Fosforo } from "./Fosforo"
import { Clientes, Contato, Mensagem, Rodape } from "./Secoes"

const NAV = [
  { label: "Empresa", href: "#empresa" },
  { label: "Rafael Resck", href: "#rafael" },
  { label: "Pesquisa", href: "#pesquisa" },
  { label: "Serviços", href: "#servicos" },
  { label: "Clientes", href: "#clientes" },
  { label: "Contato", href: "#contato" },
]

export default function App() {
  const raiz = React.useRef<HTMLDivElement>(null)
  const reduced = useReduced()
  const [mensagem, setMensagem] = React.useState(false)

  const ir = React.useCallback((href: string | undefined, e?: React.MouseEvent) => {
    const id = (href || "").slice(1)
    const el = raiz.current?.querySelector<HTMLElement>(`[data-sec="${id}"]`)
    if (!el) return
    e?.preventDefault()
    const topo = el.getBoundingClientRect().top + scrollY - (["empresa", "clientes", "contato"].includes(id) ? 10 : 0)
    window.scrollTo({ top: topo, behavior: reduced ? "auto" : "smooth" })
  }, [reduced])

  React.useEffect(() => {
    if (location.hash.length > 1) setTimeout(() => ir(location.hash), 400)
  }, [])

  useIso(() => {
    const r = raiz.current!
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(r)
        // abertura: o título sobe por trás das linhas e a janela se encaixa
        gsap.timeline({ defaults: { ease: "expo.out" } })
          .from(q(".cnl-nav"), { y: -24, autoAlpha: 0, duration: 1, clearProps: "transform,opacity,visibility" })
          .from(q("[data-line]"), { yPercent: 115, rotate: 2.5, duration: 1.3, stagger: 0.1 }, 0.1)
          .from(q(".cnl-hero [data-intro]"), { y: 18, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.3)
          .fromTo(q("[data-logo]"), { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "expo.inOut", clearProps: "clipPath" }, 0)

        q(".cnl-vista").forEach((v) => {
          gsap.fromTo(v, { clipPath: "inset(10% 8% 10% 8% round 36px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", ease: "none", scrollTrigger: { trigger: v, start: "top 96%", end: "top 40%", scrub: 0.5 } })
          gsap.fromTo(v.querySelector("[data-vista-media]"), { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: v, start: "top bottom", end: "bottom top", scrub: true } })
        })
        q("[data-scrub]").forEach((h) => gsap.fromTo(h.querySelectorAll("[data-word]"), { opacity: 0.16 }, { opacity: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: h, start: "top 82%", end: "bottom 55%", scrub: true } }))
        const itens = q("[data-reveal]")
        gsap.set(itens, { autoAlpha: 0, y: 28 })
        ScrollTrigger.batch(itens, { start: "top 92%", once: true, onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, overwrite: true, clearProps: "transform" }) })
        gsap.fromTo("[data-foot-word]", { yPercent: 70 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".cnl-foot-word", start: "top bottom", end: "bottom bottom", scrub: true } })
      })
    }, r)
    ScrollTrigger.sort()
    const refresh = () => ScrollTrigger.refresh()
    const raf = requestAnimationFrame(refresh)
    addEventListener("load", refresh)
    document.fonts.ready.then(refresh)
    return () => { cancelAnimationFrame(raf); removeEventListener("load", refresh); ctx.revert() }
  }, [])

  // as seções que andam de lado e a lista de clientes mudam a altura da página
  React.useEffect(() => {
    let t = 0, h = 0
    const ro = new ResizeObserver(([e]) => { const n = Math.round(e.contentRect.height); if (n === h) return; h = n; clearTimeout(t); t = window.setTimeout(() => ScrollTrigger.refresh(), 250) })
    ro.observe(raiz.current!)
    return () => { ro.disconnect(); clearTimeout(t) }
  }, [])

  return (
    <div ref={raiz} className="cnl-root" data-scheme="light">
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <Nav nav={NAV} action={{ label: "Falar com a Ryma" }} onAction={() => setMensagem(true)} onNav={ir} reduced={reduced} />
      <main id="conteudo">
        <Hero ir={ir} falar={() => setMensagem(true)} />
        <Empresa />
        <Rafael />
        <Pampulha />
        <Usinas />
        <Servicos />
        <Fosforo />
        <Processo />
        <Clientes />
        <Contato escrever={() => setMensagem(true)} />
      </main>
      <Rodape nav={NAV} ir={ir} />
      {mensagem ? <Mensagem fechar={() => setMensagem(false)} /> : null}
    </div>
  )
}

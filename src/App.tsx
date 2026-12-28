import * as React from "react"
import { gsap, ScrollTrigger, useIso, useReduced } from "./base"
import { Nav } from "./Nav"
import { Hero } from "./Hero"
import { Servicos } from "./Servicos"
import { Processo } from "./Processo"
import { Clientes, Contato, Empresa, Mensagem, Rafael, Rodape } from "./Secoes"
import { servicos } from "./dados"

const NAV = [
  { label: "Empresa", href: "#empresa" },
  { label: "Serviços", href: "#servicos" },
  { label: "Como trabalhamos", href: "#processo" },
  { label: "Clientes", href: "#clientes" },
  { label: "Rafael Resck", href: "#rafael" },
  { label: "Contato", href: "#contato" },
]

export default function App() {
  const raiz = React.useRef<HTMLDivElement>(null)
  const reduced = useReduced()
  const [mensagem, setMensagem] = React.useState(false)
  const [servico, setServico] = React.useState("diagnostico")

  const ir = React.useCallback((href: string | undefined, e?: React.MouseEvent) => {
    const id = (href || "").slice(1)
    const el = raiz.current?.querySelector<HTMLElement>(`[data-sec="${id}"]`)
    if (!el) return
    e?.preventDefault()
    if (servicos.some((g) => g.itens.some((i) => i.id === id))) setServico(id)
    // a seção presa fica dentro do espaçador criado pelo ScrollTrigger
    const topo = el.getBoundingClientRect().top + scrollY - (id === "processo" || id === "top" ? 0 : el.tagName === "LI" ? 110 : 40)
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

        // a janela da barragem abre até ocupar a tela
        const hv = r.querySelector<HTMLElement>(".cnl-hero-vista")!
        const st = { trigger: hv.closest("[data-hero-stage]"), start: "top bottom", end: "top top", scrub: 0.4 }
        gsap.fromTo(hv, { "--cnl-in": innerWidth < 700 ? "12px" : "24px", "--cnl-r": "18px" }, { "--cnl-in": "0px", "--cnl-r": "0px", ease: "none", scrollTrigger: st })
        gsap.fromTo(hv.querySelector("[data-vista-media]"), { scale: 1.14 }, { scale: 1, ease: "none", scrollTrigger: st })
        const drift = hv.querySelector("[data-vista-drift]")
        const xTo = gsap.quickTo(drift, "x", { duration: 1.2, ease: "power3.out" })
        const yTo = gsap.quickTo(drift, "y", { duration: 1.2, ease: "power3.out" })
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return
          xTo((e.clientX / innerWidth - 0.5) * -26)
          yTo((e.clientY / innerHeight - 0.5) * -16)
        }
        hv.addEventListener("pointermove", move)

        // as outras janelas se abrem de uma moldura menor e deslizam ao passar
        q(".cnl-vista:not(.cnl-hero-vista)").forEach((v) => {
          const pc = v.closest(".cnl-canvas-pin") || undefined
          const grande = v.matches(".cnl-cta-vista, .rafael-janela")
          gsap.fromTo(v, { clipPath: grande ? "inset(10% 8% 10% 8% round 36px)" : "inset(7% 5% 7% 5% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", ease: "none", scrollTrigger: { trigger: v, start: "top 96%", end: "top 40%", scrub: 0.5, pinnedContainer: pc } })
          if (!v.matches(".rafael-janela")) gsap.fromTo(v.querySelector("[data-vista-media]"), { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: v, start: "top bottom", end: "bottom top", scrub: true, pinnedContainer: pc } })
        })
        q("[data-scrub]").forEach((h) => gsap.fromTo(h.querySelectorAll("[data-word]"), { opacity: 0.16 }, { opacity: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: h, start: "top 82%", end: "bottom 55%", scrub: true } }))
        const itens = q("[data-reveal]")
        gsap.set(itens, { autoAlpha: 0, y: 28 })
        ScrollTrigger.batch(itens, { start: "top 92%", once: true, onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, overwrite: true, clearProps: "transform" }) })
        gsap.fromTo("[data-foot-word]", { yPercent: 70 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".cnl-foot-word", start: "top bottom", end: "bottom bottom", scrub: true } })
        return () => hv.removeEventListener("pointermove", move)
      })
    }, r)
    ScrollTrigger.sort()
    const refresh = () => ScrollTrigger.refresh()
    const raf = requestAnimationFrame(refresh)
    addEventListener("load", refresh)
    document.fonts.ready.then(refresh)
    return () => { cancelAnimationFrame(raf); removeEventListener("load", refresh); ctx.revert() }
  }, [])

  // abrir um serviço muda a altura da página, então os gatilhos abaixo são recalculados
  React.useEffect(() => { const t = setTimeout(() => ScrollTrigger.refresh(), 700); return () => clearTimeout(t) }, [servico])

  return (
    <div ref={raiz} className="cnl-root" data-scheme="light">
      <a className="pular" href="#conteudo">Pular para o conteúdo</a>
      <Nav nav={NAV} action={{ label: "Falar com a Ryma" }} onAction={() => setMensagem(true)} onNav={ir} reduced={reduced} />
      <main id="conteudo">
        <Hero ir={ir} falar={() => setMensagem(true)} />
        <Empresa />
        <Servicos aberto={servico} abrir={setServico} />
        <Processo />
        <Clientes />
        <Rafael />
        <Contato escrever={() => setMensagem(true)} />
      </main>
      <Rodape nav={NAV} ir={ir} />
      {mensagem ? <Mensagem fechar={() => setMensagem(false)} /> : null}
    </div>
  )
}

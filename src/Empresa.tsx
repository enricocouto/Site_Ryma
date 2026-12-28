import * as React from "react"
import { gsap, asset, useIso, useReduced } from "./base"
import { Video } from "./Janela"
import { clientes } from "./dados"

type Quadro = { foto?: string; video?: string; largo?: boolean; numero?: string; rotulo?: string }

const FITAS: Quadro[][] = [
  [{ video: "rio-alto", largo: true }, { foto: "gota", numero: "+17", rotulo: "anos de experiência" }, { foto: "floresta", largo: true }, { video: "microscopio", numero: "12", rotulo: "serviços, da coleta ao laudo" }, { foto: "chuva", largo: true }],
  [{ foto: "placa", largo: true }, { video: "represa", largo: true, numero: String(clientes.length), rotulo: "clientes em cinco setores" }, { foto: "pipeta" }, { foto: "rio", largo: true }, { video: "tubos" }],
]

const Pilula = ({ foto, video }: { foto?: string; video?: string }) => (
  <span className="pilula" data-pilula="" aria-hidden="true">{video ? <Video nome={video} /> : <img src={asset(`fotos/${foto}.webp`)} alt="" />}</span>
)

export function Empresa() {
  const box = React.useRef<HTMLElement>(null)
  const reduced = useReduced()
  useIso(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      // as fotos abrem espaço dentro da frase
      gsap.utils.toArray<HTMLElement>("[data-pilula]").forEach((p) => gsap.from(p, { width: 0, ease: "none", scrollTrigger: { trigger: p, start: "top 92%", end: "top 55%", scrub: 0.6 } }))
      // as duas fitas correm em sentidos opostos com o scroll
      gsap.utils.toArray<HTMLElement>(".fita").forEach((f, k) => {
        const sobra = () => f.scrollWidth - innerWidth
        gsap.fromTo(f, { x: () => (k ? -sobra() : 0) }, { x: () => (k ? 0 : -sobra()), ease: "none", scrollTrigger: { trigger: ".fitas", start: "top bottom", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true } })
      })
    }, box)
    return () => ctx.revert()
  }, [reduced])
  return (
    <section className="empresa" data-sec="empresa" ref={box}>
      <h2 className="frase">
        Estudamos <Pilula video="rio" /> rios, <Pilula foto="lagoa" /> lagos e <Pilula video="vertedouro" /> reservatórios para dizer como a água está.
      </h2>
      <p className="cnl-sec-text" data-reveal="">Consultoria em limnologia e qualidade das águas para os setores elétrico, de mineração e sucroenergético.</p>
      <div className="fitas">
        {FITAS.map((f, k) => (
          <div className="fita" key={k}>
            {f.map((q) => (
              <figure key={q.foto || q.video} className={q.largo ? "largo" : ""}>
                {q.video ? <Video nome={q.video} /> : <img src={asset(`fotos/${q.foto}.webp`)} alt="" loading="lazy" />}
                {q.numero ? <figcaption><b>{q.numero}</b>{q.rotulo}</figcaption> : null}
              </figure>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

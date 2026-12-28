import * as React from "react"
import { asset } from "./base"
import { Video } from "./Janela"
import { clientes, empresas } from "./dados"
import CurvedLensCarousel from "./components/ui/3d-curved-carousel"

type Ir = (href: string | undefined, e?: React.MouseEvent) => void

export function Hero({ ir, falar }: { ir: Ir; falar: () => void }) {
  return (
    <section className="cnl-hero" data-sec="top">
      <div className="abertura">
        <Video nome="superficie" av1 celular="superficie-celular" />
        <div className="abertura-in">
          <img className="abertura-logo" data-logo="" src={asset("logo-ryma-branca.svg")} alt="Ryma Recursos Hídricos" width="589" height="165" />
          <div className="abertura-texto">
            <h1 aria-label="O que esta água esconde?">
              {["O que esta água", "esconde?"].map((l) => (
                <span key={l} className="cnl-line" aria-hidden="true"><span className="cnl-line-in" data-line="">{l}</span></span>
              ))}
            </h1>
            <p data-intro="">A Ryma descobre. Somos uma consultoria que estuda rios, lagos e reservatórios para dizer como a água está, o que vive nela e o que fazer para recuperá-la.</p>
            <div className="abertura-acoes" data-intro="">
              <button className="cnl-pill is-lg is-light" onClick={() => ir("#servicos")}>Ver os serviços</button>
              <button className="cnl-pill is-lg vidro-btn" onClick={falar}>Falar com a Ryma</button>
            </div>
          </div>
        </div>
      </div>
      <CurvedLensCarousel
        slides={empresas}
        label="Quem a Ryma atende"
        aside={<a href="#clientes" onClick={(e) => ir("#clientes", e)}>Ver os {clientes.length} clientes</a>}
        className="empresas"
        height="clamp(720px, 84svh, 800px)"
        bend={0.38}
      />
    </section>
  )
}

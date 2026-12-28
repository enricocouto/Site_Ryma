import * as React from "react"
import { asset, useReduced } from "./base"

// A "janela" do template, agora com vídeo. Recebe uma lista e mostra o vídeo ativo com fusão.
export function Janela({ videos, ativo = 0, className, children, foto }: { videos?: string[]; ativo?: number; className?: string; children?: React.ReactNode; foto?: React.ReactNode }) {
  return (
    <div className={"cnl-vista " + (className || "")}>
      <div className="cnl-vista-media" data-vista-media="">
        <div className="cnl-vista-drift" data-vista-drift="">
          {foto}
          {(videos || []).map((v, k) => (
            <Video key={v} nome={v} ligado={k === ativo} />
          ))}
        </div>
      </div>
      <div className="cnl-vista-shade" aria-hidden="true" />
      {children}
    </div>
  )
}

export const Video = React.forwardRef<HTMLVideoElement, { nome: string; ligado?: boolean; av1?: boolean; celular?: string; className?: string }>(function Video({ nome, ligado = true, av1, celular, className }, fora) {
  const el = React.useRef<HTMLVideoElement | null>(null)
  const reduced = useReduced()
  const [arquivo] = React.useState(() => (celular && window.matchMedia("(max-aspect-ratio: 4/5)").matches ? celular : nome))
  React.useEffect(() => {
    const v = el.current
    if (!v) return
    v.muted = true
    if (reduced || !ligado) {
      v.pause()
      return
    }
    // toca só enquanto aparece na tela
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { rootMargin: "200px" })
    io.observe(v)
    return () => io.disconnect()
  }, [reduced, ligado])
  return (
    <video
      ref={(n) => { el.current = n; if (typeof fora === "function") fora(n); else if (fora) fora.current = n }}
      className={"cnl-img " + (className || "")}
      data-ok={ligado}
      poster={asset("video/" + arquivo + ".webp")}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
    >
      {/* AV1 guarda mais detalhe no mesmo peso; quem não lê o formato usa o segundo arquivo */}
      {av1 ? <source src={asset("video/" + arquivo + "-av1.mp4")} type='video/mp4; codecs="av01.0.12M.08"' /> : null}
      <source src={asset("video/" + arquivo + ".mp4")} type="video/mp4" />
    </video>
  )
})

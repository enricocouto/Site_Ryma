import * as React from "react"
import { asset, Icon, Pill } from "./base"

export type Item = { label: string; href?: string }

export function Nav({
  nav,
  action,
  onAction,
  onNav,
  reduced,
}: {
  nav: Item[]
  action: Item
  onAction: () => void
  onNav: (href: string | undefined, e?: React.MouseEvent) => void
  reduced: boolean
}) {
  const [scrolled, setScrolled] = React.useState(false)
  const [topo, setTopo] = React.useState(true)
  const [hidden, setHidden] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const links = React.useRef(null as HTMLDivElement | null)

  React.useEffect(() => {
    let last = window.scrollY
    const on = () => {
      const y = window.scrollY
      setScrolled(y > 8)
      setTopo(y < window.innerHeight * 0.72)
      if (y > 640 && y - last > 6) setHidden(true)
      else if (last - y > 6 || y < 640) setHidden(false)
      last = y
    }
    on()
    window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [])

  React.useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", k)
    return () => window.removeEventListener("keydown", k)
  }, [open])

  const hover = (e: React.PointerEvent | React.FocusEvent) => {
    const box = links.current
    const el = e.currentTarget as HTMLElement
    if (!box) return
    box.style.setProperty("--cnl-lx", el.offsetLeft + "px")
    box.style.setProperty("--cnl-lw", el.offsetWidth + "px")
    box.style.setProperty("--cnl-lo", "1")
  }
  const out = () => links.current && links.current.style.setProperty("--cnl-lo", "0")
  const act = (e: React.MouseEvent) => {
    if (!action.href) {
      e.preventDefault()
      onAction()
    } else onNav(action.href, e)
  }

  return (
    <header className={"cnl-nav" + (topo && !open ? " is-topo" : scrolled ? " is-scrolled" : "") + (hidden && !open ? " is-hidden" : "")}>
      <a className="cnl-brand" href="#top" onClick={(e) => onNav("#top", e)} aria-label={"Ryma Recursos Hídricos, início"}>
        <img src={asset("logo-ryma.png")} alt="" width="589" height="165" />
      </a>
      <nav className="cnl-links" ref={links} aria-label="Principal" onPointerLeave={out}>
        {nav.map((l) => (
          <a key={l.label} className="cnl-link" href={l.href || "#"} onPointerEnter={hover} onFocus={hover} onBlur={out} onClick={(e) => onNav(l.href, e)}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="cnl-nav-end">
        <Pill label={action.label} href={action.href} onClick={act} reduced={reduced} />
        <button className="cnl-burger" aria-label="Abrir menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <Icon name="menu" size={18} />
        </button>
      </div>
      {open ? (
        <div className="cnl-sheet" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="cnl-sheet-top">
            <span className="cnl-brand">
              <img src={asset("logo-ryma.png")} alt="Ryma" width="589" height="165" />
            </span>
            <button className="cnl-burger" aria-label="Fechar menu" onClick={() => setOpen(false)} autoFocus>
              <Icon name="x" size={18} />
            </button>
          </div>
          <div className="cnl-sheet-links">
            {nav.map((l, k) => (
              <a
                key={l.label}
                href={l.href || "#"}
                style={{ animationDelay: 60 + k * 50 + "ms" }}
                onClick={(e) => {
                  setOpen(false)
                  onNav(l.href, e)
                }}
              >
                {l.label}
              </a>
            ))}
          </div>
          <div className="cnl-sheet-end">
            <Pill
              label={action.label}
              size="lg"
              onClick={(e) => {
                setOpen(false)
                act(e)
              }}
            />
          </div>
        </div>
      ) : null}
    </header>
  )
}


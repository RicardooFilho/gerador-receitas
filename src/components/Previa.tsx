import { useLayoutEffect, useRef, useState, type ReactNode } from "react"

const LG = "(min-width: 1024px)"

/**
 * Encolhe as folhas para caberem inteiras na área disponível:
 * - desktop (lg+): cabe na largura E na altura da tela, sem scroll;
 * - telas menores: cabe só na largura (rola junto com a página).
 * Usa transform no conteúdo e fixa o tamanho da caixa externa, para não sobrar espaço vazio.
 */
export function Previa({ children }: { children: ReactNode }) {
  const area = useRef<HTMLDivElement>(null)
  const conteudo = useRef<HTMLDivElement>(null)
  const [tam, setTam] = useState({ s: 1, w: 0, h: 0 })

  useLayoutEffect(() => {
    const a = area.current, c = conteudo.current
    if (!a || !c) return
    const calcular = () => {
      const w = c.offsetWidth, h = c.offsetHeight // tamanho natural (transform não afeta)
      const desktop = window.matchMedia(LG).matches
      const sw = a.clientWidth / w
      const sh = desktop ? a.clientHeight / h : Infinity
      setTam({ s: Math.min(1, sw, sh), w, h })
    }
    const ro = new ResizeObserver(calcular)
    ro.observe(a)
    ro.observe(c)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={area} className="previa flex min-w-0 justify-center overflow-hidden lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)] lg:self-start">
      <div className="previa-caixa shrink-0" style={{ width: tam.w * tam.s || undefined, height: tam.h * tam.s || undefined }}>
        <div
          ref={conteudo}
          className="previa-escala flex w-max flex-col gap-6 lg:flex-row"
          style={{ transform: `scale(${tam.s})`, transformOrigin: "top left" }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

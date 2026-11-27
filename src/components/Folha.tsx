import type { CSSProperties } from "react"
import { dataBR, plural, posologia, quantidade, type Imagens, type Med, type Medico, type Paciente } from "@/lib/receita"

function Caduceu() {
  return (
    <svg viewBox="0 0 60 72" fill="none" stroke="currentColor" strokeWidth="1.6">
      <line x1="30" y1="6" x2="30" y2="70" />
      <circle cx="30" cy="5" r="3" />
      <path d="M30 14 C10 6 4 16 2 20 C12 18 20 20 30 22 M30 14 C50 6 56 16 58 20 C48 18 40 20 30 22" />
      <path d="M24 26 C40 30 40 38 30 40 C20 42 20 50 30 52 C40 54 40 62 30 64 M36 26 C20 30 20 38 30 40 C40 42 40 50 30 52 C20 54 20 62 30 64" />
    </svg>
  )
}

type Props = { via: string; medico: Medico; paciente: Paciente; meds: Med[]; imgs: Imagens }

export function Folha({ via, medico, paciente, meds, imgs }: Props) {
  const nomeMed = medico.nome || "Dr(a). Nome do Médico"
  const linhas = [paciente.nome, paciente.end, paciente.cid].filter(Boolean)
  const vias = [...new Set(meds.map((m) => m.via))]
  const f = !!imgs.fundo
  const ocCab = f && medico.ocCab, ocRod = f && medico.ocRod, ocAss = f && medico.ocAss
  const estilo: CSSProperties = f
    ? { backgroundImage: `url('${imgs.fundo}')`, padding: `${medico.topo}mm ${medico.lado}mm 20mm` }
    : {}
  const rodape = [medico.tel ? "Contato: " + medico.tel : "", medico.end].filter(Boolean).join("\n")

  return (
    <div className={"folha" + (f ? " com-fundo" : "")} style={estilo}>
      {!f && (<><div className="blob b1" /><div className="blob b2" /></>)}
      {via && <div className="via">{via}</div>}
      {!ocCab && (
        <div className="cab">
          {imgs.logo ? <img className="logo" src={imgs.logo} alt="" /> : <Caduceu />}
          <div>
            <div className="nome-med">{nomeMed}</div>
            <div className="esp">{medico.esp}</div>
          </div>
        </div>
      )}
      <div className="corpo">
        <p>{linhas.map((l, i) => <span key={i}>{i > 0 && <br />}{l}</span>)}</p>
        {meds.length > 0 && (
          <p className="bloco">Uso {vias.includes("oral") && vias.length === 1 ? "Interno - Via Oral" : "conforme indicado"}</p>
        )}
        {meds.filter((m) => m.nome).map((m) => {
          const q = quantidade(m)
          return (
            <div className="item" key={m.id}>
              <div className="item-l">
                <span>{m.nome}</span><span className="pont" /><span>{q} {plural(m.forma, +q || 2)}</span>
              </div>
              <p style={{ marginTop: "4mm" }}>{posologia(m)}</p>
            </div>
          )
        })}
        {paciente.obs && <p className="obs">{paciente.obs}</p>}
        {(paciente.cid || paciente.data) && (
          <p className="data">{paciente.cid}{paciente.cid && paciente.data ? ", " : ""}{dataBR(paciente.data)}</p>
        )}
      </div>
      {!ocAss && (
        <div className="ass">
          {imgs.ass ? <img src={imgs.ass} alt="" /> : <div style={{ height: "16mm" }} />}
          <div className="traco">{nomeMed}<br />{medico.crm}</div>
        </div>
      )}
      {ocRod ? <div style={{ height: "30mm" }} /> : <div className="rod">{rodape}</div>}
    </div>
  )
}

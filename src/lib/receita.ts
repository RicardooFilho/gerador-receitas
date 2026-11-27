// ---------- Tipos ----------
export type Med = {
  id: string
  nome: string
  forma: string
  via: string
  dose: number
  intervalo: number
  dias: number
  atb: boolean
  sn?: boolean
  extra?: string
  qtdManual: string
  posManual: string
}

export type Medico = {
  nome: string
  esp: string
  crm: string
  tel: string
  end: string
  topo: number
  lado: number
  ocCab: boolean
  ocRod: boolean
  ocAss: boolean
}

export type Paciente = { nome: string; end: string; cid: string; data: string; obs: string }

export type Imagens = { logo: string | null; ass: string | null; fundo: string | null }

export type ItemHistorico = { data: string; paciente: string; campos: Paciente; meds: Med[] }

// ---------- Modelos de medicamentos (edite à vontade) ----------
type Modelo = Omit<Med, "id" | "qtdManual" | "posManual">
export const MODELOS: Record<string, Modelo> = {
  amox: { nome: "Amoxicilina 500mg", forma: "comprimido", via: "oral", dose: 1, intervalo: 8, dias: 7, atb: true },
  azit: { nome: "Azitromicina 500mg", forma: "comprimido", via: "oral", dose: 1, intervalo: 24, dias: 5, atb: true },
  cefa: { nome: "Cefalexina 500mg", forma: "cápsula", via: "oral", dose: 1, intervalo: 6, dias: 7, atb: true },
  dipi: { nome: "Dipirona 500mg", forma: "comprimido", via: "oral", dose: 1, intervalo: 6, dias: 3, atb: false, sn: true },
  para: { nome: "Paracetamol 750mg", forma: "comprimido", via: "oral", dose: 1, intervalo: 8, dias: 3, atb: false, sn: true },
  ibu: { nome: "Ibuprofeno 600mg", forma: "comprimido", via: "oral", dose: 1, intervalo: 8, dias: 5, atb: false },
  omep: { nome: "Omeprazol 20mg", forma: "cápsula", via: "oral", dose: 1, intervalo: 24, dias: 30, atb: false, extra: "em jejum" },
  lora: { nome: "Loratadina 10mg", forma: "comprimido", via: "oral", dose: 1, intervalo: 24, dias: 7, atb: false },
}

export const FORMAS = ["comprimido", "cápsula", "gota", "ml", "colher", "ampola", "sachê", "aplicação"]
export const VIAS = ["oral", "tópica", "intramuscular", "nasal", "oftálmica", "sublingual"]

export function novoMed(mod?: Partial<Modelo>): Med {
  return {
    id: crypto.randomUUID(),
    nome: "", forma: "comprimido", via: "oral", dose: 1, intervalo: 8, dias: 7, atb: false,
    qtdManual: "", posManual: "",
    ...mod,
  }
}

// ---------- Números por extenso, gênero e plural ----------
const UNID = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"]
const DEZ = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"]

export function extenso(n: number): string {
  n = Math.round(n)
  if (n < 20) return UNID[n]
  if (n < 100) {
    const d = Math.floor(n / 10), u = n % 10
    return DEZ[d] + (u ? " e " + UNID[u] : "")
  }
  if (n === 100) return "cem"
  return String(n)
}
const extFem = (n: number) => (n === 1 ? "uma" : n === 2 ? "duas" : extenso(n))
const FEM: Record<string, boolean> = { "cápsula": true, gota: true, colher: true, ampola: true }
const qtdExtenso = (n: number, forma: string) => (FEM[forma] ? extFem(n) : extenso(n))

export function plural(f: string, n: number): string {
  if (n === 1) return f
  if (f.endsWith("ão")) return f.slice(0, -2) + "ões"
  if (f.endsWith("l")) return f.slice(0, -1) + "is"
  if (/[aeiouá]$/i.test(f)) return f + "s"
  return f + "es"
}

export function quantidade(m: Med): string | number {
  if (m.qtdManual) return m.qtdManual
  return Math.ceil((24 / m.intervalo) * m.dias * m.dose)
}

export function posologia(m: Med): string {
  if (m.posManual) return m.posManual
  const d = m.dose, h = m.intervalo, dias = m.dias
  const extra = m.extra ? ", " + m.extra : ""
  const freq = h >= 24 ? `uma vez ao dia${extra}` : `a cada ${h} (${extenso(h)}) horas${extra}`
  const sn = m.sn ? ", se dor ou febre" : ""
  return `Tomar ${d} (${qtdExtenso(d, m.forma)}) ${plural(m.forma, d)} por via ${m.via}, ${freq}${sn}, por ${dias} (${extenso(dias)}) ${dias === 1 ? "dia" : "dias"}.`
}

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]
export function dataBR(s: string): string {
  if (!s) return ""
  const [a, m, d] = s.split("-")
  return `${+d} de ${MESES[+m - 1]} de ${a}`
}

export function hojeISO(): string {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

// ---------- localStorage (mesmas chaves da versão antiga) ----------
export function ler<T>(k: string): T | null {
  try { return JSON.parse(localStorage.getItem(k) ?? "null") } catch { return null }
}
export function gravar(k: string, v: unknown) {
  try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* cota cheia ou bloqueado */ }
}

export const MEDICO_PADRAO: Medico = {
  nome: "", esp: "", crm: "", tel: "", end: "", topo: 60, lado: 18, ocCab: true, ocRod: true, ocAss: false,
}

// Formato salvo pela versão HTML: {mNome, mEsp, ..., imgs}
type MedicoSalvo = Record<string, unknown> & { imgs?: Partial<Imagens> }
export function carregarMedico(): { medico: Medico; imgs: Imagens; existe: boolean } {
  const o = ler<MedicoSalvo>("medico")
  const imgs: Imagens = { logo: null, ass: null, fundo: null, ...(o?.imgs ?? {}) }
  if (!o) return { medico: MEDICO_PADRAO, imgs, existe: false }
  const s = (k: string, def: string) => (typeof o[k] === "string" && o[k] !== "" ? (o[k] as string) : def)
  const b = (k: string, def: boolean) => (typeof o[k] === "boolean" ? (o[k] as boolean) : def)
  return {
    existe: true,
    imgs,
    medico: {
      nome: s("mNome", ""), esp: s("mEsp", ""), crm: s("mCrm", ""), tel: s("mTel", ""), end: s("mEnd", ""),
      topo: +s("mTopo", "60") || 0, lado: +s("mLado", "18") || 0,
      ocCab: b("ocCab", true), ocRod: b("ocRod", true), ocAss: b("ocAss", false),
    },
  }
}
export function salvarMedico(m: Medico, imgs: Imagens) {
  gravar("medico", {
    mNome: m.nome, mEsp: m.esp, mCrm: m.crm, mTel: m.tel, mEnd: m.end,
    mTopo: String(m.topo), mLado: String(m.lado), ocCab: m.ocCab, ocRod: m.ocRod, ocAss: m.ocAss, imgs,
  })
}

// Histórico antigo guardava campos com ids do DOM (pNome, pEnd...)
export function normalizarHistorico(h: unknown[]): ItemHistorico[] {
  return h.map((r) => {
    const x = r as Record<string, any>
    const c = x.campos ?? {}
    return {
      data: x.data ?? "",
      paciente: x.paciente ?? "",
      campos: {
        nome: c.nome ?? c.pNome ?? "", end: c.end ?? c.pEnd ?? "", cid: c.cid ?? c.pCid ?? "",
        data: c.data ?? c.pData ?? "", obs: c.obs ?? "",
      },
      meds: (x.meds ?? []).map((m: any) => ({ ...novoMed(), ...m, id: m.id ?? crypto.randomUUID() })),
    }
  })
}

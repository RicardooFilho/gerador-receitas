import type { Med } from "@/lib/receita"

/**
 * Modelos de medicamentos (edite à vontade).
 * Doses usuais para ADULTOS, como ponto de partida: o médico revisa e ajusta tudo na tela.
 * Ficaram de fora os medicamentos controlados (Portaria 344/98: psicotrópicos, opioides etc.),
 * que exigem receituário especial.
 *
 * Campos:
 *  - intervalo em horas (24 = uma vez ao dia), dias = duração
 *  - sn: "se necessário" (true = "se dor ou febre", ou um texto próprio)
 *  - continuo: uso contínuo (calcula 30 dias e escreve "uso contínuo")
 *  - extra: complemento após a frequência (ex.: "em jejum")
 *  - qtdManual / posManual: quando a regra automática não serve (dose única, frasco, pomada...)
 */
export type Modelo = Omit<Med, "id" | "qtdManual" | "posManual"> & {
  id: string
  cat: string
  qtdManual?: string
  posManual?: string
}

type Base = Omit<Modelo, "cat" | "forma" | "via" | "dose" | "atb"> & Partial<Pick<Modelo, "forma" | "via" | "dose" | "atb">>
const grupo = (cat: string, itens: Base[]): Modelo[] =>
  itens.map((m) => ({ forma: "comprimido", via: "oral", dose: 1, atb: false, ...m, cat }))

export const MODELOS: Modelo[] = [
  ...grupo("Analgésicos e antitérmicos", [
    { id: "dipi", nome: "Dipirona 500mg", intervalo: 6, dias: 3, sn: true },
    { id: "dipi1g", nome: "Dipirona 1g", intervalo: 6, dias: 3, sn: true },
    { id: "dipigt", nome: "Dipirona 500mg/ml gotas", forma: "gota", dose: 40, intervalo: 6, dias: 3, sn: true, qtdManual: "1 frasco" },
    { id: "para500", nome: "Paracetamol 500mg", intervalo: 6, dias: 3, sn: true },
    { id: "para", nome: "Paracetamol 750mg", intervalo: 8, dias: 3, sn: true },
  ]),
  ...grupo("Anti-inflamatórios e corticoides", [
    { id: "ibu400", nome: "Ibuprofeno 400mg", intervalo: 8, dias: 5 },
    { id: "ibu", nome: "Ibuprofeno 600mg", intervalo: 8, dias: 5 },
    { id: "nime", nome: "Nimesulida 100mg", intervalo: 12, dias: 5 },
    { id: "diclo", nome: "Diclofenaco sódico 50mg", intervalo: 8, dias: 5 },
    { id: "ceto", nome: "Cetoprofeno 100mg", intervalo: 12, dias: 5 },
    { id: "napro", nome: "Naproxeno 500mg", intervalo: 12, dias: 5 },
    { id: "pred", nome: "Prednisona 20mg", intervalo: 24, dias: 5, extra: "pela manhã" },
    { id: "dexa", nome: "Dexametasona 4mg", intervalo: 24, dias: 3, extra: "pela manhã" },
  ]),
  ...grupo("Antibióticos e antimicrobianos", [
    { id: "amox", nome: "Amoxicilina 500mg", forma: "cápsula", intervalo: 8, dias: 7, atb: true },
    { id: "amoxclav", nome: "Amoxicilina 875mg + Clavulanato 125mg", intervalo: 12, dias: 7, atb: true },
    { id: "azit", nome: "Azitromicina 500mg", intervalo: 24, dias: 5, atb: true },
    { id: "clari", nome: "Claritromicina 500mg", intervalo: 12, dias: 7, atb: true },
    { id: "cefa", nome: "Cefalexina 500mg", forma: "cápsula", intervalo: 6, dias: 7, atb: true },
    { id: "cipro", nome: "Ciprofloxacino 500mg", intervalo: 12, dias: 7, atb: true },
    { id: "levo", nome: "Levofloxacino 500mg", intervalo: 24, dias: 7, atb: true },
    { id: "smxtmp", nome: "Sulfametoxazol 800mg + Trimetoprima 160mg", intervalo: 12, dias: 7, atb: true },
    { id: "nitro", nome: "Nitrofurantoína 100mg", forma: "cápsula", intervalo: 6, dias: 7, atb: true },
    { id: "fosfo", nome: "Fosfomicina 3g", forma: "sachê", intervalo: 24, dias: 1, atb: true, qtdManual: "1 sachê",
      posManual: "Dissolver 1 (um) sachê em meio copo de água e tomar por via oral, em dose única, de preferência à noite, com a bexiga vazia." },
    { id: "metro", nome: "Metronidazol 400mg", intervalo: 8, dias: 7, atb: true },
    { id: "doxi", nome: "Doxiciclina 100mg", intervalo: 12, dias: 7, atb: true },
    { id: "penbenz", nome: "Benzilpenicilina benzatina 1.200.000 UI", forma: "ampola", via: "intramuscular", intervalo: 24, dias: 1, atb: true,
      qtdManual: "1 ampola", posManual: "Aplicar 1 (uma) ampola por via intramuscular profunda, em dose única." },
  ]),
  ...grupo("Antifúngicos e antiparasitários", [
    { id: "fluco", nome: "Fluconazol 150mg", forma: "cápsula", intervalo: 24, dias: 1, qtdManual: "1 cápsula",
      posManual: "Tomar 1 (uma) cápsula por via oral, em dose única." },
    { id: "albe", nome: "Albendazol 400mg", intervalo: 24, dias: 1, qtdManual: "1 comprimido",
      posManual: "Tomar 1 (um) comprimido por via oral, em dose única." },
    { id: "cetocr", nome: "Cetoconazol creme 2%", forma: "aplicação", via: "tópica", intervalo: 12, dias: 14, qtdManual: "1 bisnaga",
      posManual: "Aplicar uma fina camada na área afetada 2 (duas) vezes ao dia, por 14 (quatorze) dias." },
  ]),
  ...grupo("Antialérgicos", [
    { id: "lora", nome: "Loratadina 10mg", intervalo: 24, dias: 7 },
    { id: "deslo", nome: "Desloratadina 5mg", intervalo: 24, dias: 7 },
    { id: "ceti", nome: "Cetirizina 10mg", intervalo: 24, dias: 7, extra: "à noite" },
    { id: "fexo", nome: "Fexofenadina 180mg", intervalo: 24, dias: 7 },
    { id: "dexclor", nome: "Dexclorfeniramina 2mg", intervalo: 8, dias: 5 },
  ]),
  ...grupo("Gastrointestinais", [
    { id: "omep", nome: "Omeprazol 20mg", forma: "cápsula", intervalo: 24, dias: 30, extra: "em jejum" },
    { id: "panto", nome: "Pantoprazol 40mg", intervalo: 24, dias: 30, extra: "em jejum" },
    { id: "ondan", nome: "Ondansetrona 8mg", intervalo: 8, dias: 3, sn: "se náusea ou vômito" },
    { id: "bromo", nome: "Bromoprida 10mg", forma: "cápsula", intervalo: 8, dias: 3, sn: "se náusea ou vômito" },
    { id: "metoclo", nome: "Metoclopramida 10mg", intervalo: 8, dias: 3, sn: "se náusea ou vômito" },
    { id: "escop", nome: "Butilbrometo de escopolamina 10mg", intervalo: 8, dias: 3, sn: "se cólica" },
    { id: "simet", nome: "Simeticona 40mg", intervalo: 8, dias: 5, sn: "se gases ou desconforto abdominal" },
  ]),
  ...grupo("Hipertensão e coração (uso contínuo)", [
    { id: "losar", nome: "Losartana potássica 50mg", intervalo: 24, dias: 30, continuo: true },
    { id: "enala", nome: "Enalapril 10mg", intervalo: 12, dias: 30, continuo: true },
    { id: "capto", nome: "Captopril 25mg", intervalo: 12, dias: 30, continuo: true },
    { id: "anlo", nome: "Anlodipino 5mg", intervalo: 24, dias: 30, continuo: true },
    { id: "hctz", nome: "Hidroclorotiazida 25mg", intervalo: 24, dias: 30, continuo: true, extra: "pela manhã" },
    { id: "ateno", nome: "Atenolol 50mg", intervalo: 24, dias: 30, continuo: true },
    { id: "propra", nome: "Propranolol 40mg", intervalo: 12, dias: 30, continuo: true },
    { id: "furo", nome: "Furosemida 40mg", intervalo: 24, dias: 30, continuo: true, extra: "pela manhã" },
    { id: "espiro", nome: "Espironolactona 25mg", intervalo: 24, dias: 30, continuo: true },
    { id: "aas", nome: "Ácido acetilsalicílico 100mg", intervalo: 24, dias: 30, continuo: true, extra: "após o almoço" },
    { id: "sinva", nome: "Sinvastatina 20mg", intervalo: 24, dias: 30, continuo: true, extra: "à noite" },
    { id: "atorva", nome: "Atorvastatina 20mg", intervalo: 24, dias: 30, continuo: true },
  ]),
  ...grupo("Diabetes e tireoide (uso contínuo)", [
    { id: "metf", nome: "Metformina 850mg", intervalo: 12, dias: 30, continuo: true, extra: "após as refeições" },
    { id: "glib", nome: "Glibenclamida 5mg", intervalo: 24, dias: 30, continuo: true, extra: "antes do café da manhã" },
    { id: "levot", nome: "Levotiroxina sódica 50mcg", intervalo: 24, dias: 30, continuo: true, extra: "em jejum, 30 minutos antes do café da manhã" },
  ]),
  ...grupo("Respiratórios", [
    { id: "salbu", nome: "Salbutamol 100mcg/dose spray", forma: "aplicação", via: "inalatória", dose: 2, intervalo: 6, dias: 5, qtdManual: "1 frasco",
      posManual: "Inalar 2 (dois) jatos por via inalatória a cada 6 (seis) horas, se falta de ar ou chiado." },
    { id: "soro", nome: "Cloreto de sódio 0,9% solução nasal", forma: "aplicação", via: "nasal", intervalo: 6, dias: 7, qtdManual: "1 frasco",
      posManual: "Aplicar 2 (dois) jatos em cada narina a cada 6 (seis) horas, por 7 (sete) dias." },
  ]),
  ...grupo("Vitaminas e suplementos", [
    { id: "ferro", nome: "Sulfato ferroso 40mg de ferro elementar", intervalo: 24, dias: 30, extra: "30 minutos antes do almoço" },
    { id: "folico", nome: "Ácido fólico 5mg", intervalo: 24, dias: 30 },
  ]),
]

export const GRUPOS_MODELOS = [...new Set(MODELOS.map((m) => m.cat))].map((cat) => ({
  value: cat,
  items: MODELOS.filter((m) => m.cat === cat),
}))

/** Busca sem acento e sem maiúsculas, no nome e na categoria. */
const normalizar = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
export function filtrarModelo(m: Modelo, busca: string) {
  const q = normalizar(busca.trim())
  if (!q) return true
  const alvo = normalizar(m.nome + " " + m.cat)
  return q.split(/\s+/).every((p) => alvo.includes(p))
}

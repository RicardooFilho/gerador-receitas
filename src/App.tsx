import { useEffect, useId, useState, type ReactNode } from "react"
import { ChevronDown, FileImage, History, Pill, Plus, Printer, RotateCcw, Stethoscope, Trash2, TriangleAlert, User } from "lucide-react"
import { CampoImagem } from "@/components/CampoImagem"
import { BuscaMedicamento } from "@/components/BuscaMedicamento"
import { Folha } from "@/components/Folha"
import { Previa } from "@/components/Previa"
import { Secao } from "@/components/Secao"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import {
  carregarMedico, dataBR, FORMAS, gravar, hojeISO, ler, normalizarHistorico, novoMed, salvarMedico, VIAS,
  type Imagens, type ItemHistorico, type Med, type Medico, type Paciente,
} from "@/lib/receita"

const PACIENTE_VAZIO = (): Paciente => ({ nome: "", end: "", cid: "", data: hojeISO(), obs: "" })

// ---------- Pequenos helpers de UI ----------
function Campo({ label, children, className }: { label: string; children: (id: string) => ReactNode; className?: string }) {
  const id = useId()
  return (
    <div className={"grid gap-1.5 " + (className ?? "")}>
      <Label htmlFor={id} className="text-xs text-muted-foreground">{label}</Label>
      {children(id)}
    </div>
  )
}

function Escolha({ value, opcoes, onChange }: { value: string; opcoes: string[]; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={(v) => v && onChange(v as string)}>
      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
      <SelectContent>{opcoes.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
    </Select>
  )
}

function Marcar({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <Label className="flex items-center gap-2 text-sm font-normal">
      <Checkbox checked={checked} onCheckedChange={(c) => onChange(!!c)} />
      {children}
    </Label>
  )
}

// ---------- Card de medicamento ----------
function MedCard({ m, i, onChange, onRemove }: { m: Med; i: number; onChange: (p: Partial<Med>) => void; onRemove: () => void }) {
  const num = (v: string) => +v || 0
  return (
    <div className="grid gap-3 rounded-lg border bg-muted/30 p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold">#{i + 1}</span>
        <Button variant="ghost" size="icon-sm" onClick={onRemove} aria-label="Remover medicamento"><Trash2 /></Button>
      </div>
      <Campo label="Medicamento e concentração">{(id) => <Input id={id} value={m.nome} onChange={(e) => onChange({ nome: e.target.value })} />}</Campo>
      <div className="grid grid-cols-2 gap-2">
        <Campo label="Forma">{() => <Escolha value={m.forma} opcoes={FORMAS} onChange={(forma) => onChange({ forma })} />}</Campo>
        <Campo label="Via">{() => <Escolha value={m.via} opcoes={VIAS} onChange={(via) => onChange({ via })} />}</Campo>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Campo label="Dose por tomada">{(id) => <Input id={id} type="number" min={0} step={0.5} value={m.dose} onChange={(e) => onChange({ dose: num(e.target.value) })} />}</Campo>
        <Campo label="A cada (horas)">{(id) => <Input id={id} type="number" min={1} value={m.intervalo} onChange={(e) => onChange({ intervalo: num(e.target.value) })} />}</Campo>
        <Campo label="Por (dias)">{(id) => <Input id={id} type="number" min={1} value={m.dias} onChange={(e) => onChange({ dias: num(e.target.value) })} />}</Campo>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        <Marcar checked={m.atb} onChange={(atb) => onChange({ atb })}>Antimicrobiano (gera 2 vias)</Marcar>
        <Marcar checked={!!m.continuo} onChange={(continuo) => onChange({ continuo })}>Uso contínuo</Marcar>
      </div>
      <Collapsible>
        <CollapsibleTrigger className="group flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground">
          <ChevronDown className="size-3.5 transition-transform group-data-[panel-open]:rotate-180" /> Ajustes manuais
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2 grid gap-3">
          <Campo label="Quantidade total (vazio = calcular)">{(id) => <Input id={id} value={m.qtdManual} placeholder="calculada automaticamente" onChange={(e) => onChange({ qtdManual: e.target.value })} />}</Campo>
          <Campo label="Posologia (vazio = gerar)">{(id) => <Textarea id={id} value={m.posManual} placeholder="gerada automaticamente" onChange={(e) => onChange({ posManual: e.target.value })} />}</Campo>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}

// ---------- App ----------
const inicial = carregarMedico()

export default function App() {
  const [medico, setMedico] = useState<Medico>(inicial.medico)
  const [imgs, setImgs] = useState<Imagens>(inicial.imgs)
  const [paciente, setPaciente] = useState<Paciente>(PACIENTE_VAZIO)
  const [meds, setMeds] = useState<Med[]>([])
  const [hist, setHist] = useState<ItemHistorico[]>(() => normalizarHistorico(ler<unknown[]>("historico") ?? []))

  useEffect(() => salvarMedico(medico, imgs), [medico, imgs])

  const med = (p: Partial<Medico>) => setMedico((m) => ({ ...m, ...p }))
  const pac = (p: Partial<Paciente>) => setPaciente((x) => ({ ...x, ...p }))
  const img = (k: keyof Imagens) => (url: string | null) => setImgs((x) => ({ ...x, [k]: url }))
  const temAtb = meds.some((m) => m.atb)

  function imprimir() {
    const h = [{ data: dataBR(paciente.data), paciente: paciente.nome, campos: paciente, meds: structuredClone(meds) }, ...hist].slice(0, 50)
    gravar("historico", h)
    setHist(h)
    // espera o React aplicar o estado antes de abrir o diálogo de impressão
    requestAnimationFrame(() => window.print())
  }
  function novaReceita() { setPaciente(PACIENTE_VAZIO()); setMeds([]) }
  function abrirHist(r: ItemHistorico) { setPaciente({ ...r.campos }); setMeds(structuredClone(r.meds)) }

  const props = { medico, paciente, meds, imgs }

  return (
    <div className="app mx-auto grid max-w-[1400px] grid-cols-[minmax(0,1fr)] gap-6 p-4 sm:p-6 lg:grid-cols-[420px_minmax(0,1fr)]">
      <div className="no-print grid h-fit gap-4">
        <div>
          <h1 className="text-xl font-semibold">Gerador de Receitas</h1>
          <p className="text-sm text-muted-foreground">Preencha os campos, confira a prévia e clique em Imprimir ou salvar PDF.</p>
        </div>

        <Secao id="medico" titulo="Dados do médico" icone={Stethoscope} abertaPadrao={!inicial.existe}>
          <Campo label="Nome">{(id) => <Input id={id} value={medico.nome} placeholder="Dra. Nome Sobrenome" onChange={(e) => med({ nome: e.target.value })} />}</Campo>
          <Campo label="Especialidade">{(id) => <Input id={id} value={medico.esp} placeholder="médica Clínico Geral" onChange={(e) => med({ esp: e.target.value })} />}</Campo>
          <div className="grid grid-cols-2 gap-2">
            <Campo label="CRM">{(id) => <Input id={id} value={medico.crm} placeholder="CRM UF - 0000" onChange={(e) => med({ crm: e.target.value })} />}</Campo>
            <Campo label="Telefone">{(id) => <Input id={id} value={medico.tel} placeholder="(00) 0000-0000" onChange={(e) => med({ tel: e.target.value })} />}</Campo>
          </div>
          <Campo label="Endereço (rodapé, uma linha por item)">{(id) => <Textarea id={id} value={medico.end} placeholder={"Rua Exemplo, 123\nCidade"} onChange={(e) => med({ end: e.target.value })} />}</Campo>
          <div className="grid grid-cols-2 gap-2">
            <CampoImagem label="Logo (opcional)" valor={imgs.logo} onChange={img("logo")} />
            <CampoImagem label="Assinatura (PNG, opcional)" valor={imgs.ass} onChange={img("ass")} />
          </div>
        </Secao>

        <Secao id="fundo" titulo="Fundo da receita" icone={FileImage}>
          <CampoImagem label="Papel timbrado" valor={imgs.fundo} onChange={img("fundo")} />
          {imgs.fundo && (
            <>
              <Marcar checked={medico.ocCab} onChange={(ocCab) => med({ ocCab })}>Ocultar cabeçalho gerado (o fundo já tem logo e nome)</Marcar>
              <Marcar checked={medico.ocRod} onChange={(ocRod) => med({ ocRod })}>Ocultar rodapé gerado (o fundo já tem contato)</Marcar>
              <Marcar checked={medico.ocAss} onChange={(ocAss) => med({ ocAss })}>Ocultar bloco de assinatura</Marcar>
              <div className="grid grid-cols-2 gap-2">
                <Campo label="Texto começa a (mm do topo)">{(id) => <Input id={id} type="number" min={0} max={250} value={medico.topo} onChange={(e) => med({ topo: +e.target.value || 0 })} />}</Campo>
                <Campo label="Margem lateral (mm)">{(id) => <Input id={id} type="number" min={0} max={60} value={medico.lado} onChange={(e) => med({ lado: +e.target.value || 0 })} />}</Campo>
              </div>
            </>
          )}
        </Secao>

        <Secao id="paciente" titulo="Paciente" icone={User}>
          <Campo label="Nome">{(id) => <Input id={id} value={paciente.nome} placeholder="Sra. Maria Clara de Oliveira" onChange={(e) => pac({ nome: e.target.value })} />}</Campo>
          <Campo label="Endereço">{(id) => <Input id={id} value={paciente.end} placeholder="Rua: Silva de Souza" onChange={(e) => pac({ end: e.target.value })} />}</Campo>
          <div className="grid grid-cols-2 gap-2">
            <Campo label="Cidade">{(id) => <Input id={id} value={paciente.cid} placeholder="Ponta Porã" onChange={(e) => pac({ cid: e.target.value })} />}</Campo>
            <Campo label="Data">{(id) => <Input id={id} type="date" value={paciente.data} onChange={(e) => pac({ data: e.target.value })} />}</Campo>
          </div>
        </Secao>

        <Secao id="medicamentos" titulo="Medicamentos" icone={Pill} contador={meds.length}>
          <BuscaMedicamento onEscolher={({ id: _id, cat: _cat, ...m }) => setMeds((x) => [...x, novoMed(m)])} />
          {meds.map((m, i) => (
            <MedCard key={m.id} m={m} i={i}
              onChange={(p) => setMeds((x) => x.map((y) => (y.id === m.id ? { ...y, ...p } : y)))}
              onRemove={() => setMeds((x) => x.filter((y) => y.id !== m.id))} />
          ))}
          <Button variant="outline" className="w-fit" onClick={() => setMeds((x) => [...x, novoMed()])}><Plus /> Medicamento em branco</Button>
          <Separator />
          <Campo label="Observações (opcional)">{(id) => <Textarea id={id} value={paciente.obs} placeholder="Ex.: Retornar em 7 dias." onChange={(e) => pac({ obs: e.target.value })} />}</Campo>
        </Secao>

        {/* Ações ficam fora das seções para continuarem visíveis com tudo recolhido */}
        {temAtb && (
          <Alert>
            <TriangleAlert />
            <AlertDescription>
              Há antimicrobiano na receita. A RDC 471/2021 exige <b>2 vias</b> (uma fica retida na farmácia), por isso a impressão sai em duplicata. A receita vale por 10 dias.
            </AlertDescription>
          </Alert>
        )}
        <div className="flex flex-wrap gap-2">
          <Button size="lg" onClick={imprimir}><Printer /> Imprimir ou salvar PDF</Button>
          <Button size="lg" variant="outline" onClick={novaReceita}><RotateCcw /> Nova receita</Button>
        </div>

        <Secao id="historico" titulo="Histórico" icone={History} contador={hist.length}>
          {hist.length === 0 ? (
            <p className="text-sm italic text-muted-foreground">Nenhuma receita ainda.</p>
          ) : (
            <ScrollArea className="h-48">
              <div className="grid pr-3">
                {hist.map((r, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 border-b py-1.5 text-sm last:border-0">
                    <span className="truncate">{r.data} · {r.paciente || "(sem nome)"} · {r.meds.length} item(ns)</span>
                    <Button variant="ghost" size="sm" onClick={() => abrirHist(r)}>abrir</Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </Secao>
      </div>

      {/* No desktop a prévia fica fixa e encolhe para caber inteira na tela */}
      <Previa>
        {temAtb ? (
          <>
            <Folha via="1ª via - Farmácia" {...props} />
            <Folha via="2ª via - Paciente" {...props} />
          </>
        ) : (
          <Folha via="" {...props} />
        )}
      </Previa>
    </div>
  )
}

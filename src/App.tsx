import { useEffect, useId, useState, type ReactNode } from "react"
import { ChevronDown, Plus, Printer, RotateCcw, Settings, Trash2, TriangleAlert } from "lucide-react"
import { Folha } from "@/components/Folha"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import {
  carregarMedico, dataBR, FORMAS, gravar, hojeISO, ler, MODELOS, normalizarHistorico, novoMed, salvarMedico, VIAS,
  type Imagens, type ItemHistorico, type Med, type Medico, type Paciente,
} from "@/lib/receita"

const PACIENTE_VAZIO = (): Paciente => ({ nome: "", end: "", cid: "", data: hojeISO(), obs: "" })
const ITENS_MODELO = Object.entries(MODELOS).map(([value, m]) => ({ value, label: m.nome }))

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

function lerArquivo(file: File | undefined, cb: (url: string) => void) {
  if (!file) return
  const r = new FileReader()
  r.onload = () => cb(r.result as string)
  r.readAsDataURL(file)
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
      <Marcar checked={m.atb} onChange={(atb) => onChange({ atb })}>Antimicrobiano (gera 2 vias)</Marcar>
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
  const [modelo, setModelo] = useState("amox")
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
    <div className="app mx-auto grid max-w-[1400px] gap-6 p-4 sm:p-6 lg:grid-cols-[420px_1fr]">
      <div className="no-print grid h-fit gap-4">
        <div>
          <h1 className="text-xl font-semibold">Gerador de Receitas</h1>
          <p className="text-sm text-muted-foreground">Preencha os campos, confira a prévia e clique em Imprimir ou salvar PDF.</p>
        </div>

        <Card>
          <Collapsible defaultOpen={!inicial.existe}>
            <CardHeader>
              <CollapsibleTrigger className="group flex w-full items-center justify-between text-left">
                <CardTitle className="flex items-center gap-2"><Settings className="size-4" /> Dados do médico</CardTitle>
                <ChevronDown className="size-4 text-muted-foreground transition-transform group-data-[panel-open]:rotate-180" />
              </CollapsibleTrigger>
              <CardDescription>Salvos neste navegador.</CardDescription>
            </CardHeader>
            <CollapsibleContent>
              <CardContent className="grid gap-3 pt-3">
                <Campo label="Nome">{(id) => <Input id={id} value={medico.nome} placeholder="Dra. Nome Sobrenome" onChange={(e) => med({ nome: e.target.value })} />}</Campo>
                <Campo label="Especialidade">{(id) => <Input id={id} value={medico.esp} placeholder="médica Clínico Geral" onChange={(e) => med({ esp: e.target.value })} />}</Campo>
                <div className="grid grid-cols-2 gap-2">
                  <Campo label="CRM">{(id) => <Input id={id} value={medico.crm} placeholder="CRM UF - 0000" onChange={(e) => med({ crm: e.target.value })} />}</Campo>
                  <Campo label="Telefone">{(id) => <Input id={id} value={medico.tel} placeholder="(00) 0000-0000" onChange={(e) => med({ tel: e.target.value })} />}</Campo>
                </div>
                <Campo label="Endereço (rodapé, uma linha por item)">{(id) => <Textarea id={id} value={medico.end} placeholder={"Rua Exemplo, 123\nCidade"} onChange={(e) => med({ end: e.target.value })} />}</Campo>
                <div className="grid grid-cols-2 gap-2">
                  <Campo label="Logo (opcional)">{(id) => <Input id={id} type="file" accept="image/*" onChange={(e) => lerArquivo(e.target.files?.[0], img("logo"))} />}</Campo>
                  <Campo label="Assinatura (PNG, opcional)">{(id) => <Input id={id} type="file" accept="image/*" onChange={(e) => lerArquivo(e.target.files?.[0], img("ass"))} />}</Campo>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" disabled={!imgs.logo} onClick={() => img("logo")(null)}>Remover logo</Button>
                  <Button variant="outline" size="sm" disabled={!imgs.ass} onClick={() => img("ass")(null)}>Remover assinatura</Button>
                </div>
              </CardContent>
            </CollapsibleContent>
          </Collapsible>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fundo da receita</CardTitle>
            <CardDescription>Imagem do papel timbrado (PNG/JPG), de preferência em branco, sem texto do paciente.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Input type="file" accept="image/*" aria-label="Imagem de fundo" onChange={(e) => lerArquivo(e.target.files?.[0], img("fundo"))} />
            {imgs.fundo && (
              <>
                <Marcar checked={medico.ocCab} onChange={(ocCab) => med({ ocCab })}>Ocultar cabeçalho gerado (o fundo já tem logo e nome)</Marcar>
                <Marcar checked={medico.ocRod} onChange={(ocRod) => med({ ocRod })}>Ocultar rodapé gerado (o fundo já tem contato)</Marcar>
                <Marcar checked={medico.ocAss} onChange={(ocAss) => med({ ocAss })}>Ocultar bloco de assinatura</Marcar>
                <div className="grid grid-cols-2 gap-2">
                  <Campo label="Texto começa a (mm do topo)">{(id) => <Input id={id} type="number" min={0} max={250} value={medico.topo} onChange={(e) => med({ topo: +e.target.value || 0 })} />}</Campo>
                  <Campo label="Margem lateral (mm)">{(id) => <Input id={id} type="number" min={0} max={60} value={medico.lado} onChange={(e) => med({ lado: +e.target.value || 0 })} />}</Campo>
                </div>
                <Button variant="outline" size="sm" className="w-fit" onClick={() => img("fundo")(null)}>Remover fundo</Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Paciente</CardTitle></CardHeader>
          <CardContent className="grid gap-3">
            <Campo label="Nome">{(id) => <Input id={id} value={paciente.nome} placeholder="Sra. Maria Clara de Oliveira" onChange={(e) => pac({ nome: e.target.value })} />}</Campo>
            <Campo label="Endereço">{(id) => <Input id={id} value={paciente.end} placeholder="Rua: Silva de Souza" onChange={(e) => pac({ end: e.target.value })} />}</Campo>
            <div className="grid grid-cols-2 gap-2">
              <Campo label="Cidade">{(id) => <Input id={id} value={paciente.cid} placeholder="Ponta Porã" onChange={(e) => pac({ cid: e.target.value })} />}</Campo>
              <Campo label="Data">{(id) => <Input id={id} type="date" value={paciente.data} onChange={(e) => pac({ data: e.target.value })} />}</Campo>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Medicamentos</CardTitle></CardHeader>
          <CardContent className="grid gap-3">
            <Campo label="Adicionar a partir de modelo">{() => (
              <div className="flex gap-2">
                <Select items={ITENS_MODELO} value={modelo} onValueChange={(v) => v && setModelo(v as string)}>
                  <SelectTrigger className="flex-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{ITENS_MODELO.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
                </Select>
                <Button onClick={() => setMeds((x) => [...x, novoMed(MODELOS[modelo])])}><Plus /> Adicionar</Button>
              </div>
            )}</Campo>
            {meds.map((m, i) => (
              <MedCard key={m.id} m={m} i={i}
                onChange={(p) => setMeds((x) => x.map((y) => (y.id === m.id ? { ...y, ...p } : y)))}
                onRemove={() => setMeds((x) => x.filter((y) => y.id !== m.id))} />
            ))}
            <Button variant="outline" className="w-fit" onClick={() => setMeds((x) => [...x, novoMed()])}><Plus /> Medicamento em branco</Button>
            <Separator />
            <Campo label="Observações (opcional)">{(id) => <Textarea id={id} value={paciente.obs} placeholder="Ex.: Retornar em 7 dias." onChange={(e) => pac({ obs: e.target.value })} />}</Campo>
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Histórico</CardTitle></CardHeader>
          <CardContent>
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
          </CardContent>
        </Card>
      </div>

      <div className="previa flex flex-col items-center gap-6 overflow-x-auto">
        {temAtb ? (
          <>
            <Folha via="1ª via - Farmácia" {...props} />
            <Folha via="2ª via - Paciente" {...props} />
          </>
        ) : (
          <Folha via="" {...props} />
        )}
      </div>
    </div>
  )
}

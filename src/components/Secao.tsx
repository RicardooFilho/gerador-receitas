import { useState, type ReactNode } from "react"
import { ChevronDown, type LucideIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { gravar, ler } from "@/lib/receita"

// Lembra quais seções o usuário deixou abertas/fechadas (só neste navegador)
const CHAVE = "secoes"
const salvo = ler<Record<string, boolean>>(CHAVE) ?? {}

type Props = {
  id: string
  titulo: string
  icone: LucideIcon
  descricao?: ReactNode
  contador?: number
  abertaPadrao?: boolean
  children: ReactNode
}

export function Secao({ id, titulo, icone: Icone, descricao, contador, abertaPadrao = true, children }: Props) {
  const [aberta, setAberta] = useState(salvo[id] ?? abertaPadrao)
  function alternar(v: boolean) {
    setAberta(v)
    salvo[id] = v
    gravar(CHAVE, salvo)
  }

  return (
    <Card>
      <Collapsible open={aberta} onOpenChange={alternar}>
        <CardHeader>
          <CollapsibleTrigger className="group flex w-full items-center justify-between gap-2 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            <CardTitle className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                <Icone className="size-4" />
              </span>
              {titulo}
              {!!contador && <Badge variant="secondary">{contador}</Badge>}
            </CardTitle>
            <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[panel-open]:rotate-180" />
          </CollapsibleTrigger>
          {descricao && <CardDescription>{descricao}</CardDescription>}
        </CardHeader>
        <CollapsibleContent>
          <CardContent className="grid gap-3 pt-3">{children}</CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

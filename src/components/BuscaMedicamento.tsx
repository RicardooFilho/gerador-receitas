import { Search } from "lucide-react"
import {
  Combobox, ComboboxCollection, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxLabel, ComboboxList,
} from "@/components/ui/combobox"
import { filtrarModelo, GRUPOS_MODELOS, type Modelo } from "@/lib/modelos"

type Props = { onEscolher: (m: Modelo) => void }

/** Campo de busca de medicamentos: digite parte do nome (sem acento funciona) e escolha para adicionar. */
export function BuscaMedicamento({ onEscolher }: Props) {
  return (
    <Combobox<Modelo>
      items={GRUPOS_MODELOS}
      value={null}
      autoHighlight
      onValueChange={(m) => m && onEscolher(m)}
      itemToStringLabel={(m) => m.nome}
      filter={(m, q) => filtrarModelo(m, q)}
    >
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
        <ComboboxInput placeholder="Buscar medicamento (ex.: dipirona, amoxicilina)" className="w-full [&_input]:pl-8" />
      </div>
      <ComboboxContent>
        <ComboboxEmpty>Nenhum medicamento encontrado. Use “Medicamento em branco”.</ComboboxEmpty>
        <ComboboxList>
          {(grupo: (typeof GRUPOS_MODELOS)[number]) => (
            <ComboboxGroup key={grupo.value} items={grupo.items}>
              <ComboboxLabel>{grupo.value}</ComboboxLabel>
              <ComboboxCollection>
                {(m: Modelo) => (
                  <ComboboxItem key={m.id} value={m}>
                    {m.nome}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

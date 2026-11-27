import { useRef } from "react"
import { ImageUp, RefreshCw, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"

type Props = { label: string; valor: string | null; onChange: (url: string | null) => void }

/** Seletor de imagem: botão no lugar do input nativo, com miniatura, trocar e remover. */
export function CampoImagem({ label, valor, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null)

  function escolher(file: File | undefined) {
    if (!file) return
    const r = new FileReader()
    r.onload = () => onChange(r.result as string)
    r.readAsDataURL(file)
  }

  return (
    <div className="grid gap-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { escolher(e.target.files?.[0]); e.target.value = "" }}
      />
      {valor ? (
        <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-1.5">
          <img src={valor} alt="" className="h-9 w-12 shrink-0 rounded border bg-white object-contain" />
          <span className="flex-1 truncate text-xs text-muted-foreground">Imagem carregada</span>
          <Button variant="ghost" size="icon-sm" onClick={() => input.current?.click()} aria-label={`Trocar ${label}`} title="Trocar">
            <RefreshCw />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => onChange(null)} aria-label={`Remover ${label}`} title="Remover">
            <Trash2 />
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          className="h-12 w-full border-dashed text-muted-foreground hover:border-primary hover:text-primary"
          onClick={() => input.current?.click()}
        >
          <ImageUp /> Escolher imagem
        </Button>
      )}
    </div>
  )
}

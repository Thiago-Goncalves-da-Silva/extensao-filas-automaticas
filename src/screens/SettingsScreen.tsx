import { useState } from "react"
import { ArrowLeft, Settings, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { ApiConfig } from "@/types"

interface Props {
  config: ApiConfig
  onSave: (config: ApiConfig) => void
  onBack: () => void
}

export function SettingsScreen({ config, onSave, onBack }: Props) {
  const [draft, setDraft] = useState<ApiConfig>(config)
  const [saved, setSaved] = useState(false)

  const update = (patch: Partial<ApiConfig>) => {
    setDraft((prev) => ({ ...prev, ...patch }))
    setSaved(false)
  }

  const handleSave = () => {
    onSave(draft)
    setSaved(true)
  }

  return (
    <div className="flex flex-col gap-5 p-4">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon-sm" onClick={onBack} aria-label="Voltar">
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div className="flex items-center gap-2">
          <Settings className="w-4 h-4 text-primary" />
          <h2 className="font-semibold">Configurações da API</h2>
        </div>
      </div>

      <p className="text-sm text-muted-foreground -mt-2">
        Configure as credenciais usadas para criar filas e regras. Ficam salvas no navegador.
      </p>

      <div className="space-y-2">
        <Label htmlFor="url">URL da API</Label>
        <Input
          id="url"
          placeholder="https://exemplo.http.msging.net/commands"
          value={draft.url}
          onChange={(e) => update({ url: e.target.value })}
        />
        <p className="text-xs text-muted-foreground">
          Exemplo: https://bllenterprise.http.msging.net/commands
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="authKey">Authorization Key</Label>
        <Input
          id="authKey"
          type="password"
          placeholder="Key xxxxxxxxxxxxxxxx"
          value={draft.authKey}
          onChange={(e) => update({ authKey: e.target.value })}
        />
        <p className="text-xs text-muted-foreground">Formato: Key [sua-chave-aqui]</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="ownerIdentity">Owner Identity</Label>
        <Input
          id="ownerIdentity"
          placeholder="exemplo@msging.net"
          value={draft.ownerIdentity}
          onChange={(e) => update({ ownerIdentity: e.target.value })}
        />
        <p className="text-xs text-muted-foreground">Identificador do proprietário das filas</p>
      </div>

      <Button onClick={handleSave} className="gap-2">
        {saved ? (
          <>
            <Check className="w-4 h-4" />
            Salvo!
          </>
        ) : (
          "Salvar configurações"
        )}
      </Button>
    </div>
  )
}

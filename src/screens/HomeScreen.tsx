import type React from "react"
import {
  FileJson,
  Send,
  CheckCircle2,
  Database,
  Settings,
  Loader2,
  AlertCircle,
  Check,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import type { QueueData } from "@/types"

interface Props {
  queues: QueueData[]
  fileName: string
  isProcessing: boolean
  isCreating: boolean
  isDragging: boolean
  stats: { total: number; success: number; error: number }
  onOpenSettings: () => void
  onFileSelected: (file: File) => void
  onDragStateChange: (dragging: boolean) => void
  onToggleQueue: (index: number) => void
  onToggleAll: () => void
  onUpdateName: (index: number, name: string) => void
  onUpdateValue: (index: number, value: string) => void
  onCreate: () => void
}

export function HomeScreen({
  queues,
  fileName,
  isProcessing,
  isCreating,
  isDragging,
  stats,
  onOpenSettings,
  onFileSelected,
  onDragStateChange,
  onToggleQueue,
  onToggleAll,
  onUpdateName,
  onUpdateValue,
  onCreate,
}: Props) {
  const selectedCount = queues.filter((q) => q.selected).length

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onFileSelected(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    onDragStateChange(false)
    const file = e.dataTransfer.files[0]
    if (file) onFileSelected(file)
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10">
            <Database className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">Gerenciador de Filas</h1>
            <p className="text-xs text-muted-foreground">Extraia, configure e crie filas</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onOpenSettings}
          aria-label="Configurações da API"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>

      {/* Dropzone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault()
          onDragStateChange(true)
        }}
        onDragLeave={() => onDragStateChange(false)}
        className={`relative border-2 border-dashed rounded-lg p-6 text-center transition-all ${
          isDragging
            ? "border-primary bg-primary/5 scale-[1.02]"
            : "border-border hover:border-primary/50 hover:bg-accent/5"
        }`}
      >
        <input
          type="file"
          accept=".json"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          id="fileInput"
        />
        <FileJson className="w-9 h-9 mx-auto mb-2 text-muted-foreground" />
        <p className="text-sm font-medium mb-1">
          {isProcessing ? "Processando..." : "Arraste seu JSON aqui"}
        </p>
        <p className="text-xs text-muted-foreground">ou clique para selecionar</p>
        {fileName && (
          <Badge variant="secondary" className="mt-2">
            {fileName}
          </Badge>
        )}
      </div>

      {/* Estatísticas */}
      {stats.total > 0 && (
        <div className="grid grid-cols-3 gap-2 p-3 bg-accent/30 rounded-lg">
          <div className="text-center">
            <div className="text-lg font-bold">{stats.total}</div>
            <div className="text-xs text-muted-foreground">Total</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-green-500">{stats.success}</div>
            <div className="text-xs text-muted-foreground">Sucesso</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-red-500">{stats.error}</div>
            <div className="text-xs text-muted-foreground">Erro</div>
          </div>
        </div>
      )}

      {/* Lista de filas */}
      {queues.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span className="text-sm font-medium">
                {queues.length} {queues.length === 1 ? "fila" : "filas"}
                {selectedCount > 0 && ` • ${selectedCount} selec.`}
              </span>
            </div>
            <Button variant="outline" size="sm" onClick={onToggleAll} className="gap-2 bg-transparent">
              <Checkbox checked={queues.length > 0 && queues.every((q) => q.selected)} />
              Todas
            </Button>
          </div>

          <div className="flex flex-col gap-2 max-h-[260px] overflow-y-auto pr-1">
            {queues.map((queue, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border transition-all ${
                  queue.selected ? "border-primary bg-primary/5" : "border-border bg-card"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="pt-1">
                    <Checkbox
                      checked={queue.selected}
                      onCheckedChange={() => onToggleQueue(index)}
                    />
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">#{index + 1}</Badge>
                      {queue.status === "processing" && (
                        <Badge variant="secondary" className="gap-1">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          Processando
                        </Badge>
                      )}
                      {queue.status === "success" && (
                        <Badge className="gap-1 bg-green-600">
                          <Check className="w-3 h-3" />
                          Criado
                        </Badge>
                      )}
                      {queue.status === "error" && (
                        <Badge variant="destructive" className="gap-1">
                          <X className="w-3 h-3" />
                          Erro
                        </Badge>
                      )}
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`name-${index}`} className="text-xs text-muted-foreground">
                        Nome da Fila
                      </Label>
                      <Input
                        id={`name-${index}`}
                        value={queue.name}
                        onChange={(e) => onUpdateName(index, e.target.value)}
                        placeholder="Nome da fila"
                        className="font-mono text-xs h-8"
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`value-${index}`} className="text-xs text-muted-foreground">
                        Valor da Regra (Contact.Extras.fila)
                      </Label>
                      <Input
                        id={`value-${index}`}
                        value={queue.value}
                        onChange={(e) => onUpdateValue(index, e.target.value)}
                        placeholder="Valor da condição"
                        className="font-mono text-xs h-8"
                      />
                    </div>

                    {queue.error && (
                      <div className="flex items-start gap-2 p-2 bg-red-950/30 rounded text-xs text-red-400">
                        <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span>{queue.error}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Button onClick={onCreate} disabled={selectedCount === 0 || isCreating} className="gap-2">
            {isCreating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Criando...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Criar Filas ({selectedCount})
              </>
            )}
          </Button>
        </div>
      )}

      {/* Estado vazio após upload */}
      {queues.length === 0 && fileName && !isProcessing && (
        <div className="py-8 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-muted mb-3">
            <Database className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="text-sm font-semibold mb-1">Nenhuma fila encontrada</h3>
          <p className="text-xs text-muted-foreground px-4">
            O arquivo não contém campos "fila" no caminho settings.extras.fila
          </p>
        </div>
      )}
    </div>
  )
}

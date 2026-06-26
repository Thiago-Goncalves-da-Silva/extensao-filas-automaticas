import { useCallback, useState } from "react"
import { HomeScreen } from "@/screens/HomeScreen"
import { SettingsScreen } from "@/screens/SettingsScreen"
import { useApiConfig } from "@/hooks/useApiConfig"
import { criarFilaERegra, extrairFilas } from "@/lib/queue"
import type { QueueData } from "@/types"

type Screen = "home" | "settings"

export default function App() {
  const { config, save } = useApiConfig()

  const [screen, setScreen] = useState<Screen>("home")
  const [queues, setQueues] = useState<QueueData[]>([])
  const [fileName, setFileName] = useState("")
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [stats, setStats] = useState({ total: 0, success: 0, error: 0 })

  const processFile = useCallback((file: File) => {
    if (!file.name.endsWith(".json")) {
      alert("Por favor, selecione um arquivo JSON válido.")
      return
    }

    setIsProcessing(true)
    setFileName(file.name)

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const dados = JSON.parse(e.target?.result as string)
        setQueues(extrairFilas(dados))
        setStats({ total: 0, success: 0, error: 0 })
      } catch {
        alert("Erro ao ler o arquivo JSON. Verifique a formatação.")
        setQueues([])
      } finally {
        setIsProcessing(false)
      }
    }
    reader.readAsText(file)
  }, [])

  const toggleQueue = (index: number) =>
    setQueues((prev) => prev.map((q, i) => (i === index ? { ...q, selected: !q.selected } : q)))

  const toggleAll = () =>
    setQueues((prev) => {
      const allSelected = prev.every((q) => q.selected)
      return prev.map((q) => ({ ...q, selected: !allSelected }))
    })

  const updateName = (index: number, name: string) =>
    setQueues((prev) => prev.map((q, i) => (i === index ? { ...q, name } : q)))

  const updateValue = (index: number, value: string) =>
    setQueues((prev) => prev.map((q, i) => (i === index ? { ...q, value } : q)))

  const createQueues = async () => {
    const selectedQueues = queues.filter((q) => q.selected)

    if (selectedQueues.length === 0) {
      alert("Selecione pelo menos uma fila para criar.")
      return
    }

    if (!config.url || !config.authKey) {
      alert("Preencha a URL e a Authorization Key nas configurações (ícone de engrenagem).")
      setScreen("settings")
      return
    }

    setIsCreating(true)
    setStats({ total: selectedQueues.length, success: 0, error: 0 })

    for (let i = 0; i < selectedQueues.length; i++) {
      const queue = selectedQueues[i]
      const queueIndex = queues.findIndex(
        (q) => q.name === queue.name && q.value === queue.value,
      )

      setQueues((prev) =>
        prev.map((q, idx) => (idx === queueIndex ? { ...q, status: "processing" } : q)),
      )

      try {
        await criarFilaERegra(queue, config, i)
        setQueues((prev) =>
          prev.map((q, idx) => (idx === queueIndex ? { ...q, status: "success" } : q)),
        )
        setStats((prev) => ({ ...prev, success: prev.success + 1 }))
      } catch (error) {
        setQueues((prev) =>
          prev.map((q, idx) =>
            idx === queueIndex
              ? {
                  ...q,
                  status: "error",
                  error: error instanceof Error ? error.message : "Erro desconhecido",
                }
              : q,
          ),
        )
        setStats((prev) => ({ ...prev, error: prev.error + 1 }))
      }
    }

    setIsCreating(false)
  }

  if (screen === "settings") {
    return (
      <SettingsScreen
        config={config}
        onSave={save}
        onBack={() => setScreen("home")}
      />
    )
  }

  return (
    <HomeScreen
      queues={queues}
      fileName={fileName}
      isProcessing={isProcessing}
      isCreating={isCreating}
      isDragging={isDragging}
      stats={stats}
      onOpenSettings={() => setScreen("settings")}
      onFileSelected={processFile}
      onDragStateChange={setIsDragging}
      onToggleQueue={toggleQueue}
      onToggleAll={toggleAll}
      onUpdateName={updateName}
      onUpdateValue={updateValue}
      onCreate={createQueues}
    />
  )
}

import type { ApiConfig, QueueData } from "@/types"

/** Varre recursivamente o objeto procurando settings.extras.fila */
export function buscarFilas(objeto: unknown, lista: string[]): void {
  if (typeof objeto !== "object" || objeto === null) return

  const obj = objeto as Record<string, any>
  if (obj.settings && obj.settings.extras && obj.settings.extras.fila) {
    lista.push(obj.settings.extras.fila)
  }

  for (const chave in obj) {
    buscarFilas(obj[chave], lista)
  }
}

/** Extrai as filas únicas de um JSON já parseado e monta a lista inicial. */
export function extrairFilas(dados: unknown): QueueData[] {
  const encontradas: string[] = []
  buscarFilas(dados, encontradas)
  const unicas = [...new Set(encontradas)]
  return unicas.map((fila) => ({
    name: fila,
    value: fila,
    selected: false,
    status: "pending",
  }))
}

/** Cria uma fila + sua regra na API Blip. Lança erro em caso de falha. */
export async function criarFilaERegra(
  queue: QueueData,
  config: ApiConfig,
  index: number,
): Promise<void> {
  const stamp = Date.now()

  const filaPayload = {
    id: `${stamp}-fila-${index}`,
    to: "postmaster@desk.msging.net",
    method: "set",
    uri: "/attendance-queues",
    type: "application/vnd.iris.desk.attendancequeue+json",
    resource: {
      ownerIdentity: config.ownerIdentity,
      name: queue.name,
      isActive: true,
      Priority: 0,
    },
  }

  const filaResp = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: config.authKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(filaPayload),
  })

  if (!filaResp.ok) throw new Error(`Erro ao criar fila: ${filaResp.status}`)

  const regraPayload = {
    id: `${stamp}-regra-${index}`,
    to: "postmaster@desk.msging.net",
    method: "set",
    uri: "/rules/",
    type: "application/vnd.iris.desk.rule+json",
    resource: {
      id: `${stamp}-regra-${index}`,
      ownerIdentity: config.ownerIdentity,
      title: "Rule",
      team: queue.name,
      relation: "Contains",
      isActive: true,
      conditions: [
        {
          property: "Contact.Extras.fila",
          relation: "Equals",
          values: [queue.value],
        },
      ],
      operator: "Or",
      priority: 0,
    },
  }

  const regraResp = await fetch(config.url, {
    method: "POST",
    headers: {
      Authorization: config.authKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(regraPayload),
  })

  if (!regraResp.ok) throw new Error(`Erro ao criar regra: ${regraResp.status}`)
}

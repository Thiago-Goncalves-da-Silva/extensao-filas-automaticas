import { useEffect, useState } from "react"
import type { ApiConfig } from "@/types"

const STORAGE_KEY = "apiConfig"

const DEFAULT_CONFIG: ApiConfig = {
  url: "",
  authKey: "",
  ownerIdentity: "atendhumanogrupo02@msging.net",
}

const hasChromeStorage =
  typeof chrome !== "undefined" && !!chrome.storage?.local

/**
 * Mantém a configuração da API persistida.
 * Usa chrome.storage.local na extensão; cai para localStorage no `vite dev`.
 */
export function useApiConfig() {
  const [config, setConfig] = useState<ApiConfig>(DEFAULT_CONFIG)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (hasChromeStorage) {
      chrome.storage.local.get(STORAGE_KEY, (result) => {
        if (result[STORAGE_KEY]) {
          setConfig({ ...DEFAULT_CONFIG, ...result[STORAGE_KEY] })
        }
        setLoaded(true)
      })
    } else {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) setConfig({ ...DEFAULT_CONFIG, ...JSON.parse(raw) })
      } catch {
        /* ignora */
      }
      setLoaded(true)
    }
  }, [])

  const save = (next: ApiConfig) => {
    setConfig(next)
    if (hasChromeStorage) {
      chrome.storage.local.set({ [STORAGE_KEY]: next })
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    }
  }

  return { config, save, loaded }
}

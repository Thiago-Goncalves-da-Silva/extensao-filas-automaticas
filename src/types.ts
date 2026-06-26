export interface QueueData {
  name: string
  value: string
  selected: boolean
  status?: "pending" | "success" | "error" | "processing"
  error?: string
}

export interface ApiConfig {
  url: string
  authKey: string
  ownerIdentity: string
}

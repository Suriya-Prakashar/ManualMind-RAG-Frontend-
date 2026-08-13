export interface Source {
  page: number;
  chunk_index: number;
  chunk_id?: string;
  text: string;
  score?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: Source[];
  provider?: string;
  model?: string;
  fallback?: boolean;
  status: "pending" | "streaming" | "done" | "error";
}

export interface HealthState {
  status: "checking" | "online" | "offline";
  message?: string;
}

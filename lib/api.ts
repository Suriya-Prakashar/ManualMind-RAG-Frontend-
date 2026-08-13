import axios from "axios";
import type { Source } from "./types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://manualmind-rag-backend.onrender.com";

export async function checkHealth(): Promise<{ ok: boolean; message?: string }> {
  try {
    const res = await axios.get(`${API_BASE_URL}/`, { timeout: 5000 });
    return { ok: true, message: res.data?.message };
  } catch {
    return { ok: false };
  }
}

export interface StreamCallbacks {
  onSources: (sources: Source[]) => void;
  onChunk: (text: string) => void;
  onMeta: (meta: { provider: string; model: string; fallback: boolean }) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

/**
 * Opens a streaming connection to POST /chat and parses the NDJSON
 * response line by line, invoking the relevant callback per line.
 */
export async function streamChat(question: string, callbacks: StreamCallbacks) {
  try {
    const res = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });

    if (!res.ok || !res.body) {
      callbacks.onError(`Request failed with status ${res.status}`);
      return;
    }

    const provider = res.headers.get("X-RAG-Provider") || "unknown";
    const model = res.headers.get("X-RAG-Model") || "unknown";
    const fallback = res.headers.get("X-RAG-Fallback") === "true";
    const isStreamHeader = res.headers.get("X-RAG-Stream") === "true";
    callbacks.onMeta({ provider, model, fallback });

    const contentType = res.headers.get("content-type") || "";

    // Handle standard single JSON response
    if (contentType.includes("application/json") && !isStreamHeader) {
      const data = await res.json();
      if (data.sources) {
        callbacks.onSources(data.sources as Source[]);
      }
      if (data.reply) {
        callbacks.onChunk(data.reply as string);
      }
      callbacks.onDone();
      return;
    }

    // Handle NDJSON stream response
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const parsed = JSON.parse(line);
          if (parsed.sources) {
            callbacks.onSources(parsed.sources as Source[]);
          }
          if (parsed.reply) {
            callbacks.onChunk(parsed.reply as string);
          }
        } catch {
          // ignore malformed line
        }
      }
    }

    if (buffer.trim()) {
      try {
        const parsed = JSON.parse(buffer);
        if (parsed.sources) callbacks.onSources(parsed.sources as Source[]);
        if (parsed.reply) callbacks.onChunk(parsed.reply as string);
      } catch {
        // ignore trailing partial line
      }
    }

    callbacks.onDone();
  } catch (err) {
    callbacks.onError(err instanceof Error ? err.message : "Connection failed");
  }
}

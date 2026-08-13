"use client";

import { useEffect, useState } from "react";
import { checkHealth, streamChat } from "@/lib/api";
import type { ChatMessage, HealthState } from "@/lib/types";
import TopBar from "./TopBar";
import Sidebar from "./Sidebar";
import ChatThread from "./ChatThread";
import SourcePanel from "./SourcePanel";

function newId() {
  return Math.random().toString(36).slice(2, 10);
}

export default function ChatDashboard() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [health, setHealth] = useState<HealthState>({ status: "checking" });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    checkHealth().then((res) => {
      if (!mounted) return;
      setHealth(res.ok ? { status: "online", message: res.message } : { status: "offline" });
    });
    return () => {
      mounted = false;
    };
  }, []);

  const lastAssistantWithSources = [...messages]
    .reverse()
    .find((m) => m.role === "assistant" && m.sources && m.sources.length > 0);

  async function handleSend(question: string) {
    const q = question.trim();
    if (!q || busy) return;

    const userMsg: ChatMessage = { id: newId(), role: "user", text: q, status: "done" };
    const assistantId = newId();
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      text: "",
      status: "pending",
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setBusy(true);

    const update = (fn: (m: ChatMessage) => ChatMessage) =>
      setMessages((prev) => prev.map((m) => (m.id === assistantId ? fn(m) : m)));

    await streamChat(q, {
      onMeta: ({ provider, model, fallback }) =>
        update((m) => ({ ...m, provider, model, fallback, status: "streaming" })),
      onSources: (sources) => update((m) => ({ ...m, sources })),
      onChunk: (chunk) => update((m) => ({ ...m, text: m.text + chunk, status: "streaming" })),
      onDone: () => update((m) => ({ ...m, status: "done" })),
      onError: (message) =>
        update((m) => ({
          ...m,
          status: "error",
          text: m.text || `Couldn't reach ManualMind: ${message}`,
        })),
    });

    setBusy(false);
  }

  return (
    <div className="flex h-screen flex-col">
      <TopBar
        health={health}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        onTogglePanel={() => setPanelOpen((v) => !v)}
      />

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[240px_1fr] xl:grid-cols-[240px_1fr_300px]">
        {/* Sidebar: fixed drawer on mobile, static column on desktop */}
        <div
          className={`fixed inset-y-0 left-0 z-20 w-[240px] transition-transform lg:static lg:z-auto lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <Sidebar
            hasMessages={messages.length > 0}
            onExample={(p) => {
              handleSend(p);
              setSidebarOpen(false);
            }}
            onClear={() => setMessages([])}
          />
        </div>
        {sidebarOpen && (
          <button
            aria-label="Close menu"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-10 bg-ink/20 lg:hidden"
          />
        )}

        <ChatThread messages={messages} busy={busy} health={health} onSend={handleSend} />

        {/* Source panel: fixed drawer on mobile/tablet, static column on desktop */}
        <div
          className={`fixed inset-y-0 right-0 z-20 w-[300px] transition-transform xl:static xl:z-auto xl:translate-x-0 ${
            panelOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <SourcePanel message={lastAssistantWithSources ?? null} />
        </div>
        {panelOpen && (
          <button
            aria-label="Close sources"
            onClick={() => setPanelOpen(false)}
            className="fixed inset-0 z-10 bg-ink/20 xl:hidden"
          />
        )}
      </div>
    </div>
  );
}

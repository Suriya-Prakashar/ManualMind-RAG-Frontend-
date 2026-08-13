"use client";

import { useEffect, useRef, useState } from "react";
import { Send, AlertTriangle, BookOpen, User, CornerDownLeft } from "lucide-react";
import type { ChatMessage, HealthState } from "@/lib/types";

function timeLabel() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function ChatThread({
  messages,
  busy,
  health,
  onSend,
}: {
  messages: ChatMessage[];
  busy: boolean;
  health: HealthState;
  onSend: (text: string) => void;
}) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  function submit() {
    if (!input.trim() || busy) return;
    onSend(input);
    setInput("");
  }

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col bg-paper">
      <div ref={scrollRef} className="scroll-fade-top flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-2xl flex-col gap-6 px-5 py-8">
          {health.status === "offline" && (
            <div className="msg-enter flex items-start gap-2.5 rounded-[4px] border border-danger/40 bg-danger/5 px-4 py-3">
              <AlertTriangle size={16} className="mt-0.5 shrink-0 text-danger" />
              <p className="text-sm text-ink-soft">
                Can&rsquo;t reach the ManualMind API. Make sure the FastAPI backend is
                running and{" "}
                <code className="font-mono text-[12px] text-danger">NEXT_PUBLIC_API_URL</code>{" "}
                points to it.
              </p>
            </div>
          )}

          {messages.length === 0 && (
            <div className="msg-enter flex flex-col items-center gap-4 pt-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-line bg-paper-card">
                <BookOpen size={22} className="text-ink-soft" strokeWidth={1.6} />
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Ask your manual anything
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate">
                  Pick a question from the sidebar, or type your own below. Cited
                  pages appear on the right as you go.
                </p>
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`msg-enter flex items-start gap-2.5 ${
                m.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                  m.role === "user"
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-paper-card text-ink-soft"
                }`}
              >
                {m.role === "user" ? (
                  <User size={13} strokeWidth={2} />
                ) : (
                  <BookOpen size={13} strokeWidth={2} />
                )}
              </div>

              <div className={`flex min-w-0 max-w-[82%] flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                {m.role === "assistant" && (m.provider || m.status === "pending") && (
                  <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-slate uppercase">
                    <span>manualmind</span>
                    {m.provider && (
                      <>
                        <span className="text-line">·</span>
                        <span>{m.model}</span>
                        {m.fallback && (
                          <span className="rounded-[2px] bg-amber-soft px-1 text-ink">
                            fallback
                          </span>
                        )}
                      </>
                    )}
                  </div>
                )}

                <div
                  className={`rounded-[6px] px-4 py-2.5 text-[14.5px] leading-relaxed ${
                    m.role === "user"
                      ? "rounded-tr-none bg-ink text-paper"
                      : `rounded-tl-none border ${
                          m.status === "error"
                            ? "border-danger/40 bg-danger/5 text-ink-soft"
                            : "border-line bg-paper-card text-ink"
                        }`
                  }`}
                >
                  {m.status === "pending" ? (
                    <span className="inline-flex items-center gap-1 text-slate">
                      retrieving context
                      <span className="cursor-blink">▍</span>
                    </span>
                  ) : (
                    <>
                      <span className="whitespace-pre-wrap">{m.text}</span>
                      {m.status === "streaming" && <span className="cursor-blink">▍</span>}
                    </>
                  )}
                </div>

                <div className="mt-1 flex items-center gap-2 px-0.5">
                  <span className="font-mono text-[10px] text-slate/70">{timeLabel()}</span>
                  {m.role === "assistant" && m.sources && m.sources.length > 0 && (
                    <span className="font-mono text-[10px] tracking-wide text-slate xl:hidden">
                      · {m.sources.length} page{m.sources.length > 1 ? "s" : ""} cited
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-line bg-paper/95 px-5 py-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="mx-auto flex max-w-2xl flex-col gap-1.5"
        >
          <div className="flex items-end gap-2.5">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              placeholder="Ask about your manual…"
              rows={1}
              className="max-h-40 flex-1 resize-none rounded-[6px] border border-line bg-paper-card px-3.5 py-2.5 text-[14.5px] text-ink placeholder:text-slate focus:border-ink-soft focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[6px] bg-ink text-paper transition-opacity hover:opacity-90 disabled:opacity-35"
              aria-label="Send"
            >
              <Send size={16} />
            </button>
          </div>
          <span className="flex items-center gap-1 self-end font-mono text-[10px] text-slate/70">
            <CornerDownLeft size={10} /> to send · shift + enter for a new line
          </span>
        </form>
      </div>
    </div>
  );
}

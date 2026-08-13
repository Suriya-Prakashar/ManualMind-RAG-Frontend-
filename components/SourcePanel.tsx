"use client";

import { useState } from "react";
import { FileSearch, Copy, Check } from "lucide-react";
import type { ChatMessage } from "@/lib/types";

function SourceCard({
  page,
  score,
  text,
  index,
}: {
  page: number;
  score?: number;
  text: string;
  index: number;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable, ignore
    }
  }

  return (
    <div
      className="msg-enter card-lift rounded-[6px] border border-line bg-paper p-3"
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-amber-soft px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wide text-ink">
          pg. {page}
        </span>
        <div className="flex items-center gap-2">
          {typeof score === "number" && (
            <span className="font-mono text-[10px] text-slate">
              {(score * 100).toFixed(0)}% match
            </span>
          )}
          <button
            onClick={copy}
            className="flex h-5 w-5 items-center justify-center rounded-[3px] text-slate transition-colors hover:bg-paper-card hover:text-ink"
            aria-label="Copy excerpt"
          >
            {copied ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
          </button>
        </div>
      </div>
      <p className="mt-2 text-[12.5px] leading-relaxed text-ink-soft">{text}</p>
    </div>
  );
}

export default function SourcePanel({ message }: { message: ChatMessage | null }) {
  const sources = message?.sources ?? [];

  return (
    <aside className="flex h-full w-full flex-col border-l border-line bg-paper-card">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <div>
          <h2 className="font-display text-sm font-semibold tracking-tight text-ink">
            Cited pages
          </h2>
          <p className="font-mono text-[9px] tracking-wider text-slate uppercase mt-0.5">
            {sources.length
              ? `${sources.length} source${sources.length > 1 ? "s" : ""}`
              : "no sources yet"}
          </p>
        </div>
      </div>

      <div className="scroll-fade-top flex-1 overflow-y-auto px-4 py-4">
        {sources.length === 0 ? (
          <div className="flex flex-col items-center gap-3 pt-12 text-center">
            <FileSearch size={22} className="text-slate" strokeWidth={1.5} />
            <p className="max-w-[180px] text-[12.5px] leading-relaxed text-slate">
              Ask a question and the manual pages behind the answer will show up
              here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {sources
              .slice()
              .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
              .map((s, i) => (
                <SourceCard
                  key={`${message?.id}-${i}`}
                  index={i}
                  page={s.page}
                  score={s.score}
                  text={s.text}
                />
              ))}
          </div>
        )}
      </div>
    </aside>
  );
}

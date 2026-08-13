"use client";

import { Trash2, Wrench, Sparkles } from "lucide-react";

const EXAMPLE_PROMPTS = [
  "What is a Recovery Area?",
  "How can I uninstall an app?",
  "Explain Samsung PC Diagnostics?",
  "how to Updating apps and driver?",
];

export default function Sidebar({
  onExample,
  onClear,
  hasMessages,
}: {
  onExample: (prompt: string) => void;
  onClear: () => void;
  hasMessages: boolean;
}) {
  return (
    <aside className="flex h-full w-full flex-col border-r border-line bg-paper-card">
      <div className="flex items-center gap-1.5 px-5 pt-5 pb-1">
        <Sparkles size={12} className="text-amber" strokeWidth={2} />
        <p className="font-mono text-[10px] tracking-wider text-slate uppercase">
          Try asking
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-2.5">
        <div className="flex flex-col gap-1.5">
          {EXAMPLE_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => onExample(p)}
              className="card-lift rounded-[3px] border border-line bg-paper px-3 py-2.5 text-left text-[12.5px] leading-snug text-ink-soft"
            >
              {p}
            </button>
          ))}
        </div>

        <div className="mt-6 flex items-start gap-2 rounded-[3px] border border-line bg-paper px-3 py-2.5">
          <Wrench size={14} className="mt-0.5 shrink-0 text-slate" strokeWidth={1.75} />
          <p className="text-[11.5px] leading-snug text-slate">
            Answers are grounded in the manual indexed by your backend, with page
            citations for every reply.
          </p>
        </div>
      </div>

      <div className="border-t border-line px-5 py-3.5">
        <button
          onClick={onClear}
          disabled={!hasMessages}
          className="flex w-full items-center justify-center gap-1.5 rounded-[3px] border border-line px-3 py-2 text-[12px] text-slate transition-colors hover:border-danger hover:text-danger disabled:opacity-35 disabled:hover:border-line disabled:hover:text-slate"
        >
          <Trash2 size={13} />
          Clear conversation
        </button>
      </div>
    </aside>
  );
}

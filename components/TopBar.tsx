"use client";

import { PanelLeft, PanelRight, BookOpen } from "lucide-react";
import type { HealthState } from "@/lib/types";

export default function TopBar({
  health,
  onToggleSidebar,
  onTogglePanel,
}: {
  health: HealthState;
  onToggleSidebar: () => void;
  onTogglePanel: () => void;
}) {
  const statusColor =
    health.status === "online"
      ? "bg-emerald-600"
      : health.status === "offline"
      ? "bg-danger"
      : "bg-amber";

  const statusLabel =
    health.status === "checking"
      ? "connecting"
      : health.status === "online"
      ? "online"
      : "offline";

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-paper/95 px-4 backdrop-blur-sm sm:px-5">
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleSidebar}
          className="flex h-8 w-8 items-center justify-center rounded-[3px] text-slate transition-colors hover:bg-paper-card hover:text-ink lg:hidden"
          aria-label="Toggle menu"
        >
          <PanelLeft size={16} />
        </button>
        <div className="hidden items-center gap-2 lg:flex">
          <div className="flex h-7 w-7 items-center justify-center rounded-[3px] border border-ink bg-ink text-paper">
            <BookOpen size={13} strokeWidth={2.25} />
          </div>
          <span className="font-display text-[15px] font-semibold tracking-tight text-ink">
            ManualMind
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1.5 rounded-full border border-line bg-paper-card px-2.5 py-1">
          <span className={`h-1.5 w-1.5 rounded-full ${statusColor} ${health.status === "checking" ? "pulse-dot" : ""}`} />
          <span className="font-mono text-[10px] tracking-wider text-slate uppercase">
            {statusLabel}
          </span>
        </div>
        <button
          onClick={onTogglePanel}
          className="flex h-8 w-8 items-center justify-center rounded-[3px] text-slate transition-colors hover:bg-paper-card hover:text-ink xl:hidden"
          aria-label="Toggle sources"
        >
          <PanelRight size={16} />
        </button>
      </div>
    </header>
  );
}

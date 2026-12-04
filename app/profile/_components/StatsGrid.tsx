import React from "react";
import { tx } from "../../lib/theme";

export interface ProfileStat {
  label: string;
  value: number;
  icon: React.ReactNode;
  accent: string;
  desc?: string;
}

interface StatsGridProps {
  stats: ProfileStat[];
}

const ACCENT_STYLES: Record<string, { bg: string; text: string; ring: string }> = {
  indigo: {
    bg: "bg-indigo-500/10",
    text: "text-indigo-500",
    ring: "ring-indigo-500/20",
  },
  purple: {
    bg: "bg-purple-500/10",
    text: "text-purple-500",
    ring: "ring-purple-500/20",
  },
  emerald: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-500",
    ring: "ring-emerald-500/20",
  },
  amber: {
    bg: "bg-amber-500/10",
    text: "text-amber-500",
    ring: "ring-amber-500/20",
  },
  rose: {
    bg: "bg-rose-500/10",
    text: "text-rose-500",
    ring: "ring-rose-500/20",
  },
};

export default function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 animate-fadeIn">
      {stats.map((s) => {
        const style = ACCENT_STYLES[s.accent] || ACCENT_STYLES.indigo;

        return (
          <div
            key={s.label}
            className="rounded-3xl p-5 sm:p-6 border shadow-sm transition-all duration-200 card-hover-sm flex items-center justify-between group"
            style={{
              backgroundColor: tx.surface,
              borderColor: tx.borderS,
            }}
          >
            <div className="space-y-1">
              <p
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: tx.muted }}
              >
                {s.label}
              </p>
              <div className="flex items-baseline gap-1.5">
                <span
                  className="text-2xl sm:text-3xl font-black tracking-tight"
                  style={{ color: tx.primary }}
                >
                  {s.value.toLocaleString()}
                </span>
                <span className="text-[11px] font-medium" style={{ color: tx.faint }}>
                  รายการ
                </span>
              </div>
            </div>

            <div
              className={`h-12 w-12 rounded-2xl ${style.bg} ${style.text} flex items-center justify-center ring-1 ${style.ring} group-hover:scale-110 transition-transform duration-200 shrink-0`}
            >
              {s.icon}
            </div>
          </div>
        );
      })}
    </div>
  );
}

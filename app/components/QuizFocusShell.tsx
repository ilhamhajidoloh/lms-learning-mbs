"use client";

import React from "react";
import { Moon, Sun, X } from "lucide-react";
import { lg } from "./ledger";
import { useUser } from "../context/UserContext";

interface QuizFocusShellProps {
  subtitle: string;
  onCloseTab: () => void;
  closeLabel?: string;
  children: React.ReactNode;
}

/** Distraction-free Ledger layout (only header, quiz content, and footer) for quiz tabs. */
export function QuizFocusShell({
  subtitle,
  onCloseTab,
  closeLabel = "ปิดแท็บ",
  children,
}: QuizFocusShellProps) {
  const { darkMode, toggleDarkMode } = useUser();

  return (
    <div className="ledger-page flex min-h-screen flex-col antialiased">
      <header
        className="lg-scope sticky top-0 z-50"
        style={{ backgroundColor: lg.ground, borderBottom: `1px solid ${lg.ink}` }}
      >
        <div className="mx-auto flex min-h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex min-w-0 items-baseline gap-2.5">
            <span className="shrink-0 text-[19px] font-semibold tracking-tight">Math by Seng</span>
            <span className="num truncate text-xs" style={{ color: lg.muted }}>
              / {subtitle}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
              title={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md transition-colors"
              style={{ border: `1px solid ${lg.line}`, backgroundColor: lg.surface, color: lg.ink }}
            >
              {darkMode ? (
                <Sun className="h-[18px] w-[18px]" strokeWidth={1.6} />
              ) : (
                <Moon className="h-[18px] w-[18px]" strokeWidth={1.6} />
              )}
            </button>

            <button
              type="button"
              onClick={onCloseTab}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs transition-colors"
              style={{ border: `1px solid ${lg.line}`, backgroundColor: lg.surface, color: lg.ink2 }}
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.8} />
              {closeLabel}
            </button>
          </div>
        </div>
      </header>

      <main className="lg-enter mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-8">
        {children}
      </main>

      <footer
        className="num py-6 text-center text-xs"
        style={{ borderTop: `1px solid ${lg.line}`, color: lg.muted }}
      >
        <p className="m-0">© {new Date().getFullYear()} Math by Seng</p>
      </footer>
    </div>
  );
}

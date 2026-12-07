"use client";

import React from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { useUser } from "../context/UserContext";
import { lg } from "./ledger";

/** Stagger index / extra delay for .lg-rise, .lg-draw and .lg-stamp (see globals.css). */
export const motion = (i = 0, delayMs = 0) => ({ "--i": i, "--d": `${delayMs}ms` }) as React.CSSProperties;

/** Page frame shared by the login and signup pages: ledger header, centred column, footer. */
export function AuthShell({ children }: { children: React.ReactNode }) {
  const { darkMode, toggleDarkMode } = useUser();
  return (
    <div className="ledger-page flex min-h-screen flex-col">
      <header style={{ backgroundColor: lg.ground, borderBottom: `1px solid ${lg.ink}` }}>
        <div className="mx-auto flex min-h-16 max-w-[1180px] items-center gap-4 px-4 sm:px-8">
          <Link href="/" className="text-[19px] font-semibold tracking-tight" style={{ color: lg.ink }}>
            Math by Seng
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
              title={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded"
              style={{ color: lg.ink2 }}
            >
              {darkMode ? <Sun className="h-[18px] w-[18px]" strokeWidth={1.6} /> : <Moon className="h-[18px] w-[18px]" strokeWidth={1.6} />}
            </button>
            <Link href="/" className="inline-flex min-h-11 items-center px-3 text-[15px]" style={{ color: lg.ink2 }}>
              ← หน้าแรก
            </Link>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center px-4 pb-16 pt-12 sm:pt-20">{children}</main>

      <footer style={{ borderTop: `1px solid ${lg.line}` }}>
        <div
          className="mx-auto flex max-w-[1180px] justify-between gap-2 px-4 py-5 text-[13px] sm:px-8"
          style={{ color: lg.muted }}
        >
          <span>Math by Seng</span>
          <span className="num">© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}

/** The notebook cover label: hard-shadow card that "stamps" onto the page. */
export function NotebookLabel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div
      className="lg-stamp rounded-md"
      style={{
        backgroundColor: lg.surface,
        border: `1.5px solid ${lg.ink}`,
        boxShadow: `6px 6px 0 ${lg.ink}`,
        ...motion(0, 120),
      }}
    >
      <div className="flex items-baseline justify-between px-5 py-3" style={{ borderBottom: `1.5px solid ${lg.ink}` }}>
        <h1 className="m-0 text-xl font-medium">{title}</h1>
        <span className="num text-xs" style={{ color: lg.muted }}>
          Math by Seng
        </span>
      </div>
      {children}
    </div>
  );
}

/** One line "written on the label": label left, borderless input over a dotted rule (solid when focused). */
export function LabelLine({
  id,
  label,
  index,
  labelWidth = 88,
  hint,
  children,
}: {
  id: string;
  label: React.ReactNode;
  index: number;
  labelWidth?: number;
  /** Small helper text under the line, linked to the input via aria-describedby by the caller. */
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="lg-field relative flex items-center gap-3.5 py-1.5">
        <label
          htmlFor={id}
          className="lg-rise shrink-0 text-sm"
          style={{ width: labelWidth, color: lg.muted, ...motion(index, 620) }}
        >
          {label}
        </label>
        <div className="lg-rise flex min-w-0 flex-1 items-center" style={motion(index, 680)}>
          {children}
        </div>
        <span aria-hidden="true" className="lg-draw lg-field-line absolute inset-x-0 bottom-0" style={motion(index, 560)} />
      </div>
      {hint && (
        <p
          id={`${id}-hint`}
          className="lg-rise m-0 mt-1 text-xs"
          style={{ paddingLeft: labelWidth + 14, color: lg.muted, ...motion(index, 700) }}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

export const labelInputClass = "min-h-11 w-full min-w-0 bg-transparent text-base outline-none";

/** Text "แสดง / ซ่อน" toggle for a password field. */
export function RevealToggle({
  shown,
  onToggle,
  controls,
}: {
  shown: boolean;
  onToggle: () => void;
  controls: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={shown}
      aria-controls={controls}
      aria-label={shown ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
      className="min-h-11 shrink-0 cursor-pointer px-2 text-[13px]"
      style={{ color: lg.accent }}
    >
      {shown ? "ซ่อน" : "แสดง"}
    </button>
  );
}

export function FormError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p
      id={id}
      role="alert"
      className="m-0 mt-4 rounded px-3 py-2.5 text-sm"
      style={{ border: `1px solid ${lg.danger}`, color: lg.danger }}
    >
      {children}
    </p>
  );
}

export function SubmitButton({
  loading,
  label,
  loadingLabel,
  delayMs = 860,
}: {
  loading: boolean;
  label: string;
  loadingLabel: string;
  delayMs?: number;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      aria-busy={loading}
      className="lg-rise mt-5 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded text-[15px] font-medium disabled:cursor-wait disabled:opacity-70"
      style={{ backgroundColor: lg.accent, color: lg.onAccent, ...motion(0, delayMs) }}
    >
      {loading && (
        <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {loading ? loadingLabel : label}
    </button>
  );
}

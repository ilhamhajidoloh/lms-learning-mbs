import React from "react";
import type { Role } from "../context/UserContext";

/** CSS variables defined under `.admin-ledger` / `.ledger-page` / `.lg-scope` in globals.css. */
export const lg = {
  ground: "var(--lg-ground)",
  surface: "var(--lg-surface)",
  ink: "var(--lg-ink)",
  ink2: "var(--lg-ink-2)",
  muted: "var(--lg-muted)",
  line: "var(--lg-line)",
  lineSoft: "var(--lg-line-soft)",
  track: "var(--lg-track)",
  accent: "var(--lg-accent)",
  onAccent: "var(--lg-on-accent)",
  onInk: "var(--lg-on-ink)",
  selected: "var(--lg-selected)",
  danger: "var(--lg-danger)",
};

/** A white ledger sheet: thin rule, small radius, no shadow. */
export const panelStyle: React.CSSProperties = {
  backgroundColor: lg.surface,
  border: `1px solid ${lg.line}`,
  borderRadius: 6,
};

export const btn = {
  base: "inline-flex items-center justify-center gap-1.5 min-h-9 px-3.5 rounded text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
  primary: { backgroundColor: lg.accent, color: lg.onAccent, border: `1px solid ${lg.accent}`, fontWeight: 500 } as React.CSSProperties,
  ink: { backgroundColor: lg.ink, color: lg.onInk, border: `1px solid ${lg.ink}` } as React.CSSProperties,
  ghost: { backgroundColor: lg.surface, color: lg.ink2, border: `1px solid ${lg.line}` } as React.CSSProperties,
  danger: { backgroundColor: lg.surface, color: lg.danger, border: `1px solid ${lg.line}` } as React.CSSProperties,
};

export const inputClass =
  "w-full min-h-9 px-3 rounded text-sm bg-transparent outline-none";
export const inputStyle: React.CSSProperties = {
  border: `1px solid ${lg.line}`,
  color: lg.ink,
  backgroundColor: lg.surface,
};

/** Section heading: "01  Title  meta" over a heavy ink rule. */
export function SectionHead({
  n,
  title,
  meta,
  children,
  as: Tag = "h2",
}: {
  n: number | string;
  title: string;
  meta?: React.ReactNode;
  children?: React.ReactNode;
  as?: "h2" | "h3";
}) {
  return (
    <div
      className="flex flex-wrap items-center gap-x-3.5 gap-y-3 px-6 py-4"
      style={{ borderBottom: `1px solid ${lg.ink}` }}
    >
      <span className="num text-[13px] font-semibold" style={{ color: lg.accent }}>
        {typeof n === "number" ? String(n).padStart(2, "0") : n}
      </span>
      <Tag className="m-0 text-xl font-medium" style={{ color: lg.ink }}>
        {title}
      </Tag>
      {meta !== undefined && (
        <span className="num text-[13px]" style={{ color: lg.muted }}>
          {meta}
        </span>
      )}
      {children && <div className="flex flex-1 flex-wrap items-center justify-end gap-2.5">{children}</div>}
    </div>
  );
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: "ผู้ดูแล",
  teacher: "ครู",
  student: "นักเรียน",
};

/** Role marker told apart by shape/lightness: A = solid, T = outline, S = pale fill. */
export function RoleGlyph({ role, size = 20 }: { role: Role; size?: number }) {
  const letter = role === "admin" ? "A" : role === "teacher" ? "T" : "S";
  const style: React.CSSProperties =
    role === "admin"
      ? { backgroundColor: lg.ink, color: lg.onInk }
      : role === "teacher"
        ? { border: `1.5px solid ${lg.ink}`, color: lg.ink }
        : { backgroundColor: lg.lineSoft, color: lg.ink };
  return (
    <span
      aria-hidden="true"
      className="num inline-flex shrink-0 items-center justify-center rounded-[3px] box-border"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.55), ...style }}
    >
      {letter}
    </span>
  );
}

/** Square initials block used instead of round avatars. */
export function Initials({ name, size = 34 }: { name: string; size?: number }) {
  const text = Array.from(name.trim()).slice(0, 2).join("") || "?";
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded"
      style={{ width: size, height: size, backgroundColor: lg.ink, color: lg.onInk, fontSize: 13 }}
    >
      {text}
    </span>
  );
}

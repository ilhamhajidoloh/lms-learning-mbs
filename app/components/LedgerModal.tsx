"use client";

import React, { useEffect, useId } from "react";
import { Portal } from "./Portal";
import { lg, panelStyle, inputClass, inputStyle } from "./ledger";

interface LedgerModalProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  /** Tailwind max-width class, e.g. "max-w-2xl". */
  maxWidth?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Block closing (Esc / × / backdrop) while a request is in flight. */
  busy?: boolean;
}

/**
 * Ledger-style dialog. It is portalled to <body>, i.e. outside `.ledger-page`,
 * so it carries its own `lg-scope` for the colour tokens.
 */
export function LedgerModal({ title, subtitle, onClose, maxWidth = "max-w-2xl", children, footer, busy }: LedgerModalProps) {
  const titleId = useId();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, busy]);

  return (
    <Portal>
      <div
        className="lg-scope lg-modal-backdrop fixed inset-0 z-[100] flex items-center justify-center p-4"
        style={{ backgroundColor: "rgba(16,18,21,0.55)" }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !busy) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={`lg-modal flex max-h-[90vh] w-full flex-col overflow-hidden ${maxWidth}`}
          style={panelStyle}
        >
          <div
            className="flex shrink-0 items-start justify-between gap-4 px-6 py-4"
            style={{ borderBottom: `1px solid ${lg.ink}` }}
          >
            <div className="min-w-0">
              <h2 id={titleId} className="m-0 text-xl font-medium">
                {title}
              </h2>
              {subtitle && (
                <p className="m-0 mt-0.5 text-[13px]" style={{ color: lg.muted }}>
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              aria-label="ปิด"
              className="cursor-pointer px-2 text-xl leading-none disabled:opacity-40"
              style={{ color: lg.muted }}
            >
              ×
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 text-left">{children}</div>

          {footer && (
            <div
              className="flex shrink-0 flex-wrap justify-end gap-2 px-6 py-4"
              style={{ borderTop: `1px solid ${lg.line}`, backgroundColor: lg.track }}
            >
              {footer}
            </div>
          )}
        </div>
      </div>
    </Portal>
  );
}

/** Label + control. Pass the same `htmlFor` as the control's id. */
export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: React.ReactNode;
  htmlFor?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[13px]" style={{ color: lg.muted }}>
        {label}
      </label>
      {children}
      {hint && (
        <p className="m-0 text-xs" style={{ color: lg.muted }}>
          {hint}
        </p>
      )}
    </div>
  );
}

export const textareaClass = "w-full px-3 py-2 rounded text-sm bg-transparent outline-none resize-y";
export { inputClass, inputStyle };

/** Inline error strip for forms. */
export function FormError({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="px-3 py-2 text-sm"
      style={{ color: lg.danger, border: `1px solid ${lg.danger}`, borderRadius: 4 }}
    >
      {children}
    </div>
  );
}

/** Labelled on/off row. Uses role="switch" so it is announced and keyboard-operable. */
export function SwitchRow({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <div id={`${id}-l`} className="text-[15px]">
          {label}
        </div>
        {desc && (
          <div className="text-xs" style={{ color: lg.muted }}>
            {desc}
          </div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-l`}
        onClick={() => onChange(!checked)}
        className="num flex shrink-0 cursor-pointer items-center gap-2 px-2.5 py-1 text-xs"
        style={
          checked
            ? { backgroundColor: lg.accent, color: lg.onAccent, border: `1px solid ${lg.accent}`, borderRadius: 3 }
            : { color: lg.muted, border: `1px dashed ${lg.line}`, borderRadius: 3 }
        }
      >
        {checked ? "เปิด" : "ปิด"}
      </button>
    </div>
  );
}

/** A titled group inside a dialog: "1  Title" over a thin rule. */
export function FormSection({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section style={{ border: `1px solid ${lg.line}`, borderRadius: 4 }}>
      <div className="flex items-baseline gap-3 px-4 py-2.5" style={{ borderBottom: `1px solid ${lg.lineSoft}` }}>
        <span className="num text-[13px] font-semibold" style={{ color: lg.accent }}>
          {String(n).padStart(2, "0")}
        </span>
        <h3 className="m-0 text-[15px] font-medium">{title}</h3>
      </div>
      <div className="flex flex-col gap-4 p-4">{children}</div>
    </section>
  );
}

/** Single-choice cards with a title and description. */
export function OptionCards<T extends string>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T;
  options: { value: T; label: string; desc: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <label
            key={opt.value}
            className="flex cursor-pointer items-start gap-3 p-3"
            style={{
              border: `${selected ? 2 : 1}px solid ${selected ? lg.ink : lg.line}`,
              borderRadius: 4,
              backgroundColor: selected ? lg.selected : lg.surface,
            }}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={selected}
              onChange={() => onChange(opt.value)}
              className="mt-1"
              style={{ accentColor: "var(--lg-accent)" }}
            />
            <span>
              <span className="block text-[15px]">{opt.label}</span>
              <span className="block text-xs" style={{ color: lg.muted }}>
                {opt.desc}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
}

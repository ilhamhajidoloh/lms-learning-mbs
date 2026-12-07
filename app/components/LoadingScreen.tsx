"use client";

import React from "react";
import { lg } from "./ledger";

/** A grey placeholder bar. Width/height via className. */
function Skel({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden="true" className={`lg-skel block ${className}`} style={style} />;
}

/** Outline of a console page: header, heading and two ruled sheets of rows. */
function PageOutline() {
  return (
    <>
      <header style={{ backgroundColor: lg.ground, borderBottom: `1px solid ${lg.ink}` }}>
        <div className="mx-auto flex min-h-16 max-w-[1240px] items-center gap-8 px-4 sm:px-8">
          <span className="text-[19px] font-semibold tracking-tight" style={{ color: lg.ink }}>Math by Seng</span>
          <div className="hidden flex-1 gap-6 md:flex">
            <Skel className="h-3 w-16" />
            <Skel className="h-3 w-20" />
            <Skel className="h-3 w-14" />
          </div>
          <Skel className="ml-auto h-9 w-28" style={{ borderRadius: 6 }} />
        </div>
        <div className="lg-loadbar" />
      </header>

      <main className="mx-auto flex w-full max-w-[1240px] flex-1 flex-col gap-8 px-4 py-8 sm:px-8">
        <div className="space-y-2.5">
          <Skel className="h-6 w-56" />
          <Skel className="h-3 w-80 max-w-full" />
        </div>
        {[5, 3].map((rows, panel) => (
          <div
            key={panel}
            style={{ backgroundColor: lg.surface, border: `1px solid ${lg.line}`, borderRadius: 6 }}
          >
            <div className="flex items-center gap-3.5 px-6 py-4" style={{ borderBottom: `1px solid ${lg.ink}` }}>
              <span className="num text-[13px] font-semibold" style={{ color: lg.accent }}>
                {String(panel + 1).padStart(2, "0")}
              </span>
              <Skel className="h-4 w-36" />
            </div>
            {Array.from({ length: rows }).map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-5 px-6 py-4"
                style={i === rows - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
              >
                <Skel className="h-3 w-8" />
                <div className="flex-1 space-y-2">
                  <Skel className="h-3.5" style={{ width: `${62 - ((i * 13) % 30)}%` }} />
                  <Skel className="h-2.5 w-1/4" />
                </div>
                <Skel className="h-3 w-16" />
              </div>
            ))}
          </div>
        ))}
      </main>
    </>
  );
}

/**
 * Loading state on the ledger paper.
 * - "mark" (default): wordmark and a rule being drawn — for short waits.
 * - "page": outline of a console page — for the role pages while their data loads.
 */
export default function LoadingScreen({ variant = "mark" }: { variant?: "mark" | "page" }) {
  return (
    <div className="ledger-page flex min-h-screen flex-col antialiased" role="status" aria-live="polite">
      <span className="sr-only">กำลังโหลดข้อมูล</span>
      {variant === "page" ? (
        <PageOutline />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
          <span className="text-[22px] font-semibold tracking-tight" style={{ color: lg.ink }}>Math by Seng</span>
          <div className="lg-loadbar w-44" aria-hidden="true" />
          <span className="num text-[13px]" style={{ color: lg.muted }}>กำลังโหลดข้อมูล</span>
        </div>
      )}
    </div>
  );
}

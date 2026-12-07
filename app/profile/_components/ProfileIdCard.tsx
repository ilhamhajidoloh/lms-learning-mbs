import React from "react";
import type { Role } from "../../context/UserContext";
import { lg, panelStyle, Initials, RoleGlyph, ROLE_LABEL } from "../../components/ledger";
import { formatThaiDate } from "../../lib/date";

interface ProfileIdCardProps {
  role: Extract<Role, "teacher" | "student">;
  displayName: string;
  username: string;
  userId: string | null;
  studentLevel?: string;
  createdAt?: number;
  coursesCount: number;
  completedLessonsCount: number;
}

const CARD_META = {
  teacher: {
    ariaLabel: "บัตรประจำตัวครูผู้สอน",
    titleTh: "บัตรประจำตัวครูผู้สอน",
    codeEn: "TEACHER ID",
    footerLeft: "ออกบัตรโดย Math by Seng",
    footerRight: "TEACHER · VERIFIED",
    topBarBg: lg.ink,
    topBarFg: lg.onInk,
    badgeBg: lg.accent,
    badgeFg: lg.onAccent,
  },
  student: {
    ariaLabel: "บัตรประจำตัวนักเรียน",
    titleTh: "บัตรประจำตัวนักเรียน",
    codeEn: "STUDENT ID",
    footerLeft: "บัตรประจำตัวผู้เรียน · Math by Seng",
    footerRight: "STUDENT · ACTIVE",
    topBarBg: lg.surface,
    topBarFg: lg.ink,
    badgeBg: lg.accent,
    badgeFg: lg.onAccent,
  },
} as const;

/** Ledger-styled ID card for teachers and students on /profile. */
export function ProfileIdCard({
  role,
  displayName,
  username,
  userId,
  studentLevel,
  createdAt,
  coursesCount,
  completedLessonsCount,
}: ProfileIdCardProps) {
  const meta = CARD_META[role];
  const shortId = userId ? userId.slice(0, 8).toUpperCase() : "—";

  const fields: { label: string; value: React.ReactNode }[] =
    role === "teacher"
      ? [
          {
            label: "ตำแหน่ง",
            value: (
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: lg.accent }} />
                {ROLE_LABEL.teacher}
              </span>
            ),
          },
          { label: "คอร์สที่สอน", value: <span className="num">{coursesCount} คอร์ส</span> },
          { label: "รหัสประจำตัว", value: <span className="num">{shortId}</span> },
          { label: "เข้าร่วมเมื่อ", value: <span className="num">{createdAt ? formatThaiDate(createdAt) : "—"}</span> },
        ]
      : [
          { label: "ระดับชั้น", value: studentLevel || "ยังไม่ระบุ" },
          {
            label: "สถานะ",
            value: (
              <span className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: lg.accent }} />
                {ROLE_LABEL.student}
              </span>
            ),
          },
          { label: "บทเรียนที่จบ", value: <span className="num">{completedLessonsCount} บท</span> },
          { label: "รหัสนักเรียน", value: <span className="num">{shortId}</span> },
        ];

  return (
    <section
      aria-label={meta.ariaLabel}
      className="overflow-hidden"
      style={{
        ...panelStyle,
        borderTop: role === "student" ? `3px solid ${lg.accent}` : `1px solid ${lg.ink}`,
      }}
    >
      {/* Top ID header strip */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 px-6 py-3"
        style={{
          backgroundColor: meta.topBarBg,
          color: meta.topBarFg,
          borderBottom: `1px solid ${lg.ink}`,
        }}
      >
        <div className="flex items-center gap-2.5">
          <span className="num text-[11px] font-semibold tracking-wider opacity-80">{meta.codeEn}</span>
          <span aria-hidden="true" className="opacity-40">·</span>
          <span className="text-sm font-medium">{meta.titleTh}</span>
        </div>
        <span
          className="num inline-flex items-center gap-1.5 rounded-[3px] px-2 py-0.5 text-[11px] font-medium"
          style={{ backgroundColor: meta.badgeBg, color: meta.badgeFg }}
        >
          {ROLE_LABEL[role]}
        </span>
      </div>

      {/* Card body */}
      <div className="flex flex-col gap-6 px-6 py-6 sm:flex-row sm:items-center">
        <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:items-center sm:gap-2">
          <div
            className="rounded-md p-1"
            style={{ border: `1px solid ${role === "student" ? lg.accent : lg.ink}`, backgroundColor: lg.ground }}
          >
            <Initials name={displayName} size={68} />
          </div>
          <div className="flex items-center gap-1.5 sm:justify-center">
            <RoleGlyph role={role} size={16} />
            <span className="num text-[11px]" style={{ color: lg.muted }}>
              @{username || "—"}
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="m-0 truncate text-2xl font-medium" style={{ color: lg.ink }}>
            {displayName}
          </h1>
          <p className="num m-0 mt-0.5 text-xs" style={{ color: lg.muted }}>
            Math by Seng · {meta.titleTh}
            {role === "student" && createdAt ? ` · สมัคร ${formatThaiDate(createdAt)}` : ""}
          </p>

          <dl
            className="m-0 mt-4 grid grid-cols-2 gap-x-6 gap-y-3 pt-4"
            style={{ borderTop: `1px solid ${lg.lineSoft}` }}
          >
            {fields.map((f) => (
              <div key={f.label} className="min-w-0">
                <dt className="text-[11px]" style={{ color: lg.muted }}>
                  {f.label}
                </dt>
                <dd className="m-0 mt-0.5 truncate text-sm font-normal" style={{ color: lg.ink }}>
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Bottom card strip */}
      <div
        className="num flex flex-wrap items-center justify-between gap-2 px-6 py-2.5 text-[11px]"
        style={{
          borderTop: `1px dashed ${lg.line}`,
          backgroundColor: lg.ground,
          color: lg.muted,
        }}
      >
        <span>{meta.footerLeft}</span>
        <span>{meta.footerRight}</span>
      </div>
    </section>
  );
}

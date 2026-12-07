"use client";

import React from "react";
import { formatThaiDateTime } from "../lib/date";
import { lg } from "./ledger";
import { JoinLiveClassButton } from "./JoinLiveClassButton";

export interface LiveClassData {
  id: string;
  course_id: string;
  course_title?: string;
  lesson_id?: string | null;
  room_name: string;
  title: string;
  description?: string | null;
  scheduled_at?: string | null;
  duration_minutes: number;
  host_id: string;
  host_name?: string;
  is_active: boolean;
  participant_count?: number;
  created_at?: string;
}

interface LiveClassCardProps {
  liveClass: LiveClassData;
  isTeacher?: boolean;
  displayName?: string;
  onStart?: (id: string) => void;
  onEnd?: (id: string) => void;
  onDelete?: (id: string) => void;
  /** Suppress the bottom rule on the last row of a list. */
  last?: boolean;
}

/** One live class as a ledger row. Render inside a <ul>. */
export function LiveClassCard({
  liveClass,
  isTeacher = false,
  displayName = "ผู้ใช้งาน",
  onStart,
  onEnd,
  onDelete,
  last,
}: LiveClassCardProps) {
  const when = liveClass.scheduled_at ? formatThaiDateTime(liveClass.scheduled_at) : "ไม่ระบุเวลา";
  const linkBtn = "num cursor-pointer text-xs hover:underline";

  return (
    <li
      className="lg-row flex flex-wrap items-center gap-x-5 gap-y-3 px-6 py-4"
      style={last ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
    >
      <span
        className="num w-20 shrink-0 rounded-[3px] px-1.5 text-center text-xs"
        style={
          liveClass.is_active
            ? { backgroundColor: lg.accent, color: lg.onAccent, border: `1px solid ${lg.accent}` }
            : { color: lg.muted, border: `1px dashed ${lg.line}` }
        }
      >
        {liveClass.is_active ? "สดอยู่" : "ยังไม่เริ่ม"}
      </span>

      <div className="min-w-0 flex-1 basis-64">
        <div className="truncate text-[15px]">{liveClass.title}</div>
        <div className="num text-xs" style={{ color: lg.muted }}>
          {when} · {liveClass.duration_minutes} นาที
          {liveClass.host_name ? ` · ครู ${liveClass.host_name}` : ""}
          {typeof liveClass.participant_count === "number" ? ` · เข้าร่วม ${liveClass.participant_count} คน` : ""}
        </div>
        {liveClass.description && (
          <div className="line-clamp-1 text-[13px]" style={{ color: lg.ink2 }}>
            {liveClass.description}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <JoinLiveClassButton
          variant="ledger"
          liveClassId={liveClass.id}
          roomName={liveClass.room_name}
          displayName={displayName}
          isActive={liveClass.is_active}
          isModerator={isTeacher}
        />
        {isTeacher &&
          (liveClass.is_active ? (
            <button type="button" onClick={() => onEnd?.(liveClass.id)} className={linkBtn} style={{ color: lg.ink2 }}>
              ปิดห้อง
            </button>
          ) : (
            <button type="button" onClick={() => onStart?.(liveClass.id)} className={linkBtn} style={{ color: lg.accent }}>
              เริ่มสอนสด →
            </button>
          ))}
        {isTeacher && onDelete && (
          <button type="button" onClick={() => onDelete(liveClass.id)} className={linkBtn} style={{ color: lg.danger }}>
            ลบ
          </button>
        )}
      </div>
    </li>
  );
}

export default LiveClassCard;

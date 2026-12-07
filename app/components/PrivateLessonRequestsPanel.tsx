"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { formatThaiDateTime, isoToLocalInput } from "@/app/lib/date";
import { lg, panelStyle, btn, inputClass, inputStyle, SectionHead } from "./ledger";
import { LedgerModal, Field, FormError, textareaClass } from "./LedgerModal";
import { type PrivateLessonRequest } from "./PrivateLessonBookingCard";

function selectedSlotsFor(request: PrivateLessonRequest) {
  if (request.requested_slots?.length > 0) return [...request.requested_slots].sort();
  return [isoToLocalInput(request.requested_at).slice(11, 16)];
}

function summarizeSlots(slots: string[]) {
  const minutes = slots.map((slot) => {
    const [hours, slotMinutes] = slot.split(":").map(Number);
    return hours * 60 + slotMinutes;
  });
  const ranges: { start: number; end: number }[] = [];
  for (const minute of minutes) {
    const previous = ranges.at(-1);
    if (previous && minute === previous.end) previous.end += 10;
    else ranges.push({ start: minute, end: minute + 10 });
  }
  const format = (minute: number) =>
    `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
  return {
    ranges: ranges.map((range) => `${format(range.start)}–${format(range.end)}`),
    totalMinutes: slots.length * 10,
  };
}

const STATUS_LABEL: Record<string, string> = {
  accepted: "ยืนยันแล้ว",
  declined: "ปฏิเสธแล้ว",
  cancelled: "ยกเลิกแล้ว",
};

export function PrivateLessonRequestsPanel({ courseId, courseTitle }: { courseId: string; courseTitle: string }) {
  const [requests, setRequests] = useState<PrivateLessonRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PrivateLessonRequest | null>(null);
  const [confirmedAt, setConfirmedAt] = useState("");
  const [teacherNote, setTeacherNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    const { data, error: fetchError } = await apiFetch<{ privateLessonRequests: PrivateLessonRequest[] }>(
      `/api/private-lesson-requests?courseId=${encodeURIComponent(courseId)}`
    );
    if (fetchError) setError(fetchError);
    else setRequests(data?.privateLessonRequests ?? []);
    setLoading(false);
  }, [courseId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRequests();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRequests]);

  const openRequest = (request: PrivateLessonRequest) => {
    setSelected(request);
    setConfirmedAt(isoToLocalInput(request.requested_at));
    setTeacherNote(request.teacher_note || "");
    setError(null);
  };

  const respond = async (action: "accepted" | "declined") => {
    if (!selected) return;
    setSaving(true);
    setError(null);
    const { error: updateError } = await apiFetch("/api/private-lesson-requests", {
      method: "PATCH",
      body: JSON.stringify({
        id: selected.id,
        action,
        confirmedAt: confirmedAt ? new Date(confirmedAt).toISOString() : null,
        teacherNote,
      }),
    });
    setSaving(false);
    if (updateError) {
      setError(updateError);
      return;
    }
    setSelected(null);
    await loadRequests();
  };

  const pending = requests.filter((request) => request.status === "pending");
  const latest = requests.filter((request) => request.status !== "pending").slice(0, 5);

  return (
    <div className="lg-enter flex flex-col gap-6 text-left">
      <section aria-label="คิวสอนตัวต่อตัว" style={panelStyle}>
        <SectionHead n={1} title="คิวสอนตัวต่อตัว" meta={`${courseTitle} · ตรวจคำขอและยืนยันเวลานัดหมาย`}>
          {pending.length > 0 && (
            <span
              className="num lg-pulse rounded-[3px] px-2 py-0.5 text-xs font-medium"
              style={{ backgroundColor: lg.accent, color: lg.onAccent }}
            >
              รอตอบ {pending.length} รายการ
            </span>
          )}
        </SectionHead>

        {loading ? (
          <p className="m-0 px-6 py-8 text-center text-sm" style={{ color: lg.muted }} role="status">
            กำลังโหลดคำขอ…
          </p>
        ) : pending.length === 0 ? (
          <p className="m-0 px-6 py-8 text-center text-sm" style={{ color: lg.muted }}>
            ยังไม่มีคำขอที่รอการตอบรับ{" "}
            <span className="num text-xs">· ∅</span>
          </p>
        ) : (
          <div>
            {pending.map((request, i) => (
              <div
                key={request.id}
                className="lg-row flex flex-wrap items-center gap-x-5 gap-y-3 px-6 py-4"
                style={i === pending.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
              >
                <span className="num w-5 text-xs" style={{ color: lg.muted }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1 basis-60 space-y-1">
                  <div className="text-[15px] font-medium" style={{ color: lg.ink }}>
                    {request.student_name}{" "}
                    <span className="text-[13px] font-normal" style={{ color: lg.muted }}>
                      · {request.course_title}
                    </span>
                  </div>
                  <div className="num text-xs" style={{ color: lg.ink2 }}>
                    ขอเวลา {formatThaiDateTime(request.requested_at)} · {request.duration_minutes} นาที
                  </div>
                  {request.requested_slots?.length > 0 && (
                    <div className="num text-xs" style={{ color: lg.muted }}>
                      บล็อกเวลา: {request.requested_slots.join(", ")}
                    </div>
                  )}
                  {request.message && (
                    <div className="text-[13px]" style={{ color: lg.muted }}>
                      “{request.message}”
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => openRequest(request)}
                  className={btn.base}
                  style={btn.primary}
                >
                  จัดการคำขอ
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {latest.length > 0 && (
        <section aria-label="ประวัติการตอบรับล่าสุด" style={panelStyle}>
          <SectionHead n={2} title="ประวัติการตอบรับล่าสุด" meta={`${latest.length} รายการ`} />
          <div>
            {latest.map((request, i) => (
              <div
                key={request.id}
                className="lg-row flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-6 py-3 text-sm"
                style={i === latest.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
              >
                <div className="min-w-0 flex-1 truncate">
                  <span style={{ color: lg.ink }}>{request.student_name}</span>{" "}
                  <span className="num text-xs" style={{ color: lg.muted }}>
                    · {formatThaiDateTime(request.requested_at)}
                  </span>
                </div>
                <span
                  className="num rounded-[3px] px-2 py-0.5 text-xs"
                  style={
                    request.status === "accepted"
                      ? { backgroundColor: lg.selected, color: lg.accent, fontWeight: 500 }
                      : { color: lg.muted, border: `1px solid ${lg.lineSoft}` }
                  }
                >
                  {STATUS_LABEL[request.status] ?? request.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {selected && (
        <LedgerModal
          onClose={() => setSelected(null)}
          title="ตอบรับคำขอสอนตัวต่อตัว"
          subtitle={`${selected.student_name} · ${selected.course_title}`}
          maxWidth="max-w-lg"
          busy={saving}
          footer={
            <>
              <button
                type="button"
                disabled={saving}
                onClick={() => void respond("declined")}
                className={btn.base}
                style={btn.ghost}
              >
                ไม่สะดวก
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void respond("accepted")}
                className={btn.base}
                style={btn.primary}
              >
                {saving ? "กำลังบันทึก…" : "ยืนยันนัดหมาย"}
              </button>
            </>
          }
        >
          <div className="flex flex-col gap-5">
            {(() => {
              const summary = summarizeSlots(selectedSlotsFor(selected));
              return (
                <div
                  className="rounded p-4"
                  style={{ border: `1px solid ${lg.line}`, backgroundColor: lg.ground }}
                >
                  <div className="text-xs font-medium" style={{ color: lg.ink }}>
                    เวลาที่นักเรียนขอ
                  </div>
                  <div className="num mt-1 text-[13px]" style={{ color: lg.ink2 }}>
                    {formatThaiDateTime(selected.requested_at)}
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {summary.ranges.map((range) => (
                      <span
                        key={range}
                        className="num rounded-[3px] px-2 py-0.5 text-xs font-medium"
                        style={{ backgroundColor: lg.surface, border: `1px solid ${lg.line}`, color: lg.ink }}
                      >
                        {range}
                      </span>
                    ))}
                  </div>
                  <div className="num mt-2 text-[11px]" style={{ color: lg.muted }}>
                    รวม {summary.totalMinutes} นาที · ช่วงที่เว้นไว้จะไม่นับรวม
                  </div>
                </div>
              );
            })()}

            <Field label="ยืนยันวันและเวลา" htmlFor="private-lesson-confirmed-at">
              <input
                id="private-lesson-confirmed-at"
                required
                type="datetime-local"
                value={confirmedAt}
                onChange={(event) => setConfirmedAt(event.target.value)}
                className={`${inputClass} num`}
                style={inputStyle}
              />
            </Field>

            <Field label="ข้อความถึงนักเรียน (ไม่บังคับ)" htmlFor="private-lesson-teacher-note">
              <textarea
                id="private-lesson-teacher-note"
                maxLength={1000}
                rows={3}
                value={teacherNote}
                onChange={(event) => setTeacherNote(event.target.value)}
                placeholder="เช่น พบกันในห้องเรียนสดตามเวลานี้"
                className={textareaClass}
                style={inputStyle}
              />
            </Field>

            {error && <FormError>{error}</FormError>}
          </div>
        </LedgerModal>
      )}
    </div>
  );
}

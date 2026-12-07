"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { alert as swalAlert, toast } from "@/lib/swal";
import { formatThaiDateTime, isoToLocalInput } from "@/app/lib/date";
import { useUser, type Course } from "@/app/context/UserContext";
import { JoinLiveClassButton } from "./JoinLiveClassButton";
import { lg, panelStyle, btn, inputClass, inputStyle, SectionHead } from "./ledger";

type RequestStatus = "pending" | "accepted" | "declined" | "cancelled";
type TeacherAvailabilityDay = { weekday: number; isAvailable: boolean; startTime: string; endTime: string };

export interface PrivateLessonRequest {
  id: string;
  course_id: string;
  course_title: string;
  student_name: string;
  teacher_name: string;
  requested_at: string;
  confirmed_at: string | null;
  duration_minutes: number;
  requested_slots: string[];
  message: string;
  teacher_note: string | null;
  live_class_id: string | null;
  live_room_name: string | null;
  live_is_active: boolean | null;
  status: RequestStatus;
  created_at: string;
}

const statusTone: Record<RequestStatus, { glyph: string; color: string }> = {
  pending: { glyph: "…", color: lg.ink2 },
  accepted: { glyph: "✓", color: lg.accent },
  declined: { glyph: "✗", color: lg.danger },
  cancelled: { glyph: "–", color: lg.muted },
};

const statusLabel: Record<RequestStatus, string> = {
  pending: "รอครูตอบรับ",
  accepted: "ยืนยันนัดแล้ว",
  declined: "ครูไม่สะดวก",
  cancelled: "ยกเลิกแล้ว",
};

function localInputTime(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:00`;
}

function nextDayLocalDate() {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return localInputTime(date).slice(0, 10);
}

function timeToMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function createTimeSlots(startTime = "08:00", endTime = "20:00") {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end - start < 10) return [];
  return Array.from({ length: Math.floor((end - start) / 10) }, (_, index) => formatSlotTime(start + index * 10));
}

function formatSlotTime(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function summarizeSelectedSlots(slots: string[]) {
  const minutes = [...new Set(slots)].sort().map((slot) => {
    const [hours, slotMinutes] = slot.split(":").map(Number);
    return hours * 60 + slotMinutes;
  });
  const ranges: { start: number; end: number; blocks: number }[] = [];

  for (const minute of minutes) {
    const previous = ranges.at(-1);
    if (previous && minute === previous.end) {
      previous.end += 10;
      previous.blocks += 1;
    } else {
      ranges.push({ start: minute, end: minute + 10, blocks: 1 });
    }
  }

  return { ranges, totalMinutes: minutes.length * 10 };
}

export function PrivateLessonBookingCard({ course }: { course: Course }) {
  const { displayName } = useUser();
  const [requests, setRequests] = useState<PrivateLessonRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingRequest, setEditingRequest] = useState<PrivateLessonRequest | null>(null);
  const [bookingDate, setBookingDate] = useState(nextDayLocalDate);
  const [bookingMinimumTime, setBookingMinimumTime] = useState(() => Date.now() + 5 * 60_000);
  const [selectedSlots, setSelectedSlots] = useState<string[]>([]);
  const [availability, setAvailability] = useState<TeacherAvailabilityDay[]>([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const bookingWeekday = new Date(`${bookingDate}T12:00:00`).getDay();
  const selectedDayAvailability = availability.find((day) => day.weekday === bookingWeekday && day.isAvailable);
  const timeSlots = selectedDayAvailability ? createTimeSlots(selectedDayAvailability.startTime, selectedDayAvailability.endTime) : [];

  const loadRequests = useCallback(async () => {
    const { data, error: fetchError } = await apiFetch<{ privateLessonRequests: PrivateLessonRequest[] }>(`/api/private-lesson-requests?courseId=${encodeURIComponent(course.id)}`);
    if (fetchError) setError(fetchError);
    else setRequests(data?.privateLessonRequests ?? []);
    setLoading(false);
  }, [course.id]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadRequests(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadRequests]);

  useEffect(() => {
    let cancelled = false;
    const loadAvailability = async () => {
      const { data, error: fetchError } = await apiFetch<{ availability: TeacherAvailabilityDay[] }>(`/api/private-lesson-availability?teacherId=${encodeURIComponent(course.instructorId)}`);
      if (cancelled) return;
      if (fetchError) setError(fetchError);
      else setAvailability(data?.availability || []);
      setAvailabilityLoading(false);
    };
    void loadAvailability();
    return () => { cancelled = true; };
  }, [course.instructorId]);

  const submitRequest = async (event: React.FormEvent) => {
    event.preventDefault();
    const requestedAt = `${bookingDate}T${selectedSlots[0]}`;
    if (!bookingDate || selectedSlots.length === 0) return;
    setSubmitting(true);
    setError(null);
    const { error: submitError } = await apiFetch("/api/private-lesson-requests", editingRequest ? {
      method: "PATCH",
      body: JSON.stringify({ id: editingRequest.id, action: "resubmit", requestedAt: new Date(requestedAt).toISOString(), requestedSlots: selectedSlots, durationMinutes: selectedSlots.length * 10, message }),
    } : {
      method: "POST",
      body: JSON.stringify({ courseId: course.id, requestedAt: new Date(requestedAt).toISOString(), requestedSlots: selectedSlots, durationMinutes: selectedSlots.length * 10, message }),
    });
    setSubmitting(false);
    if (submitError) {
      setError(submitError);
      return;
    }
    setMessage("");
    setEditingRequest(null);
    setShowForm(false);
    await loadRequests();
  };

  const openNewRequestForm = () => {
    setBookingMinimumTime(Date.now() + 5 * 60_000);
    setEditingRequest(null);
    setBookingDate(nextDayLocalDate());
    setSelectedSlots([]);
    setMessage("");
    setError(null);
    setShowForm((current) => !current);
  };

  const editDeclinedRequest = (request: PrivateLessonRequest) => {
    setEditingRequest(request);
    const localDateTime = isoToLocalInput(request.requested_at);
    setBookingDate(localDateTime.slice(0, 10));
    const previousSlot = localDateTime.slice(11, 16);
    const savedSlots = request.requested_slots?.filter((slot) => timeSlots.includes(slot)) ?? [];
    const nextSlots = savedSlots.length > 0 ? savedSlots : [timeSlots.includes(previousSlot) ? previousSlot : "09:00"];
    setSelectedSlots(nextSlots);
    setMessage(request.message);
    setError(null);
    setShowForm(true);
  };

  const cancelRequest = async (id: string, isConfirmedAppointment = false) => {
    const confirmed = await swalAlert.confirm(
      isConfirmedAppointment ? "ยืนยันการยกเลิกนัดหมาย?" : "ยืนยันการยกเลิกคำขอ?",
      isConfirmedAppointment ? "ห้องเรียนส่วนตัวที่สร้างไว้จะถูกยกเลิกด้วย" : "ครูจะไม่สามารถตอบรับคำขอนี้ได้อีก",
      "ยืนยันการยกเลิก",
    );
    if (!confirmed) return;
    const { error: cancelError } = await apiFetch("/api/private-lesson-requests", {
      method: "PATCH",
      body: JSON.stringify({ id, action: "cancelled" }),
    });
    if (cancelError) {
      setError(cancelError);
      await swalAlert.error("ยกเลิกนัดหมายไม่สำเร็จ", cancelError);
    } else {
      toast.success("ยกเลิกนัดหมายเรียบร้อยแล้ว");
      await loadRequests();
    }
  };

  const deleteRequest = async (id: string) => {
    const confirmed = await swalAlert.confirm(
      "ลบรายการนัดหมาย?",
      "รายการนี้จะถูกลบอย่างถาวรและไม่สามารถกู้คืนได้",
      "ลบรายการ",
    );
    if (!confirmed) return;
    const { error: deleteError } = await apiFetch("/api/private-lesson-requests", {
      method: "DELETE",
      body: JSON.stringify({ id }),
    });
    if (deleteError) {
      setError(deleteError);
      await swalAlert.error("ลบรายการไม่สำเร็จ", deleteError);
    } else {
      toast.success("ลบรายการนัดหมายเรียบร้อยแล้ว");
      await loadRequests();
    }
  };

  const bookingSummary = summarizeSelectedSlots(selectedSlots);

  const linkCls = "num inline-flex min-h-9 cursor-pointer items-center px-1 text-xs hover:underline";

  return (
    <section aria-label="จองเวลาสอนตัวต่อตัว" className="lg-enter" style={panelStyle}>
      <SectionHead n={1} title="จองเวลาสอนตัวต่อตัว" meta={`${course.title} · ครู${course.instructor}`}>
        <button type="button" onClick={openNewRequestForm} className={btn.base} style={btn.primary}>
          {showForm && !editingRequest ? "ปิดแบบฟอร์ม" : "+ ขอเวลานัดเรียน"}
        </button>
      </SectionHead>

      {showForm && (
        <form
          onSubmit={submitRequest}
          className="grid grid-cols-1 gap-5 px-6 py-5 md:grid-cols-2"
          style={{ borderBottom: `1px solid ${lg.line}`, backgroundColor: lg.ground }}
        >
          {editingRequest && (
            <p className="m-0 text-sm md:col-span-2" style={{ color: lg.accent }}>
              กำลังแก้ไขคำขอ — บันทึกเพื่ออัปเดตคิวของครู
            </p>
          )}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="booking-date" className="num text-xs" style={{ color: lg.muted }}>วันที่ต้องการ</label>
            <input
              id="booking-date"
              required
              type="date"
              min={localInputTime(new Date(bookingMinimumTime)).slice(0, 10)}
              value={bookingDate}
              onChange={(event) => { setBookingDate(event.target.value); setSelectedSlots([]); }}
              className={`${inputClass} lg-focus`}
              style={{ ...inputStyle, minHeight: 44 }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="booking-message" className="num text-xs" style={{ color: lg.muted }}>หัวข้อที่อยากให้ช่วย (ไม่บังคับ)</label>
            <input
              id="booking-message"
              maxLength={1000}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="เช่น ขอทบทวนเรื่องสมการกำลังสอง"
              className={`${inputClass} lg-focus`}
              style={{ ...inputStyle, minHeight: 44 }}
            />
          </div>

          <fieldset className="m-0 min-w-0 space-y-2.5 border-0 p-0 md:col-span-2">
            <legend className="p-0 text-[15px]">
              เลือกบล็อกเวลา
              <span className="num ml-2 text-xs" style={{ color: lg.muted }}>1 บล็อก = 10 นาที · เลือกหลายบล็อกและเว้นช่วงได้ สูงสุด 12 บล็อก</span>
            </legend>
            {availabilityLoading ? (
              <p className="m-0 flex items-center gap-2 text-sm" style={{ color: lg.muted }}>
                <Loader2 className="h-4 w-4 animate-spin" /> กำลังโหลดเวลาว่างของครู…
              </p>
            ) : !selectedDayAvailability ? (
              <p className="m-0 px-3 py-3 text-sm" style={{ border: `1px dashed ${lg.line}`, borderRadius: 4, color: lg.muted }}>
                ครูยังไม่เปิดรับจองในวันนี้ กรุณาเลือกวันอื่น
              </p>
            ) : (
              <>
                <p className="num m-0 text-[13px]" style={{ color: lg.ink2 }}>
                  ครูเปิดรับจอง {selectedDayAvailability.startTime}–{selectedDayAvailability.endTime}
                </p>
                <div className="grid max-h-64 grid-cols-3 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
                  {timeSlots.map((slot) => {
                    const isPast = new Date(`${bookingDate}T${slot}:00`).getTime() < bookingMinimumTime;
                    const selected = selectedSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        aria-pressed={selected}
                        disabled={isPast || (!selected && selectedSlots.length >= 12)}
                        onClick={() => setSelectedSlots((current) => selected ? current.filter((value) => value !== slot) : [...current, slot].sort())}
                        className="num min-h-10 cursor-pointer text-xs disabled:cursor-not-allowed disabled:opacity-35"
                        style={{
                          borderRadius: 4,
                          border: `1px solid ${selected ? lg.ink : lg.line}`,
                          backgroundColor: selected ? lg.ink : lg.surface,
                          color: selected ? lg.onInk : lg.ink2,
                        }}
                      >
                        {slot}–{formatSlotTime(timeToMinutes(slot) + 10)}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            <div className="space-y-1.5 px-3.5 py-3" style={{ border: `1px solid ${lg.line}`, borderRadius: 4, backgroundColor: lg.surface }}>
              <p className="num m-0 text-xs" style={{ color: lg.muted }}>สรุปเวลาที่เลือก</p>
              {bookingSummary.ranges.length === 0 ? (
                <p className="m-0 text-sm" style={{ color: lg.muted }}>ยังไม่ได้เลือกบล็อกเวลา</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {bookingSummary.ranges.map((range) => (
                    <span
                      key={`${range.start}-${range.end}`}
                      className="num px-2 py-0.5 text-[13px]"
                      style={{ border: `1px solid ${lg.accent}`, borderRadius: 3, color: lg.accent }}
                    >
                      {formatSlotTime(range.start)}–{formatSlotTime(range.end)} ({range.blocks * 10} นาที)
                    </span>
                  ))}
                </div>
              )}
              <p className="num m-0 text-xs" style={{ color: lg.muted }}>รวม {bookingSummary.totalMinutes} นาที · ช่วงที่เว้นไว้ไม่นับรวม</p>
            </div>
          </fieldset>

          <div className="flex justify-end gap-2 md:col-span-2">
            <button type="button" onClick={() => { setShowForm(false); setEditingRequest(null); }} className={btn.base} style={btn.ghost}>
              ยกเลิก
            </button>
            <button
              disabled={submitting || selectedSlots.length === 0}
              className={btn.base}
              style={btn.primary}
            >
              {submitting ? "กำลังบันทึก…" : editingRequest ? editingRequest.status === "pending" ? "บันทึกการแก้ไข" : "ส่งคำขอใหม่" : "ส่งคำขอถึงครู"}
            </button>
          </div>
        </form>
      )}

      {error && (
        <p role="alert" className="m-0 px-6 py-3 text-sm" style={{ color: lg.danger, borderBottom: `1px solid ${lg.lineSoft}` }}>
          {error}
        </p>
      )}

      {loading ? (
        <p className="m-0 flex items-center gap-2 px-6 py-5 text-sm" style={{ color: lg.muted }}>
          <Loader2 className="h-4 w-4 animate-spin" /> กำลังโหลดรายการนัดหมาย…
        </p>
      ) : requests.length === 0 ? (
        <p className="m-0 px-6 py-5 text-sm" style={{ color: lg.muted }}>ยังไม่มีคำขอนัดเรียนส่วนตัวสำหรับรายวิชานี้</p>
      ) : (
        requests.slice(0, 4).map((request, i, arr) => {
          const tone = statusTone[request.status];
          return (
            <div
              key={request.id}
              className="lg-row flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-4"
              style={i === arr.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
            >
              <span className="num w-36 shrink-0 text-[13px]" style={{ color: tone.color, fontWeight: 500 }}>
                <span aria-hidden="true">{tone.glyph} </span>{statusLabel[request.status]}
              </span>
              <div className="min-w-0 flex-1 basis-56 space-y-0.5">
                <div className="truncate text-[15px]">{request.course_title}</div>
                <div className="num text-[13px]" style={{ color: lg.ink2 }}>
                  {formatThaiDateTime(request.confirmed_at || request.requested_at)} · {request.duration_minutes} นาที · ครู{request.teacher_name}
                </div>
                {request.teacher_note && (
                  <p className="m-0 mt-1 px-3 py-1.5 text-[13px]" style={{ borderLeft: `2px solid ${lg.accent}`, backgroundColor: lg.selected, color: lg.ink2 }}>
                    ครูตอบกลับ: {request.teacher_note}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1">
                {request.status === "pending" && (
                  <>
                    <button type="button" onClick={() => editDeclinedRequest(request)} className={linkCls} style={{ color: lg.accent }}>แก้ไขคำขอ</button>
                    <button type="button" onClick={() => void cancelRequest(request.id)} className={linkCls} style={{ color: lg.danger }}>ยกเลิกคำขอ</button>
                  </>
                )}
                {request.status === "declined" && (
                  <>
                    <button type="button" onClick={() => editDeclinedRequest(request)} className={linkCls} style={{ color: lg.accent }}>แก้ไข</button>
                    <button type="button" onClick={() => void deleteRequest(request.id)} className={linkCls} style={{ color: lg.danger }}>ลบ</button>
                  </>
                )}
                {request.status === "accepted" && (
                  <>
                    {request.live_class_id && request.live_room_name && (
                      <JoinLiveClassButton
                        liveClassId={request.live_class_id}
                        roomName={request.live_room_name}
                        displayName={displayName}
                        isActive={request.live_is_active === true}
                        variant="ledger"
                      >
                        เข้าห้องเรียน
                      </JoinLiveClassButton>
                    )}
                    <button type="button" onClick={() => void cancelRequest(request.id, true)} className={linkCls} style={{ color: lg.danger }}>ยกเลิกนัด</button>
                  </>
                )}
                {request.status === "cancelled" && (
                  <button type="button" onClick={() => void deleteRequest(request.id)} className={linkCls} style={{ color: lg.danger }}>ลบรายการ</button>
                )}
              </div>
            </div>
          );
        })
      )}
    </section>
  );
}

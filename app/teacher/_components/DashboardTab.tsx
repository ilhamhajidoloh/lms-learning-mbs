"use client";

import React from "react";
import Link from "next/link";
import type { Course } from "../../context/UserContext";
import { formatThaiDateTime } from "../../lib/date";
import { lg, panelStyle, btn, SectionHead } from "../../components/ledger";
import type { TeacherToday } from "./useTeacherToday";

type DetailTab = "assignments" | "lessons" | "students" | "announcements" | "private_lessons";

interface DashboardTabProps {
  displayName: string;
  teacherCourses: Course[];
  today: TeacherToday;
  setShowCourseForm: (show: boolean) => void;
  setTab: (tab: "dashboard" | "courses" | "students" | "availability") => void;
  setSelectedCourseId: (id: string | null) => void;
  setDetailTab: (tab: DetailTab) => void;
}

const linkBtn = "num cursor-pointer text-xs hover:underline";

function Row({ children, last }: { children: React.ReactNode; last?: boolean }) {
  return (
    <div
      className="lg-row flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3.5"
      style={last ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
    >
      {children}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-6 py-5 text-sm" style={{ color: lg.muted }}>
      {children}
    </p>
  );
}

export function DashboardTab({
  displayName,
  teacherCourses,
  today,
  setShowCourseForm,
  setTab,
  setSelectedCourseId,
  setDetailTab,
}: DashboardTabProps) {
  const openCourse = (courseId: string, detail: DetailTab) => {
    setSelectedCourseId(courseId);
    setDetailTab(detail);
    setTab("courses");
  };

  const { totals, ungraded, pendingRequests, liveNow, upcomingLive, acceptedRequests, tallies } = today;
  const attentionCount = ungraded.length + pendingRequests.length;
  const scheduleCount = liveNow.length + upcomingLive.length + acceptedRequests.length;
  const rate = totals.expected > 0 ? Math.round((totals.submitted / totals.expected) * 100) : 0;

  return (
    <div className="lg-stagger flex flex-col gap-8">
      {/* ── Heading + one-line totals ─────────────────────────── */}
      <section aria-label="สรุป" className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h1 className="m-0 text-2xl font-medium">{displayName}</h1>
          <p className="num mt-1 text-[13px]" style={{ color: lg.muted }}>
            นักเรียน {totals.students} · คอร์ส {totals.courses} · งาน {totals.assignments} · ส่งแล้ว{" "}
            {totals.submitted}/{totals.expected}
            {totals.expected > 0 && ` (${rate}%)`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCourseForm(true)}
          className={btn.base}
          style={btn.primary}
        >
          + สร้างคอร์สใหม่
        </button>
      </section>

      {/* ── 01 Needs attention ────────────────────────────────── */}
      <section aria-label="รอดำเนินการ" style={panelStyle}>
        <SectionHead n={1} title="รอดำเนินการ" meta={attentionCount > 0 ? `${attentionCount} รายการ` : undefined} />
        {attentionCount === 0 ? (
          <Empty>{today.loading ? "กำลังโหลด…" : "ไม่มีงานค้างตรวจและไม่มีคำขอเรียนส่วนตัวที่รอยืนยัน"}</Empty>
        ) : (
          <div>
            {ungraded.map((group, i) => (
              <Row key={group.assignment.id} last={i === attentionCount - 1}>
                <span className="num w-14 text-lg font-medium" style={{ color: lg.accent }}>
                  {group.count}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px]">{group.assignment.title}</div>
                  <div className="text-[13px]" style={{ color: lg.muted }}>
                    {group.course.title} · รอตรวจให้คะแนน
                  </div>
                </div>
                <button
                  type="button"
                  className={linkBtn}
                  style={{ color: lg.accent }}
                  onClick={() => openCourse(group.course.id, "assignments")}
                >
                  ไปตรวจ →
                </button>
              </Row>
            ))}
            {pendingRequests.map((request, i) => (
              <Row key={request.id} last={ungraded.length + i === attentionCount - 1}>
                <span className="num w-14 text-sm" style={{ color: lg.muted }}>
                  ขอเรียน
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px]">{request.student_name}</div>
                  <div className="text-[13px]" style={{ color: lg.muted }}>
                    {request.course_title} · {formatThaiDateTime(request.requested_at)} · {request.duration_minutes} นาที
                  </div>
                </div>
                <button
                  type="button"
                  className={linkBtn}
                  style={{ color: lg.accent }}
                  onClick={() => openCourse(request.course_id, "private_lessons")}
                >
                  ตอบคำขอ →
                </button>
              </Row>
            ))}
          </div>
        )}
      </section>

      {/* ── 02 Schedule ───────────────────────────────────────── */}
      <section aria-label="กำหนดการ" style={panelStyle}>
        <SectionHead n={2} title="กำหนดการ" meta={scheduleCount > 0 ? `${scheduleCount} รายการ` : undefined}>
          <Link href="/teacher/live-classes" className={linkBtn} style={{ color: lg.accent }}>
            ห้องเรียนสด →
          </Link>
          <Link href="/teacher/broadcasts" className={linkBtn} style={{ color: lg.accent }}>
            ถ่ายทอด OBS →
          </Link>
        </SectionHead>
        {scheduleCount === 0 ? (
          <Empty>{today.loading ? "กำลังโหลด…" : "ยังไม่มีห้องเรียนสดหรือนัดสอนส่วนตัวที่กำลังจะถึง"}</Empty>
        ) : (
          <div>
            {liveNow.map((item, i) => (
              <Row key={item.id} last={i === scheduleCount - 1}>
                <span
                  className="num rounded-[3px] px-1.5 text-xs"
                  style={{ backgroundColor: lg.accent, color: lg.onAccent }}
                >
                  สดอยู่
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px]">{item.title}</div>
                  <div className="text-[13px]" style={{ color: lg.muted }}>
                    {item.course_title ?? "ห้องเรียนสด"}
                    {typeof item.participant_count === "number" && ` · ${item.participant_count} คนในห้อง`}
                  </div>
                </div>
                <Link href="/teacher/live-classes" className={linkBtn} style={{ color: lg.accent }}>
                  เข้าห้อง →
                </Link>
              </Row>
            ))}
            {upcomingLive.slice(0, 4).map((item, i) => (
              <Row key={item.id} last={liveNow.length + i === scheduleCount - 1}>
                <span className="num text-xs" style={{ color: lg.muted }}>
                  {formatThaiDateTime(item.scheduled_at)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px]">{item.title}</div>
                  <div className="text-[13px]" style={{ color: lg.muted }}>
                    {item.course_title ?? "ห้องเรียนสด"} · {item.duration_minutes} นาที
                  </div>
                </div>
              </Row>
            ))}
            {acceptedRequests.slice(0, 4).map((request, i) => (
              <Row key={request.id} last={liveNow.length + Math.min(upcomingLive.length, 4) + i === scheduleCount - 1}>
                <span className="num text-xs" style={{ color: lg.muted }}>
                  {formatThaiDateTime(request.confirmed_at ?? request.requested_at)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px]">สอนส่วนตัว · {request.student_name}</div>
                  <div className="text-[13px]" style={{ color: lg.muted }}>
                    {request.course_title} · {request.duration_minutes} นาที
                  </div>
                </div>
              </Row>
            ))}
          </div>
        )}
      </section>

      {/* ── 03 Courses as a table of contents ─────────────────── */}
      <section aria-label="คอร์สของฉัน" style={panelStyle}>
        <SectionHead n={3} title="คอร์สของฉัน" meta={`${teacherCourses.length} คอร์ส`}>
          <button type="button" className={linkBtn} style={{ color: lg.accent }} onClick={() => setTab("courses")}>
            ดูทั้งหมด →
          </button>
        </SectionHead>
        {teacherCourses.length === 0 ? (
          <div className="px-6 py-6">
            <p className="m-0 text-[15px]">ยังไม่มีคอร์สที่เปิดสอน</p>
            <p className="mb-4 mt-1 text-[13px]" style={{ color: lg.muted }}>
              สร้างคอร์สแรกเพื่อเริ่มใส่บทเรียน งานมอบหมาย และแบบทดสอบ
            </p>
            <button type="button" onClick={() => setShowCourseForm(true)} className={btn.base} style={btn.primary}>
              + สร้างคอร์สแรก
            </button>
          </div>
        ) : (
          <div>
            {tallies.map((tally, i) => (
              <Row key={tally.course.id} last={i === tallies.length - 1}>
                <span className="num w-8 text-[13px]" style={{ color: lg.accent }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1 basis-56">
                  <div className="truncate text-[15px]">{tally.course.title}</div>
                  <div className="text-[13px]" style={{ color: lg.muted }}>
                    {tally.course.levelLabel || "ทุกชั้นเรียน"}
                  </div>
                </div>
                <div className="num flex gap-x-6 text-[13px]" style={{ color: lg.ink2 }}>
                  <span title="บทเรียน">{tally.course.lessonsCount} บท</span>
                  <span title="นักเรียน">{tally.students} คน</span>
                  <span title="ส่งงานแล้ว / ที่ควรได้รับ">
                    ส่ง {tally.submitted}/{tally.expected}
                  </span>
                  {tally.ungraded > 0 && <span style={{ color: lg.accent }}>รอตรวจ {tally.ungraded}</span>}
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    className={linkBtn}
                    style={{ color: lg.accent }}
                    onClick={() => openCourse(tally.course.id, "lessons")}
                  >
                    บทเรียน →
                  </button>
                  <button
                    type="button"
                    className={linkBtn}
                    style={{ color: lg.accent }}
                    onClick={() => openCourse(tally.course.id, "assignments")}
                  >
                    งาน/ควิซ →
                  </button>
                </div>
              </Row>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

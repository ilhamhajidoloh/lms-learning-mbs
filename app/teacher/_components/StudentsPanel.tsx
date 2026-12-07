"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { Assignment, Enrollment, StudentSubmission } from "../../context/UserContext";
import { alert as swalAlert } from "../../../lib/swal";
import { lg, panelStyle, btn, inputClass, inputStyle, SectionHead, Initials } from "../../components/ledger";
import { formatThaiDate, formatThaiDateTime } from "../../lib/date";
import Swal from "sweetalert2";

interface StudentsPanelProps {
  enrollments: Enrollment[];
  courseId: string;
  submissions: StudentSubmission[];
  courseAssignments: Assignment[];
  viewingStudentId: string | null;
  setViewingStudentId: (id: string | null) => void;
  setShowAddStudentModal: (show: boolean) => void;
  teacherRemoveStudent: (courseId: string, studentId: string) => Promise<{ success: boolean; error?: string }>;
}

export function StudentsPanel({
  enrollments,
  courseId,
  submissions,
  courseAssignments,
  viewingStudentId,
  setViewingStudentId,
  setShowAddStudentModal,
  teacherRemoveStudent,
}: StudentsPanelProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const courseEnrollments = enrollments.filter((e) => e.courseId === courseId);

  const filteredEnrollments = courseEnrollments.filter(
    (e) =>
      (e.studentName || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.studentUsername && e.studentUsername.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (e.studentId && e.studentId.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const th = "px-4 py-3 text-left text-[13px] font-normal";
  const link = "num cursor-pointer text-xs hover:underline";

  if (viewingStudentId) {
    const currentEnrollment = courseEnrollments.find((s) => s.studentId === viewingStudentId);
    const studentName = currentEnrollment?.studentName || "นักเรียน";
    const studentSubs = submissions.filter((s) => s.studentId === viewingStudentId);

    return (
      <div className="flex flex-col gap-5">
        <button
          type="button"
          onClick={() => setViewingStudentId(null)}
          className="num cursor-pointer self-start text-xs hover:underline"
          style={{ color: lg.accent }}
        >
          ← กลับรายชื่อนักเรียน
        </button>

        <section aria-label={`ประวัติการส่งงานของ ${studentName}`} style={panelStyle}>
          <div className="flex items-center gap-4 px-6 py-5" style={{ borderBottom: `1px solid ${lg.ink}` }}>
            <Initials name={studentName} size={42} />
            <div>
              <h3 className="m-0 text-xl font-medium">{studentName}</h3>
              <div className="num text-[13px]" style={{ color: lg.muted }}>
                {viewingStudentId}
                {currentEnrollment?.studentUsername && ` · @${currentEnrollment.studentUsername}`}
              </div>
            </div>
          </div>

          {courseAssignments.length === 0 ? (
            <p className="m-0 px-6 py-5 text-sm" style={{ color: lg.muted }}>
              ยังไม่มีงานมอบหมายในวิชานี้
            </p>
          ) : (
            <ul className="lg-stagger m-0 list-none p-0">
              {courseAssignments.map((a, i) => {
                const sub = studentSubs.find((s) => s.assignmentId === a.id);
                return (
                  <li
                    key={a.id}
                    className="lg-row flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3.5"
                    style={i === courseAssignments.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
                  >
                    <span className="num w-8 text-[13px]" style={{ color: lg.accent }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1 basis-56">
                      <div className="truncate text-[15px]">{a.title}</div>
                      <div className="num text-xs" style={{ color: lg.muted }}>
                        กำหนดส่ง {a.closeAt ? formatThaiDateTime(a.closeAt) : formatThaiDate(a.dueDate)} · เต็ม {a.points}
                      </div>
                    </div>
                    <span
                      className="num rounded-[3px] px-1.5 text-xs"
                      style={
                        sub
                          ? { backgroundColor: lg.selected, color: lg.accent, border: `1px solid ${lg.line}` }
                          : { color: lg.muted, border: `1px dashed ${lg.line}` }
                      }
                    >
                      {sub ? "ส่งแล้ว" : "ยังไม่ส่ง"}
                    </span>
                    {sub &&
                      (sub.type === "file" ? (
                        <button
                          type="button"
                          className={link}
                          style={{ color: lg.accent }}
                          onClick={() =>
                            Swal.fire({
                              icon: "info",
                              title: "ไฟล์การบ้านที่ส่ง",
                              text: sub.fileName || "ไม่มีชื่อไฟล์",
                              confirmButtonText: "ตกลง",
                              confirmButtonColor: "#1f6b45",
                            })
                          }
                        >
                          ดูชื่อไฟล์ →
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={link}
                          style={{ color: lg.accent }}
                          onClick={() => {
                            const opened = window.open(`/teacher/review/${encodeURIComponent(sub.id)}`, "_blank");
                            if (!opened) router.push(`/teacher/review/${sub.id}`);
                          }}
                        >
                          ตรวจคำตอบ ({(sub.score ?? 0).toFixed(2)}/{a.points}) →
                        </button>
                      ))}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-[13px]" style={{ color: lg.muted }}>
          เลือกชื่อนักเรียนเพื่อดูประวัติการส่งงานและคะแนน
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {courseEnrollments.length > 0 && (
            <>
              <label htmlFor="student-search" className="sr-only">
                ค้นหานักเรียน
              </label>
              <input
                id="student-search"
                type="search"
                placeholder="ค้นหาชื่อ หรือ ID"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`${inputClass} !w-56`}
                style={inputStyle}
              />
            </>
          )}
          <button type="button" onClick={() => setShowAddStudentModal(true)} className={btn.base} style={btn.primary}>
            + ดึงนักเรียนเข้าคอร์ส
          </button>
        </div>
      </div>

      <section aria-label="รายชื่อนักเรียน" style={panelStyle}>
        <SectionHead n={1} title="นักเรียนในคอร์ส" meta={`${courseEnrollments.length} คน`} />
        <div className="md:hidden">
          {filteredEnrollments.length === 0 ? (
            <div className="px-5 py-6 text-sm" style={{ color: lg.muted }}>
              {searchQuery ? "ไม่พบนักเรียนที่ค้นหา" : "ยังไม่มีนักเรียนลงทะเบียนในคอร์สนี้"}
            </div>
          ) : (
            filteredEnrollments.map((e, idx) => {
              const studentSubs = submissions.filter(
                (sub) => sub.studentId === e.studentId && courseAssignments.some((a) => a.id === sub.assignmentId)
              );
              const submittedCount = courseAssignments.filter((a) =>
                studentSubs.some((sub) => sub.assignmentId === a.id)
              ).length;
              const complete = courseAssignments.length > 0 && submittedCount === courseAssignments.length;
              const quizSubs = studentSubs.filter((sub) => sub.type === "quiz" && Number.isFinite(Number(sub.score)));
              const avgScore =
                quizSubs.length > 0
                  ? (quizSubs.reduce((acc, sub) => acc + Number(sub.score), 0) / quizSubs.length).toFixed(1)
                  : "–";

              return (
                <div
                  key={e.studentId ?? idx}
                  className="lg-row flex items-center justify-between gap-3 px-5 py-3.5"
                  style={idx === filteredEnrollments.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
                >
                  <div className="min-w-0 space-y-1">
                    <button
                      type="button"
                      disabled={!e.studentId}
                      onClick={() => e.studentId && setViewingStudentId(e.studentId)}
                      className="cursor-pointer truncate text-left text-[15px] hover:underline"
                    >
                      {e.studentName}
                      {e.studentUsername && (
                        <span className="num ml-1.5 text-xs" style={{ color: lg.muted }}>
                          @{e.studentUsername}
                        </span>
                      )}
                    </button>
                    <div className="num flex flex-wrap gap-x-3 text-xs" style={{ color: lg.muted }}>
                      <span style={{ color: complete ? lg.accent : lg.ink2 }}>
                        ส่งงาน {submittedCount}/{courseAssignments.length}
                        {complete && " ครบ"}
                      </span>
                      <span>เฉลี่ยควิซ {avgScore}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`${link} shrink-0`}
                    style={{ color: lg.danger }}
                    onClick={async () => {
                      if (e.studentId && courseId) {
                        const confirmed = await swalAlert.confirm(
                          "ยืนยันการลบนักเรียน",
                          `คุณต้องการลบนักเรียน "${e.studentName}" ออกจากคอร์สเรียนใช่หรือไม่?`
                        );
                        if (confirmed) {
                          await teacherRemoveStudent(courseId, e.studentId);
                        }
                      }
                    }}
                  >
                    ลบออก
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr style={{ borderBottom: `1px solid ${lg.line}`, color: lg.muted }}>
                <th scope="col" className={th}>
                  ชื่อ-นามสกุล
                </th>
                <th scope="col" className={th}>
                  ส่งงาน
                </th>
                <th scope="col" className={th}>
                  คะแนนเฉลี่ยควิซ
                </th>
                <th scope="col" className={`${th} text-right`}>
                  <span className="sr-only">การจัดการ</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredEnrollments.map((e, idx) => {
                const studentSubs = submissions.filter(
                  (sub) => sub.studentId === e.studentId && courseAssignments.some((a) => a.id === sub.assignmentId)
                );
                const submittedCount = courseAssignments.filter((a) =>
                  studentSubs.some((sub) => sub.assignmentId === a.id)
                ).length;
                const complete = courseAssignments.length > 0 && submittedCount === courseAssignments.length;

                const quizSubs = studentSubs.filter((sub) => sub.type === "quiz" && Number.isFinite(Number(sub.score)));
                const avgScore =
                  quizSubs.length > 0
                    ? (quizSubs.reduce((acc, sub) => acc + Number(sub.score), 0) / quizSubs.length).toFixed(1)
                    : "–";

                return (
                  <tr
                    key={e.studentId ?? idx}
                    className="lg-row"
                    style={idx === filteredEnrollments.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
                  >
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={!e.studentId}
                        onClick={() => e.studentId && setViewingStudentId(e.studentId)}
                        className="cursor-pointer text-left hover:underline"
                      >
                        {e.studentName}
                        {e.studentUsername && (
                          <span className="num ml-2 text-xs" style={{ color: lg.muted }}>
                            @{e.studentUsername}
                          </span>
                        )}
                      </button>
                    </td>
                    <td className="num px-4 py-3" style={{ color: complete ? lg.accent : lg.ink2 }}>
                      {submittedCount}/{courseAssignments.length}
                      {complete && " ครบ"}
                    </td>
                    <td className="num px-4 py-3">{avgScore}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        className={link}
                        style={{ color: lg.danger }}
                        onClick={async () => {
                          if (e.studentId && courseId) {
                            const confirmed = await swalAlert.confirm(
                              "ยืนยันการลบนักเรียน",
                              `คุณต้องการลบนักเรียน "${e.studentName}" ออกจากคอร์สเรียนใช่หรือไม่?`
                            );
                            if (confirmed) {
                              await teacherRemoveStudent(courseId, e.studentId);
                            }
                          }
                        }}
                      >
                        ลบออก
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredEnrollments.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-6 text-sm" style={{ color: lg.muted }}>
                    {searchQuery ? "ไม่พบนักเรียนที่ค้นหา" : "ยังไม่มีนักเรียนลงทะเบียนในคอร์สนี้"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Plus, Trash2, ArrowLeft, Users, Search, BookOpen, CheckCircle, Clock, ExternalLink } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Assignment, Enrollment, StudentSubmission } from "../../context/UserContext";
import { alert as swalAlert } from "../../../lib/swal";
import { Avatar } from "../../components/Avatar";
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

  return viewingStudentId ? (
    (() => {
      const currentEnrollment = courseEnrollments.find((s) => s.studentId === viewingStudentId);
      const studentName = currentEnrollment?.studentName || "นักเรียน";
      const studentSubs = submissions.filter((s) => s.studentId === viewingStudentId);

      return (
        <div className="space-y-6 text-left animate-fadeIn">
          <button
            onClick={() => setViewingStudentId(null)}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-600 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>กลับรายชื่อนักเรียนทั้งหมด</span>
          </button>

          {/* Student Profile Card */}
          <div className="p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs space-y-6">
            <div className="flex items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
              <div className="ring-2 ring-emerald-500/20 rounded-full p-1">
                <Avatar name={studentName} size="lg" />
              </div>
              <div className="space-y-1">
                <h3 className="font-black text-lg text-slate-900 dark:text-white">
                  {studentName}
                </h3>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono">ID: {viewingStudentId}</span>
                  {currentEnrollment?.studentUsername && (
                    <span>· @{currentEnrollment.studentUsername}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Assignments & Submission History */}
            <div className="space-y-4">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                รายการงานและประวัติการส่ง ({courseAssignments.length} รายการ)
              </h4>

              {courseAssignments.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  ยังไม่มีงานมอบหมายในวิชานี้
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {courseAssignments.map((a) => {
                    const sub = studentSubs.find((s) => s.assignmentId === a.id);

                    return (
                      <div
                        key={a.id}
                        className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white">
                            {a.title}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            กำหนดส่ง: {a.closeAt ? formatThaiDateTime(a.closeAt) : formatThaiDate(a.dueDate)} · เต็ม {a.points} คะแนน
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              sub
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                            }`}
                          >
                            {sub ? "ส่งแล้ว" : "ยังไม่ส่ง"}
                          </span>

                          {sub &&
                            (sub.type === "file" ? (
                              <button
                                type="button"
                                onClick={() =>
                                  Swal.fire({
                                    icon: "info",
                                    title: "ไฟล์การบ้านที่ส่ง",
                                    text: sub.fileName || "ไม่มีชื่อไฟล์",
                                    confirmButtonText: "ตกลง",
                                    confirmButtonColor: "#059669",
                                  })
                                }
                                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                              >
                                ดูชื่อไฟล์ที่ส่ง
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => router.push(`/teacher/review/${sub.id}`)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 transition-colors cursor-pointer"
                              >
                                <span>ตรวจคำตอบ ({(sub.score ?? 0).toFixed(2)}/{a.points} คะแนน)</span>
                              </button>
                            ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    })()
  ) : (
    /* Students Table View */
    <div className="space-y-4">
      {/* Table Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
            นักเรียนที่กำลังเรียนในขณะนี้ ({courseEnrollments.length} คน)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            คลิกที่แถวของนักเรียนแต่ละคนเพื่อดูประวัติการส่งงานและคะแนนอย่างละเอียด
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {courseEnrollments.length > 0 && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="ค้นหาชื่อ หรือ ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowAddStudentModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>ดึงนักเรียนเข้าคอร์ส</span>
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500">
                <th className="py-3 px-5 font-bold">รหัสนักเรียน</th>
                <th className="py-3 px-4 font-bold">ชื่อ-นามสกุล</th>
                <th className="py-3 px-4 font-bold">สถานะการส่งงาน</th>
                <th className="py-3 px-4 font-bold">คะแนนเฉลี่ยควิซ</th>
                <th className="py-3 px-5 font-bold text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredEnrollments.map((e, idx) => {
                const studentAssignments = courseAssignments;
                const studentSubs = submissions.filter(
                  (sub) => sub.studentId === e.studentId && studentAssignments.some((a) => a.id === sub.assignmentId)
                );
                const hasPending = studentAssignments.some((a) => !studentSubs.some((sub) => sub.assignmentId === a.id));
                const displayStatus = hasPending ? "ค้างส่งงาน" : "ส่งงานครบ";

                const quizSubs = studentSubs.filter((sub) => sub.type === "quiz" && Number.isFinite(Number(sub.score)));
                const avgScore =
                  quizSubs.length > 0
                    ? (quizSubs.reduce((acc, sub) => acc + Number(sub.score), 0) / quizSubs.length).toFixed(1) + " คะแนน"
                    : "-";

                return (
                  <tr
                    key={idx}
                    onClick={() => e.studentId && setViewingStudentId(e.studentId)}
                    className="hover:bg-slate-50 dark:hover:bg-slate-850/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-5 font-mono text-slate-500">{e.studentId}</td>
                    <td className="py-3.5 px-4 font-extrabold text-slate-900 dark:text-white">
                      {e.studentName} <span className="font-normal text-slate-400">({e.studentUsername})</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          displayStatus === "ส่งงานครบ"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                        }`}
                      >
                        {displayStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-600 dark:text-emerald-400">
                      {avgScore}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={async (event) => {
                          event.stopPropagation();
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
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/40 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>ลบออก</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredEnrollments.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-xs text-slate-400">
                    {searchQuery ? "ไม่พบนักเรียนที่ค้นหา" : "ยังไม่มีนักเรียนลงทะเบียนในคอร์สนี้"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

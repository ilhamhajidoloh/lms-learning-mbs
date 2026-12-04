"use client";

import React, { type FormEvent } from "react";
import { X, Plus, FileText, Calendar, Award } from "lucide-react";
import type { Lesson } from "../../context/UserContext";
import { Portal } from "@/app/components/Portal";

interface AssignmentFormModalProps {
  setShowForm: (show: boolean) => void;
  lessons: Lesson[];
  assignLessonId: string;
  setAssignLessonId: (v: string) => void;
  assignTitle: string;
  setAssignTitle: (v: string) => void;
  assignPoints: number;
  setAssignPoints: (v: number) => void;
  assignDueDate: string;
  setAssignDueDate: (v: string) => void;
  assignInstructions: string;
  setAssignInstructions: (v: string) => void;
  handleCreateAssignment: (e: FormEvent) => void;
}

export function AssignmentFormModal({
  setShowForm,
  lessons,
  assignLessonId,
  setAssignLessonId,
  assignTitle,
  setAssignTitle,
  assignPoints,
  setAssignPoints,
  assignDueDate,
  setAssignDueDate,
  assignInstructions,
  setAssignInstructions,
  handleCreateAssignment,
}: AssignmentFormModalProps) {
  return (
    <Portal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/60 backdrop-blur-md animate-fadeIn">
        <div className="w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white animate-scaleIn">
          {/* Header */}
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-black">สร้างงานส่งไฟล์ใหม่ (File Assignment)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  มอบหมายการบ้านเพื่อให้นักเรียนส่งเป็นไฟล์เอกสารหรือรูปภาพ
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <div className="p-6 overflow-y-auto flex-1 text-left space-y-4">
            <form id="createAssignmentForm" onSubmit={handleCreateAssignment} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  สังกัดบทเรียน (Lesson)
                </label>
                {lessons.length > 0 ? (
                  <select
                    value={assignLessonId}
                    onChange={(e) => setAssignLessonId(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white"
                  >
                    {lessons.map((lesson) => (
                      <option key={lesson.id} value={lesson.id}>
                        {lesson.title}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    ยังไม่มีบทเรียนในคอร์สนี้ กรุณาเพิ่มบทเรียนก่อนสร้างงาน
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  หัวข้องาน / ชื่องาน *
                </label>
                <input
                  type="text"
                  value={assignTitle}
                  onChange={(e) => setAssignTitle(e.target.value)}
                  required
                  placeholder="เช่น การบ้านบทที่ 1: แบบฝึกหัดทบทวนการแก้สมการ"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-emerald-500" />
                    <span>คะแนนเต็ม (Points) *</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={assignPoints}
                    onChange={(e) => setAssignPoints(Number(e.target.value))}
                    required
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-bold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                    <span>กำหนดส่งงาน (Due Date) *</span>
                  </label>
                  <input
                    type="date"
                    value={assignDueDate}
                    onChange={(e) => setAssignDueDate(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  คำชี้แจงและโจทย์คำถาม *
                </label>
                <textarea
                  value={assignInstructions}
                  onChange={(e) => setAssignInstructions(e.target.value)}
                  required
                  rows={4}
                  placeholder="ระบุข้อกำหนด สิ่งที่นักเรียนต้องทำ ข้อที่ต้องทำ พร้อมคำแนะนำในการแนบไฟล์..."
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-850">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              form="createAssignmentForm"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>สร้างงานส่งไฟล์</span>
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

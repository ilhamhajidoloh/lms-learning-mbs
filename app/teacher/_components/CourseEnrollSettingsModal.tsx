"use client";

import React, { useState } from "react";
import { X, Shield, Lock, Eye, BookOpen, Layers, Check } from "lucide-react";
import type { Course } from "../../context/UserContext";
import { Portal } from "@/app/components/Portal";
import { toast } from "@/lib/swal";

interface CourseEnrollSettingsModalProps {
  selectedCourse: Course;
  setShowEnrollSettingsModal: (show: boolean) => void;
  updateCourseSettings: (
    courseId: string,
    isOpen: boolean,
    enrollCode: string | null,
    showScores?: boolean,
    sequentialLessons?: boolean,
    quizReviewMode?: "full" | "answers_only" | "none"
  ) => Promise<{ success: boolean; error?: string }>;
}

const QUIZ_REVIEW_OPTIONS: { value: "full" | "answers_only" | "none"; label: string; desc: string }[] = [
  { value: "full", label: "เปิดเฉลยเต็มรูปแบบ (Full Review)", desc: "นักเรียนเห็นคำตอบของตนเอง + เฉลยที่ถูกต้อง + คำอธิบาย" },
  { value: "answers_only", label: "แสดงเฉพาะคำตอบของนักเรียน", desc: "นักเรียนเห็นเฉพาะคำตอบที่ตนเองเลือก โดยไม่มีเฉลยหรือคำอธิบาย" },
  { value: "none", label: "ปิดการดูผล (Hidden)", desc: "นักเรียนไม่สามารถดูผลลัพธ์หรือเฉลยใดๆ ได้" },
];

export function CourseEnrollSettingsModal({
  selectedCourse,
  setShowEnrollSettingsModal,
  updateCourseSettings,
}: CourseEnrollSettingsModalProps) {
  const [isOpen, setIsOpen] = useState(!!selectedCourse.isOpen);
  const [enrollCode, setEnrollCode] = useState(selectedCourse.enrollCode || "");
  const [showScores, setShowScores] = useState(selectedCourse.showScores !== false);
  const [sequentialLessons, setSequentialLessons] = useState(!!selectedCourse.sequentialLessons);
  const [quizReviewMode, setQuizReviewMode] = useState<"full" | "answers_only" | "none">(
    selectedCourse.quizReviewMode ?? "full"
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const res = await updateCourseSettings(
      selectedCourse.id,
      isOpen,
      isOpen ? null : enrollCode.trim() || null,
      showScores,
      sequentialLessons,
      quizReviewMode
    );
    setSaving(false);
    if (res.success) {
      toast.success("บันทึกการตั้งค่าคอร์สเรียนเรียบร้อยแล้ว!");
      setShowEnrollSettingsModal(false);
    } else {
      toast.error(res.error || "เกิดข้อผิดพลาดในการบันทึก");
    }
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/60 backdrop-blur-md animate-fadeIn">
        <div className="w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white animate-scaleIn">
          {/* Header */}
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-black">การตั้งค่าสิทธิ์และการเรียนรู้ของคอร์ส</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedCourse.title}
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowEnrollSettingsModal(false)}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form Content */}
          <div className="p-6 overflow-y-auto flex-1 text-left space-y-6">
            {/* Section 1: Enrollment */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 space-y-4">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                1. การเข้าเรียนและการลงทะเบียน (Enrollment)
              </h3>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    เปิดลงทะเบียนเสรีโดยตรง (Open Enrollment)
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    นักเรียนสามารถกดเข้าเรียนวิชานี้ได้ทันทีโดยไม่ต้องใส่รหัส
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(!isOpen)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                    isOpen ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      isOpen ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {!isOpen && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 animate-fadeIn">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    รหัสลงทะเบียนเข้าเรียน (Enrollment Code)
                  </label>
                  <input
                    type="text"
                    value={enrollCode}
                    onChange={(e) => setEnrollCode(e.target.value)}
                    placeholder="เช่น MATH101 หรือปล่อยว่างเพื่อให้เฉพาะครูดึงเข้า"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold font-mono uppercase"
                  />
                  <p className="text-[10px] text-slate-400">
                    * หากเว้นว่างไว้ วิชาจะเป็นแบบส่วนตัว (ครูต้องเป็นผู้เพิ่มนักเรียนด้วยตนเองเท่านั้น)
                  </p>
                </div>
              )}
            </div>

            {/* Section 2: Score & Progression */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 space-y-4">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                2. การแสดงผลคะแนนและการเรียนรู้ (Progression & Scores)
              </h3>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    เปิดแสดงคะแนนให้นักเรียนเห็น (Show Scores)
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    หากปิด นักเรียนจะเห็นสถานะ &ldquo;ส่งแล้ว (รอประกาศคะแนน)&rdquo;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowScores(!showScores)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                    showScores ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      showScores ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-3">
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    บังคับเรียนตามลำดับบทเรียน (Sequential Lessons)
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    นักเรียนต้องเรียนบทก่อนหน้าให้เสร็จก่อนจึงจะปลดล็อคบทถัดไปได้
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSequentialLessons(!sequentialLessons)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                    sequentialLessons ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      sequentialLessons ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Section 3: Quiz Review Mode */}
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 space-y-3">
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                3. นโยบายการเฉลยแบบทดสอบ (Quiz Review Policy)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                ตั้งค่าเริ่มต้นสำหรับทุกแบบทดสอบในคอร์สนี้ (สามารถตั้งค่ารายควิซแยกได้)
              </p>

              <div className="space-y-2">
                {QUIZ_REVIEW_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                      quizReviewMode === opt.value
                        ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-200"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <input
                      type="radio"
                      name="courseQuizReviewMode"
                      value={opt.value}
                      checked={quizReviewMode === opt.value}
                      onChange={() => setQuizReviewMode(opt.value)}
                      className="mt-0.5 text-emerald-600"
                    />
                    <div>
                      <p className="text-xs font-bold">{opt.label}</p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-850">
            <button
              type="button"
              onClick={() => setShowEnrollSettingsModal(false)}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              <span>{saving ? "กำลังบันทึก..." : "บันทึกการตั้งค่า"}</span>
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

"use client";

import React, { type FormEvent } from "react";
import { Plus, X, BookOpen, Layers, Palette } from "lucide-react";
import type { CourseLevelOption } from "../../context/UserContext";
import { Portal } from "@/app/components/Portal";

interface CourseCreationModalProps {
  setShowCourseForm: (show: boolean) => void;
  courseTitle: string;
  setCourseTitle: (v: string) => void;
  courseDesc: string;
  setCourseDesc: (v: string) => void;
  courseMode: "multi" | "single";
  setCourseMode: (v: "multi" | "single") => void;
  courseLevelValue: string;
  setCourseLevelValue: (v: string) => void;
  levels: CourseLevelOption[];
  courseGradient: string;
  setCourseGradient: (v: string) => void;
  courseSaving: boolean;
  courseError: string;
  handleCreateCourse: (e: FormEvent) => void;
}

const GRADIENT_PRESETS = [
  { value: "from-emerald-600 to-teal-600", label: "Emerald Teal (เขียวสดใส)", color: "bg-gradient-to-r from-emerald-600 to-teal-600" },
  { value: "from-indigo-600 to-purple-600", label: "Indigo Purple (ม่วงคราม)", color: "bg-gradient-to-r from-indigo-600 to-purple-600" },
  { value: "from-blue-600 to-cyan-500", label: "Blue Cyan (น้ำเงินฟ้า)", color: "bg-gradient-to-r from-blue-600 to-cyan-500" },
  { value: "from-rose-500 to-pink-500", label: "Rose Pink (ชมพูแดง)", color: "bg-gradient-to-r from-rose-500 to-pink-500" },
  { value: "from-amber-500 to-orange-500", label: "Amber Orange (ส้มทอง)", color: "bg-gradient-to-r from-amber-500 to-orange-500" },
];

export function CourseCreationModal({
  setShowCourseForm,
  courseTitle,
  setCourseTitle,
  courseDesc,
  setCourseDesc,
  courseMode,
  setCourseMode,
  courseLevelValue,
  setCourseLevelValue,
  levels,
  courseGradient,
  setCourseGradient,
  courseSaving,
  courseError,
  handleCreateCourse,
}: CourseCreationModalProps) {
  return (
    <Portal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/60 backdrop-blur-md animate-fadeIn">
        <div className="w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white animate-scaleIn">
          {/* Header */}
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-black">สร้างคอร์สเรียนใหม่ (New Course)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  กรอกรายละเอียดคอร์สเพื่อเริ่มต้นเปิดห้องเรียนและเพิ่มเนื้อหา
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowCourseForm(false)}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form Body */}
          <div className="p-6 overflow-y-auto flex-1 text-left space-y-5">
            <form id="createCourseForm" onSubmit={handleCreateCourse} className="space-y-4">
              {courseError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-600 text-xs font-bold border border-rose-200">
                  {courseError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  ชื่อคอร์สเรียน *
                </label>
                <input
                  type="text"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  required
                  placeholder="เช่น คณิตศาสตร์ ม.ปลาย: แคลคูลัสและการประยุกต์"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  คำอธิบายรายวิชา (Description)
                </label>
                <textarea
                  value={courseDesc}
                  onChange={(e) => setCourseDesc(e.target.value)}
                  rows={3}
                  placeholder="อธิบายจุดมุ่งหมาย เนื้อหาหลักที่ครอบคลุม และผลลัพธ์การเรียนรู้..."
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  รูปแบบการรับนักเรียน
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  <label
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      courseMode === "multi"
                        ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-200"
                        : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={courseMode === "multi"}
                        onChange={() => setCourseMode("multi")}
                        className="text-emerald-600"
                      />
                      <span className="font-extrabold text-xs">หลายชั้นเรียน (Multi-class)</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 pl-5">
                      เปิดให้นักเรียนทุกชั้นเข้าเรียนได้ และแยกเนื้อหาตามชั้นได้
                    </p>
                  </label>

                  <label
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      courseMode === "single"
                        ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-200"
                        : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={courseMode === "single"}
                        onChange={() => setCourseMode("single")}
                        className="text-emerald-600"
                      />
                      <span className="font-extrabold text-xs">เฉพาะชั้นเรียนเดียว (Single class)</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 pl-5">
                      เจาะจงเฉพาะระดับชั้นที่เลือกเท่านั้น
                    </p>
                  </label>
                </div>
              </div>

              {courseMode === "single" && (
                <div className="space-y-1.5 animate-fadeIn">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    เลือกระดับชั้นเรียน *
                  </label>
                  <select
                    value={courseLevelValue}
                    onChange={(e) => setCourseLevelValue(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white"
                  >
                    <option value="" disabled>-- เลือกชั้นเรียน --</option>
                    {levels.map((level) => (
                      <option key={level.id} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Gradient Styling Preset */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Palette className="h-3.5 w-3.5 text-emerald-500" />
                  <span>ธีมสีของคอร์ส (Banner Gradient)</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {GRADIENT_PRESETS.map((preset) => {
                    const isSelected = courseGradient === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setCourseGradient(preset.value)}
                        className={`p-2 rounded-2xl border text-left cursor-pointer transition-all flex items-center gap-2 ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20"
                            : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                        }`}
                      >
                        <span className={`h-5 w-5 rounded-lg ${preset.color} shrink-0`} />
                        <span className="text-[11px] font-bold truncate">{preset.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preview Card */}
              <div className="pt-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                  ตัวอย่างการ์ดคอร์สเรียน
                </label>
                <div className={`h-20 w-full rounded-2xl bg-gradient-to-r ${courseGradient} flex items-center px-5 text-white shadow-sm`}>
                  <h4 className="font-black text-base drop-shadow-sm truncate">
                    {courseTitle || "ชื่อคอร์สเรียนของคุณ"}
                  </h4>
                </div>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-850">
            <button
              type="button"
              onClick={() => setShowCourseForm(false)}
              disabled={courseSaving}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              form="createCourseForm"
              disabled={courseSaving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              {courseSaving ? "กำลังสร้าง..." : <><Plus className="h-4 w-4" /> ยืนยันการสร้างคอร์ส</>}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

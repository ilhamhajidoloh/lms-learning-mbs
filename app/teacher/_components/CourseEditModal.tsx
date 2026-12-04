"use client";

import React, { useState } from "react";
import { Check, X, Pencil, Palette } from "lucide-react";
import { Portal } from "@/app/components/Portal";
import type { Course, CourseLevelOption } from "../../context/UserContext";

interface CourseEditModalProps {
  course: Course;
  levels: CourseLevelOption[];
  onClose: () => void;
  updateCourseDetails: (
    id: string,
    data: Pick<Course, "title" | "description" | "level" | "levelLabel" | "gradientClass">
  ) => Promise<{ success: boolean; error?: string }>;
}

const GRADIENT_PRESETS = [
  { value: "from-emerald-600 to-teal-600", label: "Emerald Teal" },
  { value: "from-indigo-600 to-purple-600", label: "Indigo Purple" },
  { value: "from-blue-600 to-cyan-500", label: "Blue Cyan" },
  { value: "from-rose-500 to-pink-500", label: "Rose Pink" },
  { value: "from-amber-500 to-orange-500", label: "Amber Orange" },
];

export function CourseEditModal({
  course,
  levels,
  onClose,
  updateCourseDetails,
}: CourseEditModalProps) {
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description || "");
  const [level, setLevel] = useState(course.level);
  const [gradientClass, setGradientClass] = useState(course.gradientClass);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const selectedLevel =
      level === "all"
        ? { value: "all", label: "ทุกชั้นเรียน" }
        : levels.find((item) => item.value === level);
    if (!title.trim() || !selectedLevel) {
      setError("กรุณากรอกชื่อคอร์สและเลือกระดับชั้นเรียน");
      return;
    }
    setSaving(true);
    setError("");
    const result = await updateCourseDetails(course.id, {
      title: title.trim(),
      description: description.trim(),
      level: selectedLevel.value,
      levelLabel: selectedLevel.label,
      gradientClass,
    });
    setSaving(false);
    if (result.success) onClose();
    else setError(result.error || "ไม่สามารถบันทึกข้อมูลได้");
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/60 backdrop-blur-md animate-fadeIn">
        <div className="w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white animate-scaleIn overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600">
                <Pencil className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-black">แก้ไขรายละเอียดคอร์ส</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={save} className="p-6 space-y-4 text-left">
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-600 text-xs font-bold border border-rose-200">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                ชื่อคอร์สเรียน *
              </label>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                รายละเอียดคอร์ส
              </label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={3}
                className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  ระดับชั้นเรียน
                </label>
                <select
                  value={level}
                  onChange={(event) => setLevel(event.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                >
                  <option value="all">ทุกชั้นเรียน (All Classes)</option>
                  {levels.map((item) => (
                    <option key={item.id} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  สไตล์สี Gradient
                </label>
                <select
                  value={gradientClass}
                  onChange={(event) => setGradientClass(event.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                >
                  {GRADIENT_PRESETS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                <Check className="h-4 w-4" />
                <span>{saving ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
}

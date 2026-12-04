"use client";

import React from "react";
import { X, Video, Edit3, Check } from "lucide-react";
import type { Lesson } from "../../context/UserContext";
import { Portal } from "@/app/components/Portal";

interface LessonEditModalProps {
  editingLesson: Lesson;
  setEditingLesson: (lesson: Lesson | null) => void;
  editLessonTitle: string;
  setEditLessonTitle: (v: string) => void;
  editLessonDescription: string;
  setEditLessonDescription: (v: string) => void;
  editLessonVideoUrl: string;
  setEditLessonVideoUrl: (v: string) => void;
  updateLesson: (lesson: Lesson) => void;
}

export function LessonEditModal({
  editingLesson,
  setEditingLesson,
  editLessonTitle,
  setEditLessonTitle,
  editLessonDescription,
  setEditLessonDescription,
  editLessonVideoUrl,
  setEditLessonVideoUrl,
  updateLesson,
}: LessonEditModalProps) {
  return (
    <Portal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/60 backdrop-blur-md animate-fadeIn">
        <div className="w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white animate-scaleIn">
          {/* Header */}
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600">
                <Edit3 className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-black">แก้ไขรายละเอียดบทเรียน</h3>
            </div>
            <button
              type="button"
              onClick={() => setEditingLesson(null)}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <div className="p-6 overflow-y-auto flex-1 text-left space-y-4">
            <form
              id="editLessonForm"
              onSubmit={(e) => {
                e.preventDefault();
                if (!editLessonTitle.trim()) return;
                updateLesson({
                  ...editingLesson,
                  title: editLessonTitle.trim(),
                  description: editLessonDescription.trim(),
                  videoUrl: editLessonVideoUrl.trim() || undefined,
                });
                setEditingLesson(null);
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  หัวข้อบทเรียน *
                </label>
                <input
                  type="text"
                  value={editLessonTitle}
                  onChange={(e) => setEditLessonTitle(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  รายละเอียด / คำอธิบายบทเรียน
                </label>
                <textarea
                  value={editLessonDescription}
                  onChange={(e) => setEditLessonDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  placeholder="ระบุคำอธิบายย่อยสำหรับบทเรียนนี้..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Video className="h-3.5 w-3.5 text-rose-500" />
                  <span>ลิงก์วิดีโอ YouTube (ไม่บังคับ)</span>
                </label>
                <input
                  type="url"
                  value={editLessonVideoUrl}
                  onChange={(e) => setEditLessonVideoUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 font-mono"
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-850">
            <button
              type="button"
              onClick={() => setEditingLesson(null)}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              form="editLessonForm"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>บันทึกการแก้ไข</span>
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

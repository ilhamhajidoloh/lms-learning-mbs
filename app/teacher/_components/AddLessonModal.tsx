"use client";

import React, { useState, type FormEvent } from "react";
import { X, Video, Plus, Layers, BookOpen, AlertCircle, Sparkles } from "lucide-react";
import type { Chapter, Topic } from "../../context/UserContext";
import { Portal } from "@/app/components/Portal";

interface AddLessonModalProps {
  setShowAddLessonModal: (show: boolean) => void;
  addLessonTitle: string;
  setAddLessonTitle: (v: string) => void;
  addLessonDescription: string;
  setAddLessonDescription: (v: string) => void;
  addLessonVideoUrl: string;
  setAddLessonVideoUrl: (v: string) => void;
  handleCreateLesson: (e: FormEvent, customTopicId?: string) => void;
  topics: Topic[];
  chapters: Chapter[];
  selectedCourseId: string | null;
  selectedTopicId: string;
  setSelectedTopicId: (id: string) => void;
  addChapter: (courseId: string, title: string) => Promise<{ success: boolean; id?: string; error?: string }>;
  addTopic: (chapterId: string, title: string) => Promise<{ success: boolean; id?: string; error?: string }>;
}

export function AddLessonModal({
  setShowAddLessonModal,
  addLessonTitle,
  setAddLessonTitle,
  addLessonDescription,
  setAddLessonDescription,
  addLessonVideoUrl,
  setAddLessonVideoUrl,
  handleCreateLesson,
  topics,
  chapters,
  selectedCourseId,
  selectedTopicId,
  setSelectedTopicId,
  addChapter,
  addTopic,
}: AddLessonModalProps) {
  const courseChapters = selectedCourseId
    ? chapters.filter((c) => c.courseId === selectedCourseId)
    : [];

  const courseTopics = selectedCourseId
    ? topics.filter((t) => {
        const chap = chapters.find((c) => c.id === t.chapterId);
        return chap?.courseId === selectedCourseId;
      })
    : [];

  const [isNewTopicMode, setIsNewTopicMode] = useState<boolean>(courseTopics.length === 0);
  const [newTopicTitle, setNewTopicTitle] = useState<string>("");
  const selectedChapterId = courseChapters.length > 0 ? courseChapters[0].id : "";
  const [newChapterTitle, setNewChapterTitle] = useState<string>("หน่วยการเรียนรู้ที่ 1");
  const [isCreatingTopic, setIsCreatingTopic] = useState<boolean>(false);
  const [topicError, setTopicError] = useState<string>("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTopicError("");

    if (!selectedCourseId) {
      setTopicError("กรุณาเลือกคอร์สเรียนก่อน");
      return;
    }

    let finalTopicId = selectedTopicId;

    if (isNewTopicMode || !finalTopicId) {
      if (!newTopicTitle.trim()) {
        setTopicError("กรุณาระบุชื่อหัวข้อ / เรื่องใหม่");
        return;
      }

      setIsCreatingTopic(true);
      try {
        let chapId = selectedChapterId;

        if (!chapId) {
          const chapRes = await addChapter(selectedCourseId, newChapterTitle.trim() || "หน่วยการเรียนรู้ที่ 1");
          if (!chapRes.success || !chapRes.id) {
            setTopicError(chapRes.error || "สร้างหน่วยเรียนไม่สำเร็จ");
            setIsCreatingTopic(false);
            return;
          }
          chapId = chapRes.id;
        }

        const topicRes = await addTopic(chapId, newTopicTitle.trim());
        if (!topicRes.success || !topicRes.id) {
          setTopicError(topicRes.error || "สร้างหัวข้อ/เรื่องไม่สำเร็จ");
          setIsCreatingTopic(false);
          return;
        }

        finalTopicId = topicRes.id;
        setSelectedTopicId(finalTopicId);
      } catch (err: unknown) {
        setTopicError(err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการสร้างหัวข้อ");
        setIsCreatingTopic(false);
        return;
      }
      setIsCreatingTopic(false);
    }

    handleCreateLesson(e, finalTopicId);
  };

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
                <h2 className="text-lg font-black">เพิ่มบทเรียนใหม่ (New Lesson)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  เพิ่มบทเรียนวิดีโอ คำอธิบาย และจัดหมวดหมู่ในโครงสร้างวิชา
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowAddLessonModal(false)}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form Content */}
          <div className="p-6 overflow-y-auto flex-1 text-left space-y-5">
            <form id="addLessonForm" onSubmit={handleSubmit} className="space-y-4">
              {topicError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-600 text-xs font-bold border border-rose-200 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{topicError}</span>
                </div>
              )}

              {/* Topic Selector / Creator Mode */}
              <div className="space-y-2 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    หัวข้อ / เรื่อง (Topic) *
                  </label>
                  {courseTopics.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsNewTopicMode(!isNewTopicMode)}
                      className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {isNewTopicMode ? "เลือกจากหัวข้อเดิม" : "+ สร้างหัวข้อใหม่"}
                    </button>
                  )}
                </div>

                {!isNewTopicMode && courseTopics.length > 0 ? (
                  <select
                    value={selectedTopicId}
                    onChange={(e) => setSelectedTopicId(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                  >
                    <option value="" disabled>-- เลือกหัวข้อเรื่อง --</option>
                    {courseTopics.map((topic) => {
                      const chapter = chapters.find((c) => c.id === topic.chapterId);
                      return (
                        <option key={topic.id} value={topic.id}>
                          {chapter ? `${chapter.title} › ` : ""}{topic.title}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <div className="space-y-3">
                    {courseChapters.length === 0 && (
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500">ชื่อหน่วยการเรียนรู้แรก</label>
                        <input
                          type="text"
                          value={newChapterTitle}
                          onChange={(e) => setNewChapterTitle(e.target.value)}
                          placeholder="เช่น หน่วยที่ 1: ตรรกศาสตร์"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                        />
                      </div>
                    )}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-500">ชื่อหัวข้อเรื่องใหม่</label>
                      <input
                        type="text"
                        value={newTopicTitle}
                        onChange={(e) => setNewTopicTitle(e.target.value)}
                        placeholder="เช่น เรื่องที่ 1.1 ประพจน์และค่าความจริง"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Lesson Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  ชื่อบทเรียน (Lesson Title) *
                </label>
                <input
                  type="text"
                  value={addLessonTitle}
                  onChange={(e) => setAddLessonTitle(e.target.value)}
                  required
                  placeholder="เช่น ตอนที่ 1: ทำความเข้าใจตารางค่าความจริงเบื้องต้น"
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* Lesson Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  รายละเอียด / คำชี้แจงบทเรียน
                </label>
                <textarea
                  value={addLessonDescription}
                  onChange={(e) => setAddLessonDescription(e.target.value)}
                  rows={3}
                  placeholder="อธิบายสรุปเนื้อหา สิ่งที่นักเรียนจะได้เรียนรู้ หรือดาวน์โหลดเอกสารประกอบ..."
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              {/* YouTube Video URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Video className="h-3.5 w-3.5 text-rose-500" />
                  <span>ลิงก์วิดีโอ YouTube (ไม่บังคับ)</span>
                </label>
                <input
                  type="url"
                  value={addLessonVideoUrl}
                  onChange={(e) => setAddLessonVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 font-mono"
                />
                <p className="text-[10px] text-slate-400">
                  รองรับทั้งคลิป YouTube ปกติ ลิงก์แบบไม่เป็นสาธารณะ (Unlisted) หรือไลฟ์สตรีม
                </p>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-850">
            <button
              type="button"
              onClick={() => setShowAddLessonModal(false)}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              form="addLessonForm"
              disabled={isCreatingTopic}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              {isCreatingTopic ? "กำลังสร้าง..." : <><Plus className="h-4 w-4" /> ยืนยันเพิ่มบทเรียน</>}
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

"use client";

import React, { useState } from "react";
import {
  Plus,
  Video,
  Edit2,
  Trash2,
  FolderPlus,
  BookOpen,
  Layers,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Lock,
  LockOpen,
  Sparkles,
  FileText,
  PlayCircle,
  ExternalLink,
  X,
} from "lucide-react";
import { alert } from "@/lib/swal";
import { useUser, type Chapter, type Lesson, type Topic } from "@/app/context/UserContext";
import { Portal } from "@/app/components/Portal";
import { LessonBroadcastButton } from "./LessonBroadcastButton";

interface LessonsPanelProps {
  lessons: Lesson[];
  chapters: Chapter[];
  topics: Topic[];
  courseId: string;
  setShowAddLessonModal: (show: boolean) => void;
  setEditingLesson: (lesson: Lesson | null) => void;
  setEditLessonTitle: (v: string) => void;
  setEditLessonDescription: (v: string) => void;
  setEditLessonVideoUrl: (v: string) => void;
  selectedClass: string;
  readOnly: boolean;
}

export function LessonsPanel({
  lessons,
  chapters,
  topics,
  courseId,
  setShowAddLessonModal,
  setEditingLesson,
  setEditLessonTitle,
  setEditLessonDescription,
  setEditLessonVideoUrl,
  selectedClass,
  readOnly,
}: LessonsPanelProps) {
  const {
    addChapter,
    updateChapter,
    toggleChapterPublished,
    toggleChapterLocked,
    deleteChapter,
    addTopic,
    updateTopic,
    toggleTopicPublished,
    toggleTopicLocked,
    deleteTopic,
    deleteLesson,
    toggleLessonPublished,
    toggleLessonLocked,
  } = useUser();

  // Modals state
  const [showAddChapterModal, setShowAddChapterModal] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState("");
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [editChapterTitle, setEditChapterTitle] = useState("");

  const [addingTopicChapterId, setAddingTopicChapterId] = useState<string | null>(null);
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [editTopicTitle, setEditTopicTitle] = useState("");

  // Collapsible state
  const [collapsedChapters, setCollapsedChapters] = useState<Record<string, boolean>>({});

  const toggleChapterCollapse = (chapId: string) => {
    setCollapsedChapters((prev) => ({ ...prev, [chapId]: !prev[chapId] }));
  };

  const courseChapters = chapters.filter(
    (c) => c.courseId === courseId && (selectedClass === "all" || !c.targetGroup || c.targetGroup === selectedClass)
  );

  const allCourseTopics = topics.filter(
    (t) => courseChapters.some((c) => c.id === t.chapterId) && (selectedClass === "all" || !t.targetGroup || t.targetGroup === selectedClass)
  );

  const courseLessons = lessons.filter((l) => allCourseTopics.some((t) => t.id === l.topicId));

  // Chapter Handlers
  const handleAddChapterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChapterTitle.trim() || readOnly) return;
    const res = await addChapter(courseId, newChapterTitle.trim());
    if (res.success) {
      setNewChapterTitle("");
      setShowAddChapterModal(false);
    }
  };

  const handleUpdateChapterSubmit = async (chapId: string) => {
    if (!editChapterTitle.trim() || readOnly) return;
    const res = await updateChapter(chapId, editChapterTitle.trim());
    if (res.success) {
      setEditingChapterId(null);
    }
  };

  const handleDeleteChapter = async (chapId: string, chapTitle: string) => {
    if (readOnly) return;
    const confirmed = await alert.confirm(
      `ยืนยันการลบหน่วยเรียน "${chapTitle}"?`,
      "หัวข้อ/เรื่อง และบทเรียนทั้งหมดภายใต้หน่วยนี้จะถูกลบออกด้วย"
    );
    if (confirmed) {
      await deleteChapter(chapId);
    }
  };

  // Topic Handlers
  const handleAddTopicSubmit = async (chapId: string) => {
    if (!newTopicTitle.trim() || readOnly) return;
    const res = await addTopic(chapId, newTopicTitle.trim());
    if (res.success) {
      setNewTopicTitle("");
      setAddingTopicChapterId(null);
    }
  };

  const handleUpdateTopicSubmit = async (topicId: string) => {
    if (!editTopicTitle.trim() || readOnly) return;
    const res = await updateTopic(topicId, editTopicTitle.trim());
    if (res.success) {
      setEditingTopicId(null);
    }
  };

  const handleDeleteTopic = async (topicId: string, topicTitle: string) => {
    if (readOnly) return;
    const confirmed = await alert.confirm(
      `ยืนยันการลบหัวข้อ "${topicTitle}"?`,
      "บทเรียนทั้งหมดภายใต้หัวข้อนี้จะถูกลบออกด้วย"
    );
    if (confirmed) {
      await deleteTopic(topicId);
    }
  };

  // Lesson Handlers
  const handleDeleteLesson = async (lessonId: string, lessonTitle: string) => {
    if (readOnly) return;
    const confirmed = await alert.confirm(
      `ยืนยันการลบบทเรียน "${lessonTitle}"?`,
      "บทเรียนนี้จะถูกลบออกอย่างถาวร"
    );
    if (confirmed) {
      await deleteLesson(lessonId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
            โครงสร้างหลักสูตรและบทเรียน (Curriculum)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            จัดหมวดหมู่หน่วยการเรียนรู้ (Chapter) › หัวข้อย่อย (Topic) › บทเรียนวิดีโอ (Lesson)
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowAddChapterModal(true)}
            disabled={readOnly}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FolderPlus className="h-4 w-4 text-emerald-500" />
            <span>เพิ่มหน่วยการเรียนรู้</span>
          </button>

          <button
            type="button"
            onClick={() => setShowAddLessonModal(true)}
            disabled={readOnly}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4" />
            <span>เพิ่มบทเรียนใหม่</span>
          </button>
        </div>
      </div>

      {/* Chapters Hierarchy List */}
      {courseChapters.length === 0 ? (
        <div className="p-12 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-center space-y-3">
          <div className="h-12 w-12 mx-auto rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <BookOpen className="h-6 w-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              ยังไม่มีหน่วยการเรียนรู้ในวิชานี้
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              เริ่มต้นสร้างหน่วยการเรียนรู้ (Chapter) แรก เพื่อจัดกลุ่มเรื่องและบทเรียน
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddChapterModal(true)}
            disabled={readOnly}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all cursor-pointer disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" /> สร้างหน่วยเรียนแรก
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {courseChapters.map((chapter) => {
            const isCollapsed = !!collapsedChapters[chapter.id];
            const chapterTopics = topics.filter(
              (t) => t.chapterId === chapter.id && (selectedClass === "all" || !t.targetGroup || t.targetGroup === selectedClass)
            );

            return (
              <div
                key={chapter.id}
                className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs overflow-hidden transition-all"
              >
                {/* Chapter Header */}
                <div className="p-4 sm:p-5 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-850 border-b border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleChapterCollapse(chapter.id)}
                      className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                    >
                      {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>

                    {editingChapterId === chapter.id ? (
                      <div className="flex items-center gap-2 flex-1 max-w-md">
                        <input
                          type="text"
                          value={editChapterTitle}
                          onChange={(e) => setEditChapterTitle(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-xl border border-emerald-500 bg-white dark:bg-slate-900 text-sm font-bold focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateChapterSubmit(chapter.id)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                        >
                          บันทึก
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingChapterId(null)}
                          className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5 flex-wrap min-w-0">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 shrink-0">
                          หน่วยการเรียนรู้
                        </span>
                        <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                          {chapter.title}
                        </h3>
                        <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                          ({chapterTopics.length} เรื่อง)
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Chapter Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!readOnly && (
                      <>
                        <button
                          type="button"
                          onClick={() => toggleChapterPublished(chapter.id, !chapter.isPublished)}
                          title={chapter.isPublished ? "เผยแพร่แล้ว (คลิกเพื่อซ่อน)" : "ซ่อนอยู่ (คลิกเพื่อเผยแพร่)"}
                          className={`p-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                            chapter.isPublished
                              ? "border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                              : "border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800"
                          }`}
                        >
                          {chapter.isPublished ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleChapterLocked(chapter.id, !chapter.isLocked)}
                          title={chapter.isLocked ? "ล็อคอยู่ (คลิกเพื่อปลดล็อค)" : "ปลดล็อค (คลิกเพื่อล็อค)"}
                          className={`p-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                            chapter.isLocked
                              ? "border-amber-500/30 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"
                              : "border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800"
                          }`}
                        >
                          {chapter.isLocked ? <Lock className="h-3.5 w-3.5" /> : <LockOpen className="h-3.5 w-3.5" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingChapterId(chapter.id);
                            setEditChapterTitle(chapter.title);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                          title="แก้ไขชื่อหน่วยเรียน"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteChapter(chapter.id, chapter.title)}
                          className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/40 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                          title="ลบหน่วยการเรียนรู้นี้"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setAddingTopicChapterId(chapter.id);
                            setNewTopicTitle("");
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 transition-colors cursor-pointer ml-1"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">เพิ่มเรื่อง</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Topics Container */}
                {!isCollapsed && (
                  <div className="p-4 space-y-4">
                    {/* Add Topic Inline Form */}
                    {addingTopicChapterId === chapter.id && (
                      <div className="p-4 rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/20 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <input
                          type="text"
                          placeholder="ชื่อหัวข้อ / เรื่องใหม่..."
                          value={newTopicTitle}
                          onChange={(e) => setNewTopicTitle(e.target.value)}
                          className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleAddTopicSubmit(chapter.id);
                          }}
                        />
                        <div className="flex items-center gap-2 justify-end">
                          <button
                            type="button"
                            onClick={() => handleAddTopicSubmit(chapter.id)}
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
                          >
                            สร้างเรื่อง
                          </button>
                          <button
                            type="button"
                            onClick={() => setAddingTopicChapterId(null)}
                            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer"
                          >
                            ยกเลิก
                          </button>
                        </div>
                      </div>
                    )}

                    {chapterTopics.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">
                        ยังไม่มีหัวข้อ/เรื่องในหน่วยนี้ กด &ldquo;+ เพิ่มเรื่อง&rdquo; เพื่อเริ่มต้น
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {chapterTopics.map((topic) => {
                          const topicLessons = lessons.filter((l) => l.topicId === topic.id);

                          return (
                            <div
                              key={topic.id}
                              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850 p-4 space-y-3"
                            >
                              {/* Topic Header */}
                              <div className="flex items-center justify-between gap-3">
                                {editingTopicId === topic.id ? (
                                  <div className="flex items-center gap-2 flex-1 max-w-md">
                                    <input
                                      type="text"
                                      value={editTopicTitle}
                                      onChange={(e) => setEditTopicTitle(e.target.value)}
                                      className="w-full px-3 py-1.5 rounded-xl border border-emerald-500 bg-white dark:bg-slate-900 text-xs font-bold"
                                      autoFocus
                                    />
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateTopicSubmit(topic.id)}
                                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                                    >
                                      บันทึก
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingTopicId(null)}
                                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer"
                                    >
                                      ยกเลิก
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                                    <h4 className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white">
                                      {topic.title}
                                    </h4>
                                    <span className="text-[10px] text-slate-400 font-medium">
                                      ({topicLessons.length} บทเรียน)
                                    </span>
                                  </div>
                                )}

                                {/* Topic Actions */}
                                {!readOnly && (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => toggleTopicPublished(topic.id, !topic.isPublished)}
                                      title={topic.isPublished ? "เผยแพร่แล้ว (คลิกเพื่อซ่อน)" : "ซ่อนอยู่ (คลิกเพื่อเผยแพร่)"}
                                      className={`p-1 rounded-md border text-[11px] font-bold transition-colors cursor-pointer ${
                                        topic.isPublished
                                          ? "border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                                          : "border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800"
                                      }`}
                                    >
                                      {topic.isPublished ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => toggleTopicLocked(topic.id, !topic.isLocked)}
                                      title={topic.isLocked ? "ล็อคอยู่" : "ปลดล็อค"}
                                      className={`p-1 rounded-md border text-[11px] font-bold transition-colors cursor-pointer ${
                                        topic.isLocked
                                          ? "border-amber-500/30 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"
                                          : "border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800"
                                      }`}
                                    >
                                      {topic.isLocked ? <Lock className="h-3 w-3" /> : <LockOpen className="h-3 w-3" />}
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingTopicId(topic.id);
                                        setEditTopicTitle(topic.title);
                                      }}
                                      className="p-1 rounded-md border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                                      title="แก้ไขชื่อเรื่อง"
                                    >
                                      <Edit2 className="h-3 w-3" />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleDeleteTopic(topic.id, topic.title)}
                                      className="p-1 rounded-md border border-rose-200 dark:border-rose-900/40 text-rose-500 hover:bg-rose-50 cursor-pointer"
                                      title="ลบหัวข้อนี้"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => setShowAddLessonModal(true)}
                                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 transition-colors cursor-pointer"
                                    >
                                      <Plus className="h-3 w-3" />
                                      <span>เพิ่มบทเรียน</span>
                                    </button>
                                  </div>
                                )}
                              </div>

                              {/* Lessons Rows */}
                              {topicLessons.length === 0 ? (
                                <p className="text-[11px] text-slate-400 dark:text-slate-500 italic pl-4">
                                  ยังไม่มีบทเรียนในหัวข้อนี้
                                </p>
                              ) : (
                                <div className="space-y-2 pl-2 sm:pl-4 border-l-2 border-slate-200 dark:border-slate-800">
                                  {topicLessons.map((lesson) => (
                                    <div
                                      key={lesson.id}
                                      className="group p-3 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-emerald-500/40 transition-all shadow-2xs"
                                    >
                                      <div className="flex items-center gap-3 flex-1 min-w-0">
                                        <div className="h-8 w-8 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                                          <PlayCircle className="h-4.5 w-4.5" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                          <p className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                                            {lesson.title}
                                          </p>
                                          <div className="flex items-center gap-2 mt-0.5">
                                            {lesson.videoUrl && (
                                              <span className="inline-flex items-center gap-1 text-[10px] text-rose-500 font-bold">
                                                <Video className="h-3 w-3" />
                                                มีคลิปวิดีโอ
                                              </span>
                                            )}
                                            {lesson.description && (
                                              <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-xs">
                                                · {lesson.description}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>

                                      {/* Lesson Actions */}
                                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                                        <LessonBroadcastButton
                                          lessonId={lesson.id}
                                          lessonTitle={lesson.title}
                                          disabled={!lesson.isPublished}
                                        />

                                        {!readOnly && (
                                          <>
                                            <button
                                              type="button"
                                              onClick={() => toggleLessonPublished(lesson.id, !lesson.isPublished)}
                                              title={lesson.isPublished ? "เผยแพร่แล้ว (คลิกเพื่อซ่อน)" : "ซ่อนอยู่ (คลิกเพื่อเผยแพร่)"}
                                              className={`p-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                                                lesson.isPublished
                                                  ? "border-emerald-500/30 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                                                  : "border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800"
                                              }`}
                                            >
                                              {lesson.isPublished ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() => toggleLessonLocked(lesson.id, !lesson.isLocked)}
                                              title={lesson.isLocked ? "ล็อคอยู่" : "ปลดล็อค"}
                                              className={`p-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                                                lesson.isLocked
                                                  ? "border-amber-500/30 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-300"
                                                  : "border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800"
                                              }`}
                                            >
                                              {lesson.isLocked ? <Lock className="h-3.5 w-3.5" /> : <LockOpen className="h-3.5 w-3.5" />}
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() => {
                                                setEditingLesson(lesson);
                                                setEditLessonTitle(lesson.title);
                                                setEditLessonDescription(lesson.description || "");
                                                setEditLessonVideoUrl(lesson.videoUrl || "");
                                              }}
                                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors cursor-pointer"
                                              title="แก้ไขบทเรียน"
                                            >
                                              <Edit2 className="h-3.5 w-3.5" />
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() => handleDeleteLesson(lesson.id, lesson.title)}
                                              className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/40 text-rose-500 hover:bg-rose-50 cursor-pointer"
                                              title="ลบบทเรียนนี้"
                                            >
                                              <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Chapter Modal */}
      {showAddChapterModal && (
        <Portal>
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/60 backdrop-blur-md animate-fadeIn">
            <div className="w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white space-y-5 animate-scaleIn">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600">
                    <FolderPlus className="h-5 w-5" />
                  </div>
                  <h3 className="font-extrabold text-base">สร้างหน่วยการเรียนรู้ใหม่</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddChapterModal(false)}
                  className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleAddChapterSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    ชื่อหน่วยการเรียนรู้ (Chapter Title) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น หน่วยที่ 1: ตรรกศาสตร์และเซต"
                    value={newChapterTitle}
                    onChange={(e) => setNewChapterTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    autoFocus
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowAddChapterModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                  >
                    สร้างหน่วยเรียน
                  </button>
                </div>
              </form>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}

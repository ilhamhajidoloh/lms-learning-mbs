"use client";

import React, { useState } from "react";
import { lg, panelStyle, btn, inputClass, inputStyle } from "@/app/components/ledger";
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
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-[13px]" style={{ color: lg.muted }}>
          หน่วยการเรียนรู้ › หัวข้อ › บทเรียน
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddChapterModal(true)}
            disabled={readOnly}
            className={btn.base}
            style={btn.ghost}
          >
            + หน่วยการเรียนรู้
          </button>
          <button
            type="button"
            onClick={() => setShowAddLessonModal(true)}
            disabled={readOnly}
            className={btn.base}
            style={btn.primary}
          >
            + บทเรียนใหม่
          </button>
        </div>
      </div>

      {courseChapters.length === 0 ? (
        <section style={panelStyle} aria-label="ยังไม่มีหน่วยการเรียนรู้">
          <div className="px-6 py-6">
            <p className="m-0 text-[15px]">ยังไม่มีหน่วยการเรียนรู้ในวิชานี้</p>
            <p className="mb-4 mt-1 text-[13px]" style={{ color: lg.muted }}>
              เริ่มสร้างหน่วยแรกเพื่อจัดกลุ่มหัวข้อและบทเรียน
            </p>
            <button
              type="button"
              onClick={() => setShowAddChapterModal(true)}
              disabled={readOnly}
              className={btn.base}
              style={btn.primary}
            >
              + สร้างหน่วยเรียนแรก
            </button>
          </div>
        </section>
      ) : (
        courseChapters.map((chapter, chapterIndex) => {
          const isCollapsed = !!collapsedChapters[chapter.id];
          const chapterTopics = topics.filter(
            (t) => t.chapterId === chapter.id && (selectedClass === "all" || !t.targetGroup || t.targetGroup === selectedClass)
          );

          return (
            <section key={chapter.id} style={panelStyle} aria-label={`หน่วย ${chapter.title}`}>
              {/* Chapter header */}
              <div
                className="flex flex-wrap items-center gap-x-3.5 gap-y-3 px-6 py-4"
                style={{ borderBottom: isCollapsed ? undefined : `1px solid ${lg.ink}` }}
              >
                <span className="num text-[13px] font-semibold" style={{ color: lg.accent }}>
                  {String(chapterIndex + 1).padStart(2, "0")}
                </span>

                {editingChapterId === chapter.id ? (
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                    <label htmlFor={`chapter-${chapter.id}`} className="sr-only">
                      ชื่อหน่วยการเรียนรู้
                    </label>
                    <input
                      id={`chapter-${chapter.id}`}
                      type="text"
                      value={editChapterTitle}
                      onChange={(e) => setEditChapterTitle(e.target.value)}
                      className={`${inputClass} !w-72`}
                      style={inputStyle}
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleUpdateChapterSubmit(chapter.id);
                        if (e.key === "Escape") setEditingChapterId(null);
                      }}
                    />
                    <button type="button" onClick={() => handleUpdateChapterSubmit(chapter.id)} className={btn.base} style={btn.primary}>
                      บันทึก
                    </button>
                    <button type="button" onClick={() => setEditingChapterId(null)} className={btn.base} style={btn.ghost}>
                      ยกเลิก
                    </button>
                  </div>
                ) : (
                  <>
                    <h3 className="m-0 min-w-0 text-xl font-medium">{chapter.title}</h3>
                    <span className="num text-[13px]" style={{ color: lg.muted }}>
                      {chapterTopics.length} หัวข้อ
                    </span>
                  </>
                )}

                <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
                  {!readOnly && editingChapterId !== chapter.id && (
                    <>
                      <StateBtn
                        on={!!chapter.isPublished}
                        onLabel="เผยแพร่แล้ว"
                        offLabel="ซ่อนอยู่"
                        title={chapter.isPublished ? "คลิกเพื่อซ่อน" : "คลิกเพื่อเผยแพร่"}
                        onClick={() => toggleChapterPublished(chapter.id, !chapter.isPublished)}
                      />
                      <StateBtn
                        on={!!chapter.isLocked}
                        onLabel="ล็อก"
                        offLabel="ไม่ล็อก"
                        title={chapter.isLocked ? "คลิกเพื่อปลดล็อก" : "คลิกเพื่อล็อก"}
                        onClick={() => toggleChapterLocked(chapter.id, !chapter.isLocked)}
                      />
                      <TextBtn
                        onClick={() => {
                          setEditingChapterId(chapter.id);
                          setEditChapterTitle(chapter.title);
                        }}
                      >
                        แก้ชื่อ
                      </TextBtn>
                      <TextBtn danger onClick={() => handleDeleteChapter(chapter.id, chapter.title)}>
                        ลบ
                      </TextBtn>
                      <TextBtn
                        accent
                        onClick={() => {
                          setAddingTopicChapterId(chapter.id);
                          setNewTopicTitle("");
                        }}
                      >
                        + หัวข้อ
                      </TextBtn>
                    </>
                  )}
                  <TextBtn onClick={() => toggleChapterCollapse(chapter.id)} aria-expanded={!isCollapsed}>
                    {isCollapsed ? "ขยาย" : "ย่อ"}
                  </TextBtn>
                </div>
              </div>

              {!isCollapsed && (
                <div>
                  {addingTopicChapterId === chapter.id && (
                    <div
                      className="flex flex-wrap items-center gap-2 px-6 py-3.5"
                      style={{ backgroundColor: lg.selected, borderBottom: `1px solid ${lg.lineSoft}` }}
                    >
                      <label htmlFor={`new-topic-${chapter.id}`} className="sr-only">
                        ชื่อหัวข้อใหม่
                      </label>
                      <input
                        id={`new-topic-${chapter.id}`}
                        type="text"
                        placeholder="ชื่อหัวข้อใหม่"
                        value={newTopicTitle}
                        onChange={(e) => setNewTopicTitle(e.target.value)}
                        className={`${inputClass} !w-80`}
                        style={inputStyle}
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleAddTopicSubmit(chapter.id);
                          if (e.key === "Escape") setAddingTopicChapterId(null);
                        }}
                      />
                      <button type="button" onClick={() => handleAddTopicSubmit(chapter.id)} className={btn.base} style={btn.primary}>
                        สร้างหัวข้อ
                      </button>
                      <button type="button" onClick={() => setAddingTopicChapterId(null)} className={btn.base} style={btn.ghost}>
                        ยกเลิก
                      </button>
                    </div>
                  )}

                  {chapterTopics.length === 0 ? (
                    <p className="m-0 px-6 py-5 text-sm" style={{ color: lg.muted }}>
                      ยังไม่มีหัวข้อในหน่วยนี้ กด &ldquo;+ หัวข้อ&rdquo; เพื่อเริ่มต้น
                    </p>
                  ) : (
                    chapterTopics.map((topic, topicIndex) => {
                      const topicLessons = lessons.filter((l) => l.topicId === topic.id);
                      const lastTopic = topicIndex === chapterTopics.length - 1;

                      return (
                        <div key={topic.id} style={lastTopic ? undefined : { borderBottom: `1px solid ${lg.line}` }}>
                          {/* Topic header */}
                          <div
                            className="flex flex-wrap items-center gap-x-4 gap-y-2 px-6 py-2.5"
                            style={{ backgroundColor: lg.track, borderBottom: `1px solid ${lg.lineSoft}` }}
                          >
                            <span className="num text-xs" style={{ color: lg.accent }}>
                              {String(chapterIndex + 1).padStart(2, "0")}.{topicIndex + 1}
                            </span>
                            {editingTopicId === topic.id ? (
                              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                                <label htmlFor={`topic-${topic.id}`} className="sr-only">
                                  ชื่อหัวข้อ
                                </label>
                                <input
                                  id={`topic-${topic.id}`}
                                  type="text"
                                  value={editTopicTitle}
                                  onChange={(e) => setEditTopicTitle(e.target.value)}
                                  className={`${inputClass} !w-64`}
                                  style={inputStyle}
                                  autoFocus
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") handleUpdateTopicSubmit(topic.id);
                                    if (e.key === "Escape") setEditingTopicId(null);
                                  }}
                                />
                                <button type="button" onClick={() => handleUpdateTopicSubmit(topic.id)} className={btn.base} style={btn.primary}>
                                  บันทึก
                                </button>
                                <button type="button" onClick={() => setEditingTopicId(null)} className={btn.base} style={btn.ghost}>
                                  ยกเลิก
                                </button>
                              </div>
                            ) : (
                              <>
                                <h4 className="m-0 text-[15px] font-medium">{topic.title}</h4>
                                <span className="num text-xs" style={{ color: lg.muted }}>
                                  {topicLessons.length} บท
                                </span>
                              </>
                            )}

                            {!readOnly && editingTopicId !== topic.id && (
                              <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
                                <StateBtn
                                  on={!!topic.isPublished}
                                  onLabel="เผยแพร่แล้ว"
                                  offLabel="ซ่อนอยู่"
                                  title={topic.isPublished ? "คลิกเพื่อซ่อน" : "คลิกเพื่อเผยแพร่"}
                                  onClick={() => toggleTopicPublished(topic.id, !topic.isPublished)}
                                />
                                <StateBtn
                                  on={!!topic.isLocked}
                                  onLabel="ล็อก"
                                  offLabel="ไม่ล็อก"
                                  title={topic.isLocked ? "คลิกเพื่อปลดล็อก" : "คลิกเพื่อล็อก"}
                                  onClick={() => toggleTopicLocked(topic.id, !topic.isLocked)}
                                />
                                <TextBtn
                                  onClick={() => {
                                    setEditingTopicId(topic.id);
                                    setEditTopicTitle(topic.title);
                                  }}
                                >
                                  แก้ชื่อ
                                </TextBtn>
                                <TextBtn danger onClick={() => handleDeleteTopic(topic.id, topic.title)}>
                                  ลบ
                                </TextBtn>
                                <TextBtn accent onClick={() => setShowAddLessonModal(true)}>
                                  + บทเรียน
                                </TextBtn>
                              </div>
                            )}
                          </div>

                          {/* Lessons */}
                          {topicLessons.length === 0 ? (
                            <p className="m-0 px-6 py-3.5 text-[13px]" style={{ color: lg.muted }}>
                              ยังไม่มีบทเรียนในหัวข้อนี้
                            </p>
                          ) : (
                            <ul className="m-0 list-none p-0">
                              {topicLessons.map((lesson, lessonIndex) => (
                                <li
                                  key={lesson.id}
                                  className="lg-row flex flex-wrap items-center gap-x-4 gap-y-2 py-3 pl-6 pr-6 sm:pl-12"
                                  style={
                                    lessonIndex === topicLessons.length - 1
                                      ? undefined
                                      : { borderBottom: `1px solid ${lg.lineSoft}` }
                                  }
                                >
                                  <span className="num w-6 text-xs" style={{ color: lg.muted }}>
                                    {lessonIndex + 1}
                                  </span>
                                  <div className="min-w-0 flex-1 basis-56">
                                    <div className="truncate text-[15px]">{lesson.title}</div>
                                    <div className="truncate text-[13px]" style={{ color: lg.muted }}>
                                      {lesson.videoUrl ? "มีคลิปวิดีโอ" : "ไม่มีวิดีโอ"}
                                      {lesson.description ? ` · ${lesson.description}` : ""}
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap items-center justify-end gap-2">
                                    <LessonBroadcastButton
                                      lessonId={lesson.id}
                                      lessonTitle={lesson.title}
                                      disabled={!lesson.isPublished}
                                    />
                                    {!readOnly && (
                                      <>
                                        <StateBtn
                                          on={!!lesson.isPublished}
                                          onLabel="เผยแพร่แล้ว"
                                          offLabel="ซ่อนอยู่"
                                          title={lesson.isPublished ? "คลิกเพื่อซ่อน" : "คลิกเพื่อเผยแพร่"}
                                          onClick={() => toggleLessonPublished(lesson.id, !lesson.isPublished)}
                                        />
                                        <StateBtn
                                          on={!!lesson.isLocked}
                                          onLabel="ล็อก"
                                          offLabel="ไม่ล็อก"
                                          title={lesson.isLocked ? "คลิกเพื่อปลดล็อก" : "คลิกเพื่อล็อก"}
                                          onClick={() => toggleLessonLocked(lesson.id, !lesson.isLocked)}
                                        />
                                        <TextBtn
                                          onClick={() => {
                                            setEditingLesson(lesson);
                                            setEditLessonTitle(lesson.title);
                                            setEditLessonDescription(lesson.description || "");
                                            setEditLessonVideoUrl(lesson.videoUrl || "");
                                          }}
                                        >
                                          แก้ไข
                                        </TextBtn>
                                        <TextBtn danger onClick={() => handleDeleteLesson(lesson.id, lesson.title)}>
                                          ลบ
                                        </TextBtn>
                                      </>
                                    )}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </section>
          );
        })
      )}

      {/* Add Chapter Modal — portalled outside .ledger-page, so it carries its own token scope. */}
      {showAddChapterModal && (
        <Portal>
          <div
            className="lg-scope fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ backgroundColor: "rgba(16,18,21,0.55)" }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-chapter-title"
              className="w-full max-w-lg"
              style={panelStyle}
            >
              <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: `1px solid ${lg.ink}` }}>
                <h3 id="add-chapter-title" className="m-0 text-xl font-medium">
                  สร้างหน่วยการเรียนรู้ใหม่
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddChapterModal(false)}
                  aria-label="ปิด"
                  className="cursor-pointer px-2 text-lg"
                  style={{ color: lg.muted }}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleAddChapterSubmit} className="flex flex-col gap-4 p-6">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="new-chapter-title" className="text-[13px]" style={{ color: lg.muted }}>
                    ชื่อหน่วยการเรียนรู้ *
                  </label>
                  <input
                    id="new-chapter-title"
                    type="text"
                    required
                    placeholder="เช่น หน่วยที่ 1: ตรรกศาสตร์และเซต"
                    value={newChapterTitle}
                    onChange={(e) => setNewChapterTitle(e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                    autoFocus
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setShowAddChapterModal(false)} className={btn.base} style={btn.ghost}>
                    ยกเลิก
                  </button>
                  <button type="submit" className={btn.base} style={btn.primary}>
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

/** On/off toggle shown as a labelled stamp instead of an icon-only button. */
function StateBtn({
  on,
  onLabel,
  offLabel,
  title,
  onClick,
}: {
  on: boolean;
  onLabel: string;
  offLabel: string;
  title: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-pressed={on}
      className="num cursor-pointer rounded-[3px] px-2 py-0.5 text-xs"
      style={
        on
          ? { backgroundColor: lg.selected, color: lg.accent, border: `1px solid ${lg.line}` }
          : { color: lg.muted, border: `1px dashed ${lg.line}` }
      }
    >
      {on ? onLabel : offLabel}
    </button>
  );
}

function TextBtn({
  children,
  onClick,
  danger,
  accent,
  ...rest
}: {
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
  accent?: boolean;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children">) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="num cursor-pointer text-xs hover:underline"
      style={{ color: danger ? lg.danger : accent ? lg.accent : lg.ink2 }}
      {...rest}
    >
      {children}
    </button>
  );
}

"use client";

import React, { useState, type FormEvent } from "react";
import type { Chapter, Topic } from "../../context/UserContext";
import { lg, btn } from "../../components/ledger";
import { LedgerModal, Field, FormError, FormSection, textareaClass, inputClass, inputStyle } from "../../components/LedgerModal";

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
    <LedgerModal
      title="เพิ่มบทเรียนใหม่"
      subtitle="เพิ่มบทเรียนวิดีโอ คำอธิบาย และจัดหมวดหมู่ในโครงสร้างวิชา"
      onClose={() => setShowAddLessonModal(false)}
      busy={isCreatingTopic}
      footer={
        <>
          <button type="button" onClick={() => setShowAddLessonModal(false)} className={btn.base} style={btn.ghost}>
            ยกเลิก
          </button>
          <button type="submit" form="addLessonForm" disabled={isCreatingTopic} className={btn.base} style={btn.primary}>
            {isCreatingTopic ? "กำลังสร้าง…" : "เพิ่มบทเรียน"}
          </button>
        </>
      }
    >
      <form id="addLessonForm" onSubmit={handleSubmit} className="flex flex-col gap-5">
        {topicError && <FormError>{topicError}</FormError>}

        <FormSection n={1} title="หัวข้อที่บทเรียนสังกัด">
          {courseTopics.length > 0 && (
            <button
              type="button"
              onClick={() => setIsNewTopicMode(!isNewTopicMode)}
              className="num cursor-pointer self-start text-xs hover:underline"
              style={{ color: lg.accent }}
            >
              {isNewTopicMode ? "← เลือกจากหัวข้อเดิม" : "+ สร้างหัวข้อใหม่"}
            </button>
          )}

          {!isNewTopicMode && courseTopics.length > 0 ? (
            <Field label="หัวข้อ *" htmlFor="lesson-topic">
              <select
                id="lesson-topic"
                value={selectedTopicId}
                onChange={(e) => setSelectedTopicId(e.target.value)}
                required
                className={`${inputClass} cursor-pointer`}
                style={inputStyle}
              >
                <option value="" disabled>
                  เลือกหัวข้อ
                </option>
                {courseTopics.map((topic) => {
                  const chapter = chapters.find((c) => c.id === topic.chapterId);
                  return (
                    <option key={topic.id} value={topic.id}>
                      {chapter ? `${chapter.title} › ` : ""}
                      {topic.title}
                    </option>
                  );
                })}
              </select>
            </Field>
          ) : (
            <>
              {courseChapters.length === 0 && (
                <Field label="ชื่อหน่วยการเรียนรู้แรก" htmlFor="lesson-new-chapter">
                  <input
                    id="lesson-new-chapter"
                    type="text"
                    value={newChapterTitle}
                    onChange={(e) => setNewChapterTitle(e.target.value)}
                    placeholder="เช่น หน่วยที่ 1: ตรรกศาสตร์"
                    className={inputClass}
                    style={inputStyle}
                  />
                </Field>
              )}
              <Field label="ชื่อหัวข้อใหม่" htmlFor="lesson-new-topic">
                <input
                  id="lesson-new-topic"
                  type="text"
                  value={newTopicTitle}
                  onChange={(e) => setNewTopicTitle(e.target.value)}
                  placeholder="เช่น 1.1 ประพจน์และค่าความจริง"
                  className={inputClass}
                  style={inputStyle}
                />
              </Field>
            </>
          )}
        </FormSection>

        <Field label="ชื่อบทเรียน *" htmlFor="lesson-title">
          <input
            id="lesson-title"
            type="text"
            value={addLessonTitle}
            onChange={(e) => setAddLessonTitle(e.target.value)}
            required
            placeholder="เช่น ตอนที่ 1: ตารางค่าความจริงเบื้องต้น"
            className={inputClass}
            style={inputStyle}
          />
        </Field>

        <Field label="รายละเอียดบทเรียน" htmlFor="lesson-desc">
          <textarea
            id="lesson-desc"
            value={addLessonDescription}
            onChange={(e) => setAddLessonDescription(e.target.value)}
            rows={3}
            placeholder="สรุปเนื้อหา สิ่งที่นักเรียนจะได้เรียนรู้ หรือเอกสารประกอบ"
            className={textareaClass}
            style={inputStyle}
          />
        </Field>

        <Field
          label="ลิงก์วิดีโอ YouTube (ไม่บังคับ)"
          htmlFor="lesson-video"
          hint="รองรับคลิปปกติ ลิงก์แบบไม่เป็นสาธารณะ (Unlisted) หรือไลฟ์สตรีม"
        >
          <input
            id="lesson-video"
            type="url"
            value={addLessonVideoUrl}
            onChange={(e) => setAddLessonVideoUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
            className={`${inputClass} num`}
            style={inputStyle}
          />
        </Field>
      </form>
    </LedgerModal>
  );
}

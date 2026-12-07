"use client";

import React from "react";
import type { Lesson } from "../../context/UserContext";
import { btn } from "../../components/ledger";
import { LedgerModal, Field, textareaClass, inputClass, inputStyle } from "../../components/LedgerModal";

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
  const close = () => setEditingLesson(null);

  return (
    <LedgerModal
      title="แก้ไขรายละเอียดบทเรียน"
      onClose={close}
      footer={
        <>
          <button type="button" onClick={close} className={btn.base} style={btn.ghost}>
            ยกเลิก
          </button>
          <button type="submit" form="editLessonForm" className={btn.base} style={btn.primary}>
            บันทึกการแก้ไข
          </button>
        </>
      }
    >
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
        className="flex flex-col gap-5"
      >
        <Field label="หัวข้อบทเรียน *" htmlFor="edit-lesson-title">
          <input
            id="edit-lesson-title"
            type="text"
            value={editLessonTitle}
            onChange={(e) => setEditLessonTitle(e.target.value)}
            required
            autoFocus
            className={inputClass}
            style={inputStyle}
          />
        </Field>

        <Field label="คำอธิบายบทเรียน" htmlFor="edit-lesson-desc">
          <textarea
            id="edit-lesson-desc"
            value={editLessonDescription}
            onChange={(e) => setEditLessonDescription(e.target.value)}
            rows={3}
            placeholder="คำอธิบายย่อยสำหรับบทเรียนนี้"
            className={textareaClass}
            style={inputStyle}
          />
        </Field>

        <Field label="ลิงก์วิดีโอ YouTube (ไม่บังคับ)" htmlFor="edit-lesson-video">
          <input
            id="edit-lesson-video"
            type="url"
            value={editLessonVideoUrl}
            onChange={(e) => setEditLessonVideoUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=…"
            className={`${inputClass} num`}
            style={inputStyle}
          />
        </Field>
      </form>
    </LedgerModal>
  );
}

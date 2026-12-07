"use client";

import React, { type FormEvent } from "react";
import type { Lesson } from "../../context/UserContext";
import { lg, btn } from "../../components/ledger";
import { LedgerModal, Field, textareaClass, inputClass, inputStyle } from "../../components/LedgerModal";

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
  const close = () => setShowForm(false);

  return (
    <LedgerModal
      title="สร้างงานส่งไฟล์ใหม่"
      subtitle="มอบหมายการบ้านให้นักเรียนส่งเป็นไฟล์เอกสารหรือรูปภาพ"
      onClose={close}
      footer={
        <>
          <button type="button" onClick={close} className={btn.base} style={btn.ghost}>
            ยกเลิก
          </button>
          <button type="submit" form="createAssignmentForm" className={btn.base} style={btn.primary}>
            สร้างงานส่งไฟล์
          </button>
        </>
      }
    >
      <form id="createAssignmentForm" onSubmit={handleCreateAssignment} className="flex flex-col gap-5">
        <Field label="สังกัดบทเรียน" htmlFor="assign-lesson">
          {lessons.length > 0 ? (
            <select
              id="assign-lesson"
              value={assignLessonId}
              onChange={(e) => setAssignLessonId(e.target.value)}
              className={`${inputClass} cursor-pointer`}
              style={inputStyle}
            >
              {lessons.map((lesson) => (
                <option key={lesson.id} value={lesson.id}>
                  {lesson.title}
                </option>
              ))}
            </select>
          ) : (
            <p className="m-0 text-sm" style={{ color: lg.danger }}>
              ยังไม่มีบทเรียนในคอร์สนี้ กรุณาเพิ่มบทเรียนก่อนสร้างงาน
            </p>
          )}
        </Field>

        <Field label="ชื่องาน *" htmlFor="assign-title">
          <input
            id="assign-title"
            type="text"
            value={assignTitle}
            onChange={(e) => setAssignTitle(e.target.value)}
            required
            autoFocus
            placeholder="เช่น การบ้านบทที่ 1: แบบฝึกหัดทบทวนการแก้สมการ"
            className={inputClass}
            style={inputStyle}
          />
        </Field>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="คะแนนเต็ม *" htmlFor="assign-points">
            <input
              id="assign-points"
              type="number"
              min={1}
              value={assignPoints}
              onChange={(e) => setAssignPoints(Number(e.target.value))}
              required
              className={`${inputClass} num`}
              style={inputStyle}
            />
          </Field>
          <Field label="กำหนดส่ง *" htmlFor="assign-due">
            <input
              id="assign-due"
              type="date"
              value={assignDueDate}
              onChange={(e) => setAssignDueDate(e.target.value)}
              required
              className={`${inputClass} num`}
              style={inputStyle}
            />
          </Field>
        </div>

        <Field label="คำชี้แจงและโจทย์ *" htmlFor="assign-instructions">
          <textarea
            id="assign-instructions"
            value={assignInstructions}
            onChange={(e) => setAssignInstructions(e.target.value)}
            required
            rows={4}
            placeholder="ข้อกำหนด สิ่งที่นักเรียนต้องทำ และคำแนะนำในการแนบไฟล์"
            className={textareaClass}
            style={inputStyle}
          />
        </Field>
      </form>
    </LedgerModal>
  );
}

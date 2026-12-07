"use client";

import React, { useState, type FormEvent } from "react";
import { useUser, type Assignment, type Lesson, type QuizQuestion } from "../../context/UserContext";
import { QuestionEditor } from "./QuestionEditor";
import { isoToDateInput } from "../../lib/date";
import Swal from "sweetalert2";
import { lg, btn } from "../../components/ledger";
import { LedgerModal, Field, textareaClass, inputClass, inputStyle } from "../../components/LedgerModal";
import { toast } from "@/lib/swal";

interface EditAssignmentModalProps {
  assignment: Assignment;
  onClose: () => void;
  lessons: Lesson[];
}

export function EditAssignmentModal({ assignment: a, onClose, lessons }: EditAssignmentModalProps) {
  const { updateAssignment } = useUser();
  const [assignLessonId, setAssignLessonId] = useState(a.lessonId || lessons[0]?.id || "");
  const [assignTitle, setAssignTitle] = useState(a.title);
  const [assignPoints, setAssignPoints] = useState(a.points);
  const [assignDueDate, setAssignDueDate] = useState(isoToDateInput(a.dueDate) || "");
  const [assignInstructions, setAssignInstructions] = useState(a.instructions || "");
  const [assignTimeLimit, setAssignTimeLimit] = useState(a.timeLimit || 15);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(
    a.questions && a.questions.length > 0
      ? a.questions.map((q) => ({ ...q, points: q.points !== undefined ? Number(q.points) : 1 }))
      : [
          {
            question: "",
            questionType: "multiple_choice",
            options: ["", "", "", ""],
            correctIndex: 0,
            explanation: "",
            points: 1,
            required: true,
          },
        ]
  );
  const [saving, setSaving] = useState(false);

  const handleAddQuestion = () => {
    setQuizQuestions((prev) => [
      ...prev,
      {
        question: "",
        questionType: "multiple_choice",
        options: ["", "", "", ""],
        correctIndex: 0,
        explanation: "",
        points: 1,
        required: true,
      },
    ]);
  };

  const handleRemoveQuestion = (index: number) => {
    if (quizQuestions.length <= 1) return;
    setQuizQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateQuestion = (index: number, updatedQuestion: QuizQuestion) => {
    setQuizQuestions((prev) => {
      const next = [...prev];
      next[index] = updatedQuestion;
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!assignTitle.trim()) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาระบุชื่องาน/แบบทดสอบ",
        confirmButtonColor: "#1f6b45",
      });
      return;
    }

    if (a.type === "quiz") {
      const emptyQ = quizQuestions.some((q) => !q.question.trim());
      if (emptyQ) {
        Swal.fire({
          icon: "warning",
          title: "กรุณากรอกคำถามให้ครบทุกข้อ",
          confirmButtonColor: "#1f6b45",
        });
        return;
      }
    }

    setSaving(true);
    try {
      const res = await updateAssignment({
        ...a,
        lessonId: assignLessonId || undefined,
        title: assignTitle.trim(),
        points: Number(assignPoints),
        dueDate: assignDueDate || a.dueDate,
        ...(a.type === "file"
          ? { instructions: assignInstructions }
          : { timeLimit: Number(assignTimeLimit), questions: quizQuestions }),
      });

      if (res.success) {
        toast.success("บันทึกการแก้ไขเรียบร้อยแล้ว!");
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <LedgerModal
      title={`แก้ไข${a.type === "quiz" ? "แบบทดสอบ" : "งานส่งไฟล์"}`}
      subtitle="ปรับปรุงชื่องาน คะแนน หรือคำชี้แจง"
      onClose={onClose}
      busy={saving}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={saving} className={btn.base} style={btn.ghost}>
            ยกเลิก
          </button>
          <button type="submit" form="editAssignmentForm" disabled={saving} className={btn.base} style={btn.primary}>
            {saving ? "กำลังบันทึก…" : "บันทึกการแก้ไข"}
          </button>
        </>
      }
    >
      <form id="editAssignmentForm" onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="สังกัดบทเรียน" htmlFor="edit-assign-lesson">
          <select
            id="edit-assign-lesson"
            value={assignLessonId}
            onChange={(e) => setAssignLessonId(e.target.value)}
            className={`${inputClass} cursor-pointer`}
            style={inputStyle}
          >
            <option value="">ไม่ระบุบทเรียน (งานรวมวิชา)</option>
            {lessons.map((lesson) => (
              <option key={lesson.id} value={lesson.id}>
                {lesson.title}
              </option>
            ))}
          </select>
        </Field>

        <Field label="ชื่องาน *" htmlFor="edit-assign-title">
          <input
            id="edit-assign-title"
            type="text"
            value={assignTitle}
            onChange={(e) => setAssignTitle(e.target.value)}
            required
            className={inputClass}
            style={inputStyle}
          />
        </Field>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="คะแนนเต็ม *" htmlFor="edit-assign-points">
            <input
              id="edit-assign-points"
              type="number"
              min={1}
              value={assignPoints}
              onChange={(e) => setAssignPoints(Number(e.target.value))}
              required
              className={`${inputClass} num`}
              style={inputStyle}
            />
          </Field>
          <Field label="กำหนดส่ง *" htmlFor="edit-assign-due">
            <input
              id="edit-assign-due"
              type="date"
              value={assignDueDate}
              onChange={(e) => setAssignDueDate(e.target.value)}
              required
              className={`${inputClass} num`}
              style={inputStyle}
            />
          </Field>
        </div>

        {a.type === "file" && (
          <Field label="คำชี้แจงโจทย์" htmlFor="edit-assign-instructions">
            <textarea
              id="edit-assign-instructions"
              value={assignInstructions}
              onChange={(e) => setAssignInstructions(e.target.value)}
              rows={4}
              className={textareaClass}
              style={inputStyle}
            />
          </Field>
        )}

        {a.type === "quiz" && (
          <>
            <Field label="เวลาทำข้อสอบ (นาที)" htmlFor="edit-assign-time">
              <input
                id="edit-assign-time"
                type="number"
                min={1}
                value={assignTimeLimit}
                onChange={(e) => setAssignTimeLimit(Number(e.target.value))}
                className={`${inputClass} num !w-32`}
                style={inputStyle}
              />
            </Field>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-[15px]">
                  คำถามในแบบทดสอบ <span className="num text-[13px]" style={{ color: lg.muted }}>{quizQuestions.length} ข้อ</span>
                </span>
                <button
                  type="button"
                  onClick={handleAddQuestion}
                  className="num cursor-pointer text-xs hover:underline"
                  style={{ color: lg.accent }}
                >
                  + เพิ่มข้อใหม่
                </button>
              </div>

              {quizQuestions.map((q, qIdx) => (
                <div key={qIdx} className="p-4" style={{ border: `1px solid ${lg.line}`, borderRadius: 4, backgroundColor: lg.track }}>
                  <QuestionEditor
                    question={q}
                    index={qIdx}
                    canRemove={quizQuestions.length > 1}
                    onRemove={handleRemoveQuestion}
                    onUpdateQuestion={handleUpdateQuestion}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </form>
    </LedgerModal>
  );
}

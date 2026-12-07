"use client";

import React, { useState, type FormEvent } from "react";
import { lg, panelStyle, btn, SectionHead, inputClass, inputStyle } from "../../components/ledger";
import { Field } from "../../components/LedgerModal";
import { useUser, type Assignment, type Lesson, type MultiSelectScoringMode, type QuizQuestion } from "../../context/UserContext";
import { QuestionEditor } from "./QuestionEditor";
import { isoToDateInput } from "../../lib/date";
import Swal from "sweetalert2";
import { toast } from "@/lib/swal";

interface QuizEditorPanelProps {
  assignment?: Assignment | null;
  isNew?: boolean;
  courseId?: string;
  initialLessonId?: string;
  onBack: () => void;
  lessons: Lesson[];
  standalone?: boolean;
}

export function QuizEditorPanel({
  assignment: a,
  isNew = false,
  courseId,
  initialLessonId,
  onBack,
  lessons,
  standalone = false,
}: QuizEditorPanelProps) {
  const { updateAssignment, addAssignment } = useUser();

  const defaultDueDate = React.useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }, []);

  const [assignLessonId, setAssignLessonId] = useState(
    initialLessonId !== undefined ? initialLessonId : a?.lessonId || lessons[0]?.id || ""
  );
  const [assignTitle, setAssignTitle] = useState(a?.title || "");
  const [assignDueDate, setAssignDueDate] = useState(
    a?.dueDate ? isoToDateInput(a.dueDate) || "" : defaultDueDate
  );
  const [assignTimeLimit, setAssignTimeLimit] = useState(a?.timeLimit || 15);
  const [multiSelectScoringMode, setMultiSelectScoringMode] = useState<MultiSelectScoringMode>(
    a?.multiSelectScoringMode ?? "correct_only"
  );
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(
    a?.questions && a.questions.length > 0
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

  const totalCalculatedPoints = quizQuestions.reduce(
    (sum, q) => sum + (q.points !== undefined && !isNaN(Number(q.points)) ? Number(q.points) : 1),
    0
  );

  const [assignPoints, setAssignPoints] = useState<number>(a?.points || totalCalculatedPoints || 10);
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  const handleAddQuestion = () => {
    setQuizQuestions((prev) => {
      const next = [
        ...prev,
        {
          question: "",
          questionType: "multiple_choice" as const,
          options: ["", "", "", ""],
          correctIndex: 0,
          explanation: "",
          points: 1,
          required: true,
        },
      ];
      const newTotal = next.reduce(
        (sum, q) => sum + (q.points !== undefined && !isNaN(Number(q.points)) ? Number(q.points) : 1),
        0
      );
      setAssignPoints(newTotal);
      setActiveQuestionIndex(next.length - 1);
      return next;
    });
  };

  const handleRemoveQuestion = (index: number) => {
    if (quizQuestions.length <= 1) return;
    setQuizQuestions((prev) => {
      const next = prev.filter((_, i) => i !== index);
      const newTotal = next.reduce(
        (sum, q) => sum + (q.points !== undefined && !isNaN(Number(q.points)) ? Number(q.points) : 1),
        0
      );
      setAssignPoints(newTotal);
      if (activeQuestionIndex >= next.length) {
        setActiveQuestionIndex(Math.max(0, next.length - 1));
      }
      return next;
    });
  };

  const handleUpdateQuestion = (index: number, updatedQuestion: QuizQuestion) => {
    setQuizQuestions((prev) => {
      const next = [...prev];
      next[index] = updatedQuestion;
      const newTotal = next.reduce(
        (sum, q) => sum + (q.points !== undefined && !isNaN(Number(q.points)) ? Number(q.points) : 1),
        0
      );
      setAssignPoints(newTotal);
      return next;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!assignTitle.trim()) {
      Swal.fire({
        icon: "warning",
        title: "กรุณาระบุชื่อชุดแบบทดสอบ",
        confirmButtonColor: "#1f6b45",
      });
      return;
    }

    const emptyQuestion = quizQuestions.some((q) => !q.question.trim());
    if (emptyQuestion) {
      Swal.fire({
        icon: "warning",
        title: "กรุณากรอกคำถามให้ครบทุกข้อ",
        text: "พบคำถามที่ยังไม่มีเนื้อหาคำถาม",
        confirmButtonColor: "#1f6b45",
      });
      return;
    }

    setSaving(true);
    try {
      if (isNew) {
        const newQuiz: Assignment = {
          id: "quiz-" + Math.random().toString(36).substring(2, 9),
          courseId: courseId || "",
          lessonId: assignLessonId || undefined,
          type: "quiz",
          title: assignTitle.trim(),
          points: Number(assignPoints),
          dueDate: assignDueDate,
          timeLimit: Number(assignTimeLimit),
          multiSelectScoringMode,
          questions: quizQuestions,
          createdAt: Date.now(),
        };
        const res = await addAssignment(newQuiz);
        if (res.success) {
          onBack();
        }
      } else if (a) {
        const updated: Assignment = {
          ...a,
          lessonId: assignLessonId || undefined,
          title: assignTitle.trim(),
          points: Number(assignPoints),
          dueDate: assignDueDate,
          timeLimit: Number(assignTimeLimit),
          multiSelectScoringMode,
          questions: quizQuestions,
        };
        const res = await updateAssignment(updated);
        if (res.success) {
          toast.success("บันทึกการแก้ไขแบบทดสอบแล้ว!");
          onBack();
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const activeQuestion = quizQuestions[activeQuestionIndex] || quizQuestions[0];

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-left">
      {!standalone && (
        <button type="button" onClick={onBack} className="num cursor-pointer self-start text-xs hover:underline" style={{ color: lg.accent }}>
          ← กลับรายการงาน
        </button>
      )}

      {/* Title + save */}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h2 className="m-0 text-2xl font-medium">{isNew ? "สร้างแบบทดสอบใหม่" : `แก้ไข: ${a?.title}`}</h2>
          <p className="m-0 mt-1 text-[13px]" style={{ color: lg.muted }}>
            สร้างคำถาม กำหนดตัวเลือก และให้ระบบตรวจคะแนนอัตโนมัติ
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onBack} className={btn.base} style={btn.ghost}>
            ยกเลิก
          </button>
          <button type="submit" disabled={saving} className={btn.base} style={btn.primary}>
            {saving ? "กำลังบันทึก…" : isNew ? "บันทึกและสร้างแบบทดสอบ" : "บันทึกการแก้ไข"}
          </button>
        </div>
      </div>

      {/* Settings */}
      <section aria-label="ตั้งค่าแบบทดสอบ" style={panelStyle}>
        <SectionHead
          n={1}
          title="ตั้งค่าแบบทดสอบ"
          meta={`${quizQuestions.length} ข้อ · เต็ม ${totalCalculatedPoints}`}
        />
        <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <Field label="ชื่อแบบทดสอบ *" htmlFor="quiz-title">
              <input
                id="quiz-title"
                type="text"
                required
                placeholder="เช่น แบบทดสอบย่อยบทที่ 1: ตรรกศาสตร์และการพิสูจน์"
                value={assignTitle}
                onChange={(e) => setAssignTitle(e.target.value)}
                className={inputClass}
                style={inputStyle}
              />
            </Field>
          </div>

          <Field label="สังกัดบทเรียน" htmlFor="quiz-lesson">
            <select
              id="quiz-lesson"
              value={assignLessonId}
              onChange={(e) => setAssignLessonId(e.target.value)}
              className={`${inputClass} cursor-pointer`}
              style={inputStyle}
            >
              <option value="">ไม่ระบุบทเรียน (งานรวมวิชา)</option>
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </Field>

          <Field label="กำหนดส่ง" htmlFor="quiz-due">
            <input
              id="quiz-due"
              type="date"
              value={assignDueDate}
              onChange={(e) => setAssignDueDate(e.target.value)}
              className={`${inputClass} num`}
              style={inputStyle}
            />
          </Field>

          <Field label="เวลาทำข้อสอบ (นาที)" htmlFor="quiz-time">
            <input
              id="quiz-time"
              type="number"
              min={1}
              value={assignTimeLimit}
              onChange={(e) => setAssignTimeLimit(Number(e.target.value))}
              placeholder="15"
              className={`${inputClass} num`}
              style={inputStyle}
            />
          </Field>

          <Field label="เกณฑ์คำนวณข้อปรนัยหลายคำตอบ" htmlFor="quiz-scoring">
            <select
              id="quiz-scoring"
              value={multiSelectScoringMode}
              onChange={(e) => setMultiSelectScoringMode(e.target.value as MultiSelectScoringMode)}
              className={`${inputClass} cursor-pointer`}
              style={inputStyle}
            >
              <option value="correct_only">ได้คะแนนตามสัดส่วนข้อที่เลือกถูก (ไม่หักข้อที่เลือกผิด)</option>
              <option value="penalize_incorrect">ได้คะแนนตามสัดส่วน และหักคะแนนข้อที่เลือกผิด</option>
            </select>
          </Field>
        </div>
      </section>

      {/* Question stepper */}
      <nav
        aria-label="เลือกข้อคำถาม"
        className="flex items-center justify-between gap-3 overflow-x-auto px-4 py-3"
        style={panelStyle}
      >
        <div className="flex items-center gap-1.5">
          {quizQuestions.map((_, qIdx) => {
            const isActive = qIdx === activeQuestionIndex;
            return (
              <button
                key={qIdx}
                type="button"
                aria-current={isActive ? "step" : undefined}
                aria-label={`ข้อ ${qIdx + 1}`}
                onClick={() => setActiveQuestionIndex(qIdx)}
                className="num h-9 w-9 shrink-0 cursor-pointer text-sm"
                style={
                  isActive
                    ? { backgroundColor: lg.ink, color: lg.onInk, border: `1px solid ${lg.ink}`, borderRadius: 4 }
                    : { backgroundColor: lg.surface, color: lg.ink2, border: `1px solid ${lg.line}`, borderRadius: 4 }
                }
              >
                {qIdx + 1}
              </button>
            );
          })}
        </div>
        <button type="button" onClick={handleAddQuestion} className="num shrink-0 cursor-pointer text-xs hover:underline" style={{ color: lg.accent }}>
          + เพิ่มข้อใหม่
        </button>
      </nav>

      {/* Active question */}
      <section aria-label={`คำถามข้อที่ ${activeQuestionIndex + 1}`} className="p-6" style={panelStyle}>
        <QuestionEditor
          key={activeQuestionIndex}
          question={activeQuestion}
          index={activeQuestionIndex}
          canRemove={quizQuestions.length > 1}
          onRemove={handleRemoveQuestion}
          onUpdateQuestion={handleUpdateQuestion}
        />
      </section>
    </form>
  );
}

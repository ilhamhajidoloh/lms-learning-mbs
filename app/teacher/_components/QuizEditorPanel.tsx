"use client";

import React, { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Plus,
  Save,
  Clock,
  Calendar,
  BookOpen,
  Award,
  CheckCircle2,
  Trash2,
  Sparkles,
  Layers,
} from "lucide-react";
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
}

export function QuizEditorPanel({
  assignment: a,
  isNew = false,
  courseId,
  initialLessonId,
  onBack,
  lessons,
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
        confirmButtonColor: "#059669",
      });
      return;
    }

    const emptyQuestion = quizQuestions.some((q) => !q.question.trim());
    if (emptyQuestion) {
      Swal.fire({
        icon: "warning",
        title: "กรุณากรอกคำถามให้ครบทุกข้อ",
        text: "พบคำถามที่ยังไม่มีเนื้อหาคำถาม",
        confirmButtonColor: "#059669",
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
        addAssignment(newQuiz);
        toast.success("สร้างแบบทดสอบเรียบร้อยแล้ว!");
        onBack();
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
    <form onSubmit={handleSubmit} className="space-y-6 text-left animate-fadeIn">
      {/* Top Header & Save Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              {isNew ? "สร้างชุดแบบทดสอบใหม่ (Quiz Creator)" : `แก้ไข: ${a?.title}`}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              สร้างคำถาม กำหนดตัวเลือก และระบบตรวจคะแนนอัตโนมัติ
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "กำลังบันทึก..." : isNew ? "บันทึก & สร้างแบบทดสอบ" : "บันทึกการแก้ไข"}</span>
          </button>
        </div>
      </div>

      {/* Quiz Global Settings Card */}
      <div className="p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              ชื่อแบบทดสอบ (Quiz Title) *
            </label>
            <input
              type="text"
              required
              placeholder="เช่น แบบทดสอบย่อยบทที่ 1: ตรรกศาสตร์และการพิสูจน์"
              value={assignTitle}
              onChange={(e) => setAssignTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              สังกัดบทเรียน (Lesson)
            </label>
            <select
              value={assignLessonId}
              onChange={(e) => setAssignLessonId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-900 dark:text-white"
            >
              <option value="">-- ไม่ระบุบทเรียน (งานรวมวิชา) --</option>
              {lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              กำหนดส่ง (Due Date)
            </label>
            <input
              type="date"
              value={assignDueDate}
              onChange={(e) => setAssignDueDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              เวลาทำข้อสอบ (นาที / Time Limit)
            </label>
            <input
              type="number"
              min={1}
              value={assignTimeLimit}
              onChange={(e) => setAssignTimeLimit(Number(e.target.value))}
              placeholder="15"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              เกณฑ์คำนวณข้อปรนัยหลายคำตอบ
            </label>
            <select
              value={multiSelectScoringMode}
              onChange={(e) => setMultiSelectScoringMode(e.target.value as MultiSelectScoringMode)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
            >
              <option value="correct_only">ต้องตอบถูกครบทุกข้อจึงจะได้คะแนน (All or Nothing)</option>
              <option value="partial">ให้คะแนนตามสัดส่วนข้อที่ถูก (Partial Credit)</option>
            </select>
          </div>
        </div>

        {/* Total Points Badge */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-500">
          <span>รวมทั้งหมด: {quizQuestions.length} ข้อ</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
            คะแนนเต็มรวม: {totalCalculatedPoints} คะแนน
          </span>
        </div>
      </div>

      {/* Questions Stepper Strip */}
      <div className="p-4 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs flex items-center justify-between gap-3 overflow-x-auto">
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {quizQuestions.map((_, qIdx) => {
            const isActive = qIdx === activeQuestionIndex;
            return (
              <button
                key={qIdx}
                type="button"
                onClick={() => setActiveQuestionIndex(qIdx)}
                className={`h-9 w-9 rounded-xl font-extrabold text-xs transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-sm scale-105"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                }`}
              >
                {qIdx + 1}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleAddQuestion}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs hover:bg-emerald-100 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>เพิ่มข้อใหม่</span>
        </button>
      </div>

      {/* Active Question Editor Surface */}
      <div className="p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs">
        <QuestionEditor
          key={activeQuestionIndex}
          question={activeQuestion}
          index={activeQuestionIndex}
          canRemove={quizQuestions.length > 1}
          onRemove={handleRemoveQuestion}
          onUpdateQuestion={handleUpdateQuestion}
        />
      </div>
    </form>
  );
}

"use client";

import React, { useState, type FormEvent } from "react";
import { X, Plus, Save, Pencil, Award, Calendar } from "lucide-react";
import { useUser, type Assignment, type Lesson, type QuizQuestion } from "../../context/UserContext";
import { QuestionEditor } from "./QuestionEditor";
import { isoToDateInput } from "../../lib/date";
import Swal from "sweetalert2";
import { Portal } from "@/app/components/Portal";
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
        confirmButtonColor: "#059669",
      });
      return;
    }

    if (a.type === "quiz") {
      const emptyQ = quizQuestions.some((q) => !q.question.trim());
      if (emptyQ) {
        Swal.fire({
          icon: "warning",
          title: "กรุณากรอกคำถามให้ครบทุกข้อ",
          confirmButtonColor: "#059669",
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
    <Portal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/60 backdrop-blur-md animate-fadeIn">
        <div className="w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white animate-scaleIn">
          {/* Header */}
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center">
                <Pencil className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-black">
                  แก้ไข{a.type === "quiz" ? "แบบทดสอบ (Quiz)" : "งานส่งไฟล์ (Assignment)"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ปรับปรุงหัวข้องาน คะแนน หรือคำชี้แจง
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <div className="p-6 overflow-y-auto flex-1 text-left space-y-4">
            <form id="editAssignmentForm" onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  สังกัดบทเรียน (Lesson)
                </label>
                <select
                  value={assignLessonId}
                  onChange={(e) => setAssignLessonId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                >
                  <option value="">-- ไม่ระบุบทเรียน (งานรวมวิชา) --</option>
                  {lessons.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  หัวข้องาน *
                </label>
                <input
                  type="text"
                  value={assignTitle}
                  onChange={(e) => setAssignTitle(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-emerald-500" />
                    <span>คะแนนเต็ม *</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={assignPoints}
                    onChange={(e) => setAssignPoints(Number(e.target.value))}
                    required
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-bold text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                    <span>กำหนดส่งงาน (Due Date) *</span>
                  </label>
                  <input
                    type="date"
                    value={assignDueDate}
                    onChange={(e) => setAssignDueDate(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold font-mono"
                  />
                </div>
              </div>

              {a.type === "file" && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    คำชี้แจงโจทย์
                  </label>
                  <textarea
                    value={assignInstructions}
                    onChange={(e) => setAssignInstructions(e.target.value)}
                    rows={4}
                    className="w-full px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
              )}

              {a.type === "quiz" && (
                <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      เวลาทำข้อสอบ (นาที)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={assignTimeLimit}
                      onChange={(e) => setAssignTimeLimit(Number(e.target.value))}
                      className="w-full px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent text-xs font-bold font-mono"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        รายการคำถามในแบบทดสอบ ({quizQuestions.length} ข้อ)
                      </label>
                      <button
                        type="button"
                        onClick={handleAddQuestion}
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>เพิ่มข้อใหม่</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {quizQuestions.map((q, qIdx) => (
                        <div
                          key={qIdx}
                          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850"
                        >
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
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-850">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              form="editAssignmentForm"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}</span>
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

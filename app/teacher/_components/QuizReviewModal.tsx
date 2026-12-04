"use client";

import React from "react";
import { X, Award, CheckCircle2 } from "lucide-react";
import { useUser, type Assignment, type StudentSubmission } from "../../context/UserContext";
import { QuizReviewItem } from "../../student/_components/QuizReviewItem";
import Swal from "sweetalert2";
import { Portal } from "@/app/components/Portal";

interface QuizReviewModalProps {
  viewingQuizSub: StudentSubmission;
  assignments: Assignment[];
  setViewingQuizSub: (sub: StudentSubmission | null) => void;
}

export function QuizReviewModal({ viewingQuizSub, assignments, setViewingQuizSub }: QuizReviewModalProps) {
  const { gradeSubmission } = useUser();
  const activeAssignment = assignments.find((a) => a.id === viewingQuizSub.assignmentId);

  if (!activeAssignment) return null;

  const maxPoints = activeAssignment.points;

  const handleEditScore = async () => {
    const { value: inputScore } = await Swal.fire({
      title: "ปรับปรุงคะแนนข้อสอบ",
      input: "number",
      inputLabel: `ระบุคะแนนใหม่สำหรับ ${viewingQuizSub.studentName} (เต็ม ${maxPoints} คะแนน)`,
      inputValue: viewingQuizSub.score ?? 0,
      showCancelButton: true,
      confirmButtonText: "บันทึกคะแนน",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#059669",
      inputValidator: (value) => {
        if (value === "" || value === null || value === undefined) {
          return "กรุณาระบุคะแนน!";
        }
        const num = Number(value);
        if (isNaN(num) || num < 0 || num > maxPoints) {
          return `คะแนนต้องอยู่ระหว่าง 0 ถึง ${maxPoints}`;
        }
        return null;
      },
    });

    if (inputScore !== undefined && inputScore !== null && inputScore !== "") {
      const res = await gradeSubmission(viewingQuizSub.id, Number(inputScore));
      if (res.success) {
        setViewingQuizSub({ ...viewingQuizSub, score: Number(inputScore) });
      }
    }
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/60 backdrop-blur-md animate-fadeIn">
        <div className="w-full max-w-3xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
            <div>
              <h2 className="text-lg font-black">ผลการตรวจข้อสอบ: {viewingQuizSub.studentName}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                แบบทดสอบ: {activeAssignment.title} · ได้คะแนน{" "}
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {viewingQuizSub.score !== undefined && viewingQuizSub.score !== null
                    ? viewingQuizSub.score.toFixed(2)
                    : "-"}
                </span>{" "}
                / {maxPoints} คะแนน
              </p>
            </div>
            <button
              onClick={() => setViewingQuizSub(null)}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto flex-1 text-left space-y-4">
            <div className="space-y-4">
              {activeAssignment.questions?.map((q, idx) => {
                const studentAns = Array.isArray(viewingQuizSub.answers)
                  ? viewingQuizSub.answers[idx]
                  : (viewingQuizSub.answers as Record<number, number | string | Record<number, number>> | undefined)?.[idx];
                return (
                  <QuizReviewItem
                    key={idx}
                    question={q}
                    questionIndex={idx}
                    studentAnswer={studentAns}
                    showCorrectAnswer={true}
                    showScore={true}
                    earnedPoints={viewingQuizSub.questionScores?.[idx]}
                    isTeacher={true}
                  />
                );
              })}
            </div>
          </div>

          <div className="p-4 sm:p-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-850">
            <button
              type="button"
              onClick={handleEditScore}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95"
            >
              <Award className="h-4 w-4" />
              <span>
                ปรับปรุงคะแนนชุดนี้ ({(viewingQuizSub.score ?? 0).toFixed(2)}/{maxPoints} คะแนน)
              </span>
            </button>
            <button
              type="button"
              onClick={() => setViewingQuizSub(null)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
            >
              ปิดหน้าต่าง
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

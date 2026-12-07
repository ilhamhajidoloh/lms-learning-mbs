"use client";

import React from "react";
import { useUser, type Assignment, type StudentSubmission } from "../../context/UserContext";
import { QuizReviewItem } from "../../student/_components/QuizReviewItem";
import Swal from "sweetalert2";
import { btn } from "../../components/ledger";
import { LedgerModal } from "../../components/LedgerModal";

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
      confirmButtonColor: "#1f6b45",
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

  const scoreText =
    viewingQuizSub.score !== undefined && viewingQuizSub.score !== null ? viewingQuizSub.score.toFixed(2) : "–";

  return (
    <LedgerModal
      title={`ผลการตรวจข้อสอบ: ${viewingQuizSub.studentName}`}
      subtitle={`${activeAssignment.title} · ได้ ${scoreText} / ${maxPoints} คะแนน`}
      maxWidth="max-w-3xl"
      onClose={() => setViewingQuizSub(null)}
      footer={
        <>
          <button type="button" onClick={() => setViewingQuizSub(null)} className={btn.base} style={btn.ghost}>
            ปิดหน้าต่าง
          </button>
          <button type="button" onClick={handleEditScore} className={btn.base} style={btn.primary}>
            ปรับคะแนนชุดนี้ ({(viewingQuizSub.score ?? 0).toFixed(2)}/{maxPoints})
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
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
              teacherComment={viewingQuizSub.questionComments?.[idx]}
            />
          );
        })}
      </div>
    </LedgerModal>
  );
}

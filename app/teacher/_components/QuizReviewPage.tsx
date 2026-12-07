"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import LoadingScreen from "../../components/LoadingScreen";
import { QuizReviewItem } from "../../student/_components/QuizReviewItem";
import { useUser, type QuizQuestion } from "../../context/UserContext";
import { calculateQuestionScore, type QuizAnswer } from "@/lib/quizScoring";
import { QuizFocusShell } from "../../components/QuizFocusShell";
import { closeOrRedirectQuizTab, notifyQuizTabSaved } from "../../lib/quizTabSync";
import { lg, panelStyle, btn, inputClass, inputStyle } from "../../components/ledger";
import { textareaClass } from "../../components/LedgerModal";
import { toast } from "@/lib/swal";

export function QuizReviewPage({ submissionId }: { submissionId: string }) {
  const router = useRouter();
  const {
    role,
    isAuthenticated,
    loadingData,
    assignments,
    submissions,
    gradeSubmission,
  } = useUser();
  const [questionScoreOverrides, setQuestionScoreOverrides] = useState<Record<string, Record<number, number>>>({});
  const [questionCommentOverrides, setQuestionCommentOverrides] = useState<Record<string, Record<number, string>>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  const submission = submissions.find((item) => item.id === submissionId);
  const assignment = submission ? assignments.find((item) => item.id === submission.assignmentId) : undefined;
  const questions = useMemo(() => assignment?.questions ?? [], [assignment]);

  useEffect(() => {
    if (!loadingData && (!isAuthenticated || role !== "teacher")) {
      router.replace("/login");
    }
  }, [isAuthenticated, loadingData, role, router]);

  const questionScores = useMemo(() => {
    if (!submission || questions.length === 0) return [];

    const autoScores = questions.map((question, index) => {
      const answer = Array.isArray(submission.answers)
        ? submission.answers[index]
        : (submission.answers as Record<number, QuizAnswer> | undefined)?.[index];
      return calculateQuestionScore(question, answer).score;
    });

    const savedScores =
      submission.questionScores &&
      Array.isArray(submission.questionScores) &&
      submission.questionScores.length === questions.length
        ? submission.questionScores
        : autoScores;
    const overrides = questionScoreOverrides[submission.id] ?? {};

    return savedScores.map((score, index) => overrides[index] ?? score);
  }, [questionScoreOverrides, questions, submission]);

  const totalScore = useMemo(() => {
    if (
      submission &&
      (!submission.questionScores || !Array.isArray(submission.questionScores) || submission.questionScores.length === 0)
    ) {
      if (submission.score !== undefined && submission.score !== null && Number.isFinite(submission.score)) {
        return submission.score;
      }
    }
    return questionScores.reduce((sum, score) => sum + (Number.isFinite(score) ? score : 0), 0);
  }, [questionScores, submission]);

  const updateQuestionScore = (index: number, rawValue: string) => {
    if (!submission) return;
    const maximum = Number(questions[index]?.points ?? 1);
    const nextScore = rawValue === "" ? 0 : Number(rawValue);
    const score = Math.min(maximum, Math.max(0, Number.isFinite(nextScore) ? nextScore : 0));
    setQuestionScoreOverrides((current) => ({
      ...current,
      [submission.id]: {
        ...current[submission.id],
        [index]: score,
      },
    }));
  };

  const questionComments = useMemo(() => {
    if (!submission || questions.length === 0) return [];
    const saved =
      submission.questionComments &&
      Array.isArray(submission.questionComments) &&
      submission.questionComments.length === questions.length
        ? submission.questionComments
        : questions.map(() => "");
    const overrides = questionCommentOverrides[submission.id] ?? {};
    return saved.map((comment, index) => overrides[index] ?? comment);
  }, [questionCommentOverrides, questions, submission]);

  const updateQuestionComment = (index: number, value: string) => {
    if (!submission) return;
    setQuestionCommentOverrides((current) => ({
      ...current,
      [submission.id]: {
        ...current[submission.id],
        [index]: value,
      },
    }));
  };

  const saveScores = async () => {
    if (!submission || questionScores.length !== questions.length) return;
    setIsSaving(true);
    const result = await gradeSubmission(submission.id, totalScore, questionScores, questionComments);
    setIsSaving(false);
    if (result.success) {
      notifyQuizTabSaved();
      toast.success("บันทึกคะแนนและคอมเมนต์เรียบร้อยแล้ว!");
      closeOrRedirectQuizTab("/teacher", router);
    }
  };

  if (loadingData) return <LoadingScreen />;
  if (!isAuthenticated || role !== "teacher") return null;

  if (!submission || !assignment || submission.type !== "quiz" || questions.length === 0) {
    return (
      <main className="ledger-page grid min-h-screen place-items-center px-4">
        <div className="flex max-w-md flex-col items-center gap-4 text-center">
          <h1 className="m-0 text-xl font-medium">ไม่พบแบบทดสอบที่ต้องการตรวจ</h1>
          <button type="button" onClick={() => router.push("/teacher")} className={btn.base} style={btn.primary}>
            กลับหน้าผู้สอน
          </button>
        </div>
      </main>
    );
  }

  const questionIndex = Math.min(currentQuestionIndex, questions.length - 1);
  const question = questions[questionIndex];
  const studentAnswer = Array.isArray(submission.answers)
    ? submission.answers[questionIndex]
    : submission.answers?.[questionIndex];
  const maximum = Number(question.points ?? 1);

  const closeTab = () => {
    closeOrRedirectQuizTab("/teacher", router);
  };

  return (
    <QuizFocusShell
      subtitle={`ตรวจข้อสอบ · ${assignment.title}`}
      onCloseTab={closeTab}
    >
      <div className="space-y-5 text-left">

        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div>
            <div className="num text-[13px]" style={{ color: lg.muted }}>
              ตรวจคำตอบรายข้อ · {submission.studentName}
            </div>
            <h1 className="m-0 mt-1 text-2xl font-medium">{assignment.title}</h1>
          </div>
          <div className="text-right">
            <div className="text-[13px]" style={{ color: lg.muted }}>
              คะแนนรวมปัจจุบัน
            </div>
            <div className="num text-3xl font-medium leading-tight">
              {totalScore.toFixed(2)}
              <span className="text-lg" style={{ color: lg.muted }}>
                {" "}
                / {assignment.points}
              </span>
            </div>
          </div>
        </div>

        {/* Question pagination */}
        <nav aria-label="เลือกข้อ" className="flex flex-wrap items-center justify-between gap-3 px-4 py-3" style={panelStyle}>
          <span className="num text-[13px]" style={{ color: lg.ink2 }}>
            ข้อที่ {questionIndex + 1} จาก {questions.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentQuestionIndex((index) => Math.max(0, index - 1))}
              disabled={questionIndex === 0}
              className={btn.base}
              style={btn.ghost}
            >
              ← ก่อนหน้า
            </button>
            <button
              type="button"
              onClick={() => setCurrentQuestionIndex((index) => Math.min(questions.length - 1, index + 1))}
              disabled={questionIndex === questions.length - 1}
              className={btn.base}
              style={btn.ghost}
            >
              ถัดไป →
            </button>
          </div>
        </nav>

        <section key={questionIndex} aria-label={`ข้อที่ ${questionIndex + 1}`} className="flex flex-col gap-5 p-6" style={panelStyle}>
          <QuizReviewItem
            question={question}
            questionIndex={questionIndex}
            studentAnswer={studentAnswer}
            showCorrectAnswer={true}
            showScore={true}
            earnedPoints={questionScores[questionIndex]}
            isTeacher={true}
          />

          <div
            className="flex flex-wrap items-center justify-between gap-4 px-4 py-3"
            style={{ backgroundColor: lg.track, border: `1px solid ${lg.line}`, borderRadius: 4 }}
          >
            <label htmlFor={`question-score-${questionIndex}`} className="text-[15px]">
              คะแนนข้อที่ {questionIndex + 1}{" "}
              <span className="num text-[13px]" style={{ color: lg.muted }}>
                เต็ม {maximum}
              </span>
            </label>
            <input
              id={`question-score-${questionIndex}`}
              type="number"
              min="0"
              max={maximum}
              step="0.01"
              value={questionScores[questionIndex] ?? 0}
              onChange={(event) => updateQuestionScore(questionIndex, event.target.value)}
              className={`${inputClass} num !w-28 text-right`}
              style={inputStyle}
            />
          </div>

          <div
            className="flex flex-col gap-2 px-4 py-3"
            style={{ backgroundColor: lg.ground, border: `1px solid ${lg.line}`, borderRadius: 4 }}
          >
            <label htmlFor={`question-comment-${questionIndex}`} className="text-[14px]" style={{ color: lg.ink }}>
              ความคิดเห็นถึงนักเรียน (ข้อที่ {questionIndex + 1})
              <span className="num ml-2 text-xs" style={{ color: lg.muted }}>
                ไม่บังคับ
              </span>
            </label>
            <textarea
              id={`question-comment-${questionIndex}`}
              rows={2}
              maxLength={1000}
              value={questionComments[questionIndex] ?? ""}
              onChange={(event) => updateQuestionComment(questionIndex, event.target.value)}
              placeholder="เขียนคำแนะนำหรือข้อสังเกตเพิ่มเติมสำหรับคำตอบข้อนี้…"
              className={textareaClass}
              style={inputStyle}
            />
          </div>
        </section>

        <div
          className="sticky bottom-4 flex justify-end px-4 py-3"
          style={{ ...panelStyle, boxShadow: `0 -1px 0 ${lg.line}` }}
        >
          <button
            type="button"
            onClick={saveScores}
            disabled={isSaving || questionScores.length !== questions.length}
            className={btn.base}
            style={btn.primary}
          >
            {isSaving ? "กำลังบันทึก…" : `บันทึกคะแนนและคอมเมนต์ (${totalScore.toFixed(2)} / ${assignment.points})`}
          </button>
        </div>
      </div>
    </QuizFocusShell>
  );
}

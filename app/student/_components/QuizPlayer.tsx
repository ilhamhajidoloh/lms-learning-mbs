"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Swal from "sweetalert2";
import { useUser, type Assignment, type QuizQuestion, type StudentSubmission } from "../../context/UserContext";
import { formatThaiDateTime } from "../../lib/date";
import { QuizQuestionRenderer } from "./QuizQuestionRenderer";
import { QuizReviewItem } from "./QuizReviewItem";
import { calculateQuestionScore } from "@/lib/quizScoring";
import { toast } from "@/lib/swal";
import { lg, panelStyle, btn } from "../../components/ledger";

interface QuizPlayerProps {
  activeTask: Assignment;
  sub: StudentSubmission | undefined;
  currentQuizQuestionIndex: number;
  setCurrentQuizQuestionIndex: React.Dispatch<React.SetStateAction<number>>;
  quizAnswers: Record<number, number | number[] | string | Record<number, number>>;
  setQuizAnswers: React.Dispatch<React.SetStateAction<Record<number, number | number[] | string | Record<number, number>>>>;
  setSelectedAssignmentId: React.Dispatch<React.SetStateAction<string | null>>;
  onQuizSubmitted?: () => void;
  addSubmission: (submission: StudentSubmission) => Promise<{ success: boolean; error?: string }> | void;
  currentUserId: string | null;
  displayName: string;
  activeLessonId?: string | null;
}

function isQuestionAnswered(question: QuizQuestion, answer: unknown): boolean {
  if (answer === undefined || answer === null || answer === -1) return false;
  if (typeof answer === "string") return answer.trim().length > 0;
  if (question.questionType === "matching") {
    return typeof answer === "object" && !Array.isArray(answer) && Object.keys(answer).length === question.matchingPairs?.length;
  }
  return true;
}

function formatCountdown(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function getAutomaticQuestionScore(
  question: QuizQuestion,
  answer: number | number[] | string | Record<number, number> | undefined,
): number | undefined {
  const type = question.questionType || "multiple_choice";
  if (type === "essay" || (type === "fill_blank" && !question.correctAnswer?.trim())) {
    return undefined;
  }
  return calculateQuestionScore(question, answer).score;
}

interface SheetCell {
  answered?: boolean;
  required?: boolean;
  /** Marked-paper result for review: glyph + colour. */
  mark?: { glyph: string; color: string; label: string };
}

/** The answer sheet: one numbered box per question, shaded once answered (or marked, in review). */
function AnswerSheet({ cells, activeIndex, onSelect, caption }: {
  cells: SheetCell[];
  activeIndex: number;
  onSelect: (index: number) => void;
  caption: string;
}) {
  return (
    <nav aria-label="กระดาษคำตอบ" className="px-5 py-4" style={panelStyle}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="num m-0 text-xs" style={{ color: lg.muted }}>กระดาษคำตอบ</p>
        <p className="num m-0 text-xs" style={{ color: lg.muted }}>{caption}</p>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {cells.map((cell, idx) => {
          const active = idx === activeIndex;
          const shaded = !!cell.answered && !cell.mark;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelect(idx)}
              aria-current={active ? "step" : undefined}
              aria-label={`ข้อ ${idx + 1}${cell.mark ? ` ${cell.mark.label}` : cell.answered ? " ตอบแล้ว" : " ยังไม่ตอบ"}${cell.required ? " (ต้องตอบ)" : ""}`}
              className="num inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1 px-1.5 text-[13px]"
              style={{
                border: `1.5px solid ${cell.mark ? cell.mark.color : shaded ? lg.ink : lg.line}`,
                backgroundColor: shaded ? lg.ink : "transparent",
                color: shaded ? lg.onInk : cell.mark ? cell.mark.color : lg.ink2,
                borderRadius: 4,
                outline: active ? `2px solid ${lg.accent}` : undefined,
                outlineOffset: active ? 1 : undefined,
                fontWeight: active ? 600 : 400,
              }}
            >
              {idx + 1}
              {cell.mark ? <span aria-hidden="true">{cell.mark.glyph}</span> : cell.required && !cell.answered ? <span aria-hidden="true">*</span> : null}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function Notice({ title, children, action }: { title: string; children?: React.ReactNode; action: React.ReactNode }) {
  return (
    <section className="lg-enter mx-auto max-w-xl space-y-3 px-6 py-8" style={panelStyle}>
      <h3 className="m-0 text-lg font-medium leading-snug">{title}</h3>
      {children && <p className="m-0 text-[13px]" style={{ color: lg.muted }}>{children}</p>}
      <div>{action}</div>
    </section>
  );
}

export function QuizPlayer({
  activeTask,
  sub,
  currentQuizQuestionIndex,
  setCurrentQuizQuestionIndex,
  quizAnswers,
  setQuizAnswers,
  setSelectedAssignmentId,
  onQuizSubmitted,
  addSubmission,
  currentUserId,
  displayName,
  activeLessonId,
}: QuizPlayerProps) {
  const { toggleLessonComplete } = useUser();
  const [nowMs] = React.useState(() => Date.now());
  const quizReviewMode = activeTask.quizReviewMode ?? "full";
  const showScores = activeTask.showScores !== false;
  const questions = useMemo(() => activeTask.questions ?? [], [activeTask.questions]);
  const timeLimitSeconds = Math.max(0, Number(activeTask.timeLimit ?? 0) * 60);
  const isTimedQuiz = timeLimitSeconds > 0;
  const [timerDeadline] = useState(() => Date.now() + timeLimitSeconds * 1000);
  const [remainingSeconds, setRemainingSeconds] = useState(timeLimitSeconds);
  const autoSubmissionStarted = useRef(false);

  const handleBackWithConfirm = async () => {
    const answeredCount = Object.keys(quizAnswers).length;
    if (answeredCount > 0 && !sub) {
      const res = await Swal.fire({
        title: "ออกจากแบบทดสอบ?",
        text: `คุณได้ตอบไปแล้ว ${answeredCount} ข้อ หากออกตอนนี้คำตอบจะไม่ถูกส่ง คุณแน่ใจหรือไม่?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "ออกจากแบบทดสอบ",
        cancelButtonText: "ทำต่อ",
        confirmButtonColor: "#9b3b2f",
      });
      if (!res.isConfirmed) return;
    }
    setQuizAnswers({});
    setSelectedAssignmentId(null);
  };

  const submitQuiz = useCallback(async (timedOut = false) => {
    let finalScore = 0;
    let hasManualGraded = false;
    const questionScoresList: number[] = [];

    questions.forEach((question, index) => {
      const qType = question.questionType || "multiple_choice";
      if (qType === "essay" || (qType === "fill_blank" && !question.correctAnswer?.trim())) {
        hasManualGraded = true;
      }
      const answer = quizAnswers[index];
      const result = calculateQuestionScore(question, answer);
      questionScoresList.push(result.score);
      finalScore += result.score;
    });

    const submissionAnswers = questions.map((_, index) => quizAnswers[index] !== undefined ? quizAnswers[index] : -1);
    const res = await addSubmission({
      id: Math.random().toString(),
      studentId: currentUserId || "",
      studentName: displayName,
      assignmentId: activeTask.id,
      type: "quiz",
      score: finalScore,
      questionScores: questionScoresList,
      answers: submissionAnswers,
      submittedAt: Date.now(),
    });
    if (res && !res.success) return;

    const targetLessonId = activeTask.lessonId || activeLessonId;
    if (targetLessonId) {
      await toggleLessonComplete(targetLessonId, true);
    }

    setQuizAnswers({});

    if (timedOut) {
      await Swal.fire({
        icon: "info",
        title: "หมดเวลาทำแบบทดสอบ",
        text: "ระบบส่งคำตอบที่ทำไว้ให้โดยอัตโนมัติแล้ว",
        confirmButtonColor: "#1f6b45",
      });
    } else if (hasManualGraded) {
      await Swal.fire({
        icon: "info",
        title: "ส่งแบบทดสอบเรียบร้อยแล้ว",
        text: "ระบบบันทึกคำตอบแล้ว โดยข้ออัตนัยจะได้รับการตรวจจากผู้สอนต่อไป",
        confirmButtonColor: "#1f6b45",
      });
    }

    if (onQuizSubmitted) {
      onQuizSubmitted();
    } else {
      setSelectedAssignmentId(null);
    }
  }, [activeLessonId, activeTask.id, activeTask.lessonId, addSubmission, currentUserId, displayName, onQuizSubmitted, questions, quizAnswers, setQuizAnswers, setSelectedAssignmentId, toggleLessonComplete]);

  useEffect(() => {
    if (!isTimedQuiz || sub) return;

    const interval = window.setInterval(() => {
      setRemainingSeconds(Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000)));
    }, 250);

    return () => window.clearInterval(interval);
  }, [isTimedQuiz, sub, timerDeadline]);

  useEffect(() => {
    if (!isTimedQuiz || sub || remainingSeconds > 0 || autoSubmissionStarted.current) return;

    autoSubmissionStarted.current = true;
    void submitQuiz(true);
  }, [isTimedQuiz, remainingSeconds, sub, submitQuiz]);

  const backButton = (label: string) => (
    <button type="button" onClick={() => setSelectedAssignmentId(null)} className={btn.base} style={btn.ghost}>
      {label}
    </button>
  );

  if (sub) {
    // QUIZ REVIEW (SUBMITTED)
    if (quizReviewMode === "none") {
      return (
        <Notice
          title="ผู้สอนไม่เปิดให้ดูผลแบบทดสอบชุดนี้"
          action={backButton("กลับไปยังบทเรียน")}
        >
          ระบบบันทึกคำตอบของคุณเรียบร้อยแล้ว
        </Notice>
      );
    }

    const totalPts = activeTask.points;
    const scoreGot = sub.score !== undefined && sub.score !== null ? sub.score : 0;
    const isPassing = scoreGot >= (totalPts * 0.5);
    const scorePercent = totalPts > 0 ? (scoreGot / totalPts) * 100 : 0;
    const reviewQuestions = activeTask.questions ?? [];
    const reviewQuestionIndex = Math.min(
      currentQuizQuestionIndex,
      Math.max(0, reviewQuestions.length - 1),
    );
    const reviewQuestion = reviewQuestions[reviewQuestionIndex];
    const answerAt = (index: number) => Array.isArray(sub.answers)
      ? sub.answers[index]
      : (sub.answers as Record<number, number | string | Record<number, number>> | undefined)?.[index];
    const reviewStudentAnswer = reviewQuestion ? answerAt(reviewQuestionIndex) : undefined;
    // For student review: prefer saved question_scores from teacher grading
    // If not available, try automatic scoring, but accept undefined for manual-graded questions
    const savedQuestionScore = sub.questionScores?.[reviewQuestionIndex];
    let reviewQuestionScore: number | undefined;

    if (typeof savedQuestionScore === "number" && Number.isFinite(savedQuestionScore)) {
      // Use teacher's graded score if available
      reviewQuestionScore = Number(savedQuestionScore);
    } else if (reviewQuestion) {
      // Try automatic scoring only if the question supports it
      reviewQuestionScore = getAutomaticQuestionScore(reviewQuestion, reviewStudentAnswer);
    } else {
      reviewQuestionScore = undefined;
    }

    // Marked answer sheet: same rule as the question card, so the two never disagree.
    const reviewCells: SheetCell[] = reviewQuestions.map((question, index) => {
      const answer = answerAt(index);
      const answered = isQuestionAnswered(question, answer);
      if (quizReviewMode !== "full") return { answered };
      const saved = sub.questionScores?.[index];
      const manual = typeof saved === "number" && Number.isFinite(saved);
      const result = calculateQuestionScore(question, answer);
      const earned = manual ? Number(saved) : result.score;
      const pts = question.points !== undefined ? question.points : 1;
      const graded = manual || result.isCorrect !== null;
      if (!graded) return { answered, mark: { glyph: "·", color: lg.muted, label: "รอตรวจ" } };
      const correct = result.isCorrect !== null ? result.isCorrect : earned >= pts;
      const partial = result.isPartial || (manual && earned > 0 && earned < pts);
      return {
        answered,
        mark: correct
          ? { glyph: "✓", color: lg.accent, label: "ถูกต้อง" }
          : partial
            ? { glyph: "◐", color: lg.ink2, label: "ได้คะแนนบางส่วน" }
            : { glyph: "✗", color: lg.danger, label: "ไม่ถูกต้อง" },
      };
    });

    return (
      <div className="lg-enter mx-auto flex max-w-3xl flex-col gap-5 pb-16 text-left">
        <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-6 py-5" style={panelStyle}>
          <div className="min-w-0 flex-1 basis-64">
            <button
              type="button"
              onClick={() => setSelectedAssignmentId(null)}
              className="num cursor-pointer text-xs hover:underline"
              style={{ color: lg.accent }}
            >
              ← กลับสู่บทเรียน
            </button>
            <p className="num m-0 mt-3 text-xs" style={{ color: lg.muted }}>
              {quizReviewMode === "answers_only" ? "คำตอบของคุณ" : "ผลคะแนนและเฉลย"} · ส่งเมื่อ {formatThaiDateTime(sub.submittedAt)}
            </p>
            <h2 className="m-0 mt-1 text-xl font-medium leading-snug">{activeTask.title}</h2>
          </div>
          {showScores && (
            <div className="text-right" aria-label="คะแนนที่ได้">
              <p className="num m-0 text-3xl font-medium" style={{ color: isPassing ? lg.accent : lg.ink }}>
                {scoreGot.toFixed(2)}
                <span className="text-lg" style={{ color: lg.muted }}> / {totalPts}</span>
              </p>
              <p className="num m-0 mt-0.5 text-xs" style={{ color: lg.muted }}>{scorePercent.toFixed(1)}%</p>
            </div>
          )}
        </header>

        {reviewQuestion && (
          <>
            <AnswerSheet
              cells={reviewCells}
              activeIndex={reviewQuestionIndex}
              onSelect={setCurrentQuizQuestionIndex}
              caption={quizReviewMode === "full" ? "✓ ถูก  ✗ ผิด  ◐ บางส่วน  · รอตรวจ" : `${reviewQuestions.length} ข้อ`}
            />
            <div className="flex items-center justify-between gap-3">
              <span className="num text-xs" style={{ color: lg.muted }}>
                ข้อที่ {reviewQuestionIndex + 1} จาก {reviewQuestions.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentQuizQuestionIndex(Math.max(0, reviewQuestionIndex - 1))}
                  disabled={reviewQuestionIndex === 0}
                  aria-label="ข้อก่อนหน้า"
                  className={btn.base}
                  style={btn.ghost}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentQuizQuestionIndex(Math.min(reviewQuestions.length - 1, reviewQuestionIndex + 1))}
                  disabled={reviewQuestionIndex === reviewQuestions.length - 1}
                  aria-label="ข้อถัดไป"
                  className={btn.base}
                  style={btn.ghost}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <QuizReviewItem
              key={reviewQuestionIndex}
              question={reviewQuestion}
              questionIndex={reviewQuestionIndex}
              studentAnswer={reviewStudentAnswer}
              showCorrectAnswer={quizReviewMode === "full"}
              showScore={showScores}
              earnedPoints={reviewQuestionScore}
              teacherComment={sub.questionComments?.[reviewQuestionIndex]}
            />
          </>
        )}
      </div>
    );
  }

  // ACTIVE INTERACTIVE QUIZ
  const openAtMs = activeTask.openAt ? new Date(activeTask.openAt).getTime() : null;
  const closeAtMs = activeTask.closeAt ? new Date(activeTask.closeAt).getTime() : null;
  const notOpenYet = openAtMs !== null && nowMs < openAtMs;
  const alreadyClosed = closeAtMs !== null && nowMs > closeAtMs;
  const isOpen = activeTask.isOpen !== false && !notOpenYet && !alreadyClosed;

  if (!isOpen) {
    return (
      <Notice
        title={
          notOpenYet
            ? `แบบทดสอบนี้จะเปิดให้ทำในวันที่ ${formatThaiDateTime(activeTask.openAt)}`
            : alreadyClosed
              ? `แบบทดสอบนี้หมดเวลาทำแล้ว (ปิดรับส่งเมื่อ ${formatThaiDateTime(activeTask.closeAt)})`
              : "แบบทดสอบนี้ปิดรับการส่งแล้ว"
        }
        action={backButton("กลับไปยังบทเรียน")}
      />
    );
  }

  const q = questions[currentQuizQuestionIndex];
  if (!q) {
    return <Notice title="ไม่มีคำถามในชุดแบบทดสอบนี้" action={backButton("กลับไปยังบทเรียน")} />;
  }

  const totalQuestions = questions.length;
  const answeredCount = questions.filter((question, index) => isQuestionAnswered(question, quizAnswers[index])).length;
  const unansweredRequiredIndexes = questions
    .map((question, index) => ({ question, index }))
    .filter(({ question, index }) => question.required !== false && !isQuestionAnswered(question, quizAnswers[index]))
    .map(({ index }) => index);
  const allRequiredAnswered = unansweredRequiredIndexes.length === 0;

  const handleManualSubmit = async () => {
    if (!allRequiredAnswered) {
      toast.warning(`กรุณาตอบข้อบังคับให้ครบ: ข้อ ${unansweredRequiredIndexes.map((index) => index + 1).join(", ")}`);
      return;
    }

    const confirmed = await Swal.fire({
      title: "ยืนยันการส่งคำตอบ",
      text: `ตอบแล้ว ${answeredCount}/${totalQuestions} ข้อ ยืนยันที่จะส่งข้อสอบใช่หรือไม่?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "ยืนยันส่งข้อสอบ",
      cancelButtonText: "ตรวจสอบอีกครั้ง",
      confirmButtonColor: "#1f6b45",
    });

    if (confirmed.isConfirmed) {
      await submitQuiz();
    }
  };

  const sheetCells: SheetCell[] = questions.map((question, index) => ({
    answered: isQuestionAnswered(question, quizAnswers[index]),
    required: question.required !== false,
  }));
  const timeIsShort = remainingSeconds <= 60;

  return (
    <div className="lg-enter mx-auto flex max-w-3xl flex-col gap-5 pb-16 text-left">
      {/* Paper header: title, where you are, the clock */}
      <header
        className="z-30 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-4 md:sticky md:top-[65px]"
        style={panelStyle}
      >
        <div className="min-w-0 flex-1 basis-60">
          <button
            type="button"
            onClick={handleBackWithConfirm}
            className="num cursor-pointer text-xs hover:underline"
            style={{ color: lg.accent }}
          >
            ← ออกจากแบบทดสอบ
          </button>
          <h2 className="m-0 mt-1 truncate text-lg font-medium">{activeTask.title}</h2>
          <p className="num m-0 text-xs" style={{ color: lg.muted }}>
            ข้อ {currentQuizQuestionIndex + 1} / {totalQuestions} · เต็ม {activeTask.points} คะแนน
          </p>
        </div>
        {isTimedQuiz && (
          <div className="text-right">
            <p className="num m-0 text-xs" style={{ color: lg.muted }}>เหลือเวลา</p>
            <p
              className="num m-0 text-2xl font-medium"
              style={{ color: timeIsShort ? lg.danger : lg.ink }}
              role="timer"
            >
              {formatCountdown(remainingSeconds)}
            </p>
          </div>
        )}
      </header>

      <AnswerSheet
        cells={sheetCells}
        activeIndex={currentQuizQuestionIndex}
        onSelect={setCurrentQuizQuestionIndex}
        caption={`ตอบแล้ว ${answeredCount}/${totalQuestions} · * ต้องตอบ`}
      />

      {/* The question */}
      <section key={currentQuizQuestionIndex} className="lg-enter" style={panelStyle} aria-label={`ข้อ ${currentQuizQuestionIndex + 1}`}>
        <div
          className="flex flex-wrap items-center justify-between gap-3 px-6 py-3"
          style={{ borderBottom: `1px solid ${lg.ink}` }}
        >
          <div className="flex items-baseline gap-3">
            <span className="num text-[13px] font-semibold" style={{ color: lg.accent }}>
              ข้อ {String(currentQuizQuestionIndex + 1).padStart(2, "0")}
            </span>
            {q.required !== false && <span className="num text-xs" style={{ color: lg.muted }}>ต้องตอบ</span>}
          </div>
          <span className="num text-[13px]" style={{ color: lg.ink2 }}>{q.points !== undefined ? q.points : 1} คะแนน</span>
        </div>
        <div className="space-y-6 px-6 py-6">
          <h3 className="m-0 text-xl font-normal leading-relaxed" style={{ color: lg.ink }}>
            {q.question}
          </h3>
          <QuizQuestionRenderer
            question={q}
            questionIndex={currentQuizQuestionIndex}
            userAnswer={quizAnswers[currentQuizQuestionIndex]}
            onAnswerChange={(answer) => {
              setQuizAnswers(prev => ({
                ...prev,
                [currentQuizQuestionIndex]: answer,
              }));
            }}
          />
        </div>
      </section>

      {/* Move / hand in */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentQuizQuestionIndex(prev => Math.max(0, prev - 1))}
            disabled={currentQuizQuestionIndex === 0}
            className={btn.base}
            style={btn.ghost}
          >
            <ChevronLeft className="h-4 w-4" /> ข้อก่อนหน้า
          </button>
          {currentQuizQuestionIndex < totalQuestions - 1 && (
            <button
              type="button"
              onClick={() => setCurrentQuizQuestionIndex(prev => Math.min(totalQuestions - 1, prev + 1))}
              className={btn.base}
              style={btn.ink}
            >
              ข้อถัดไป <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          {!allRequiredAnswered && (
            <span className="num text-xs" style={{ color: lg.muted }}>
              ต้องตอบอีก {unansweredRequiredIndexes.length} ข้อ
            </span>
          )}
          <button
            type="button"
            onClick={handleManualSubmit}
            className={btn.base}
            style={allRequiredAnswered ? btn.primary : btn.ghost}
          >
            ส่งข้อสอบ
          </button>
        </div>
      </div>
    </div>
  );
}

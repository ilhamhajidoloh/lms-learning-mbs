"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Award, ChevronLeft, ChevronRight, Save, CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import LoadingScreen from "../../components/LoadingScreen";
import { QuizReviewItem } from "../../student/_components/QuizReviewItem";
import { useUser, type QuizQuestion } from "../../context/UserContext";
import { calculateQuestionScore, type QuizAnswer } from "@/lib/quizScoring";
import { TeacherHeader } from "./TeacherHeader";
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
    displayName,
    logout,
    darkMode,
    toggleDarkMode,
  } = useUser();
  const [questionScoreOverrides, setQuestionScoreOverrides] = useState<Record<string, Record<number, number>>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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

  const saveScores = async () => {
    if (!submission || questionScores.length !== questions.length) return;
    setIsSaving(true);
    const result = await gradeSubmission(submission.id, totalScore, questionScores);
    setIsSaving(false);
    if (result.success) {
      toast.success("บันทึกคะแนนรวมเรียบร้อยแล้ว!");
      router.refresh();
    }
  };

  if (loadingData) return <LoadingScreen />;
  if (!isAuthenticated || role !== "teacher") return null;

  if (!submission || !assignment || submission.type !== "quiz" || questions.length === 0) {
    return (
      <main className="min-h-screen grid place-items-center px-4 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-xl font-bold">ไม่พบแบบทดสอบที่ต้องการตรวจ</h1>
          <button
            onClick={() => router.push("/teacher")}
            className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white text-sm font-bold cursor-pointer"
          >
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

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/60 dark:bg-slate-950 text-slate-900 dark:text-white">
      <TeacherHeader
        tab="courses"
        setTab={() => router.push("/teacher")}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        displayName={displayName}
        logout={logout}
        router={router}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Top Breadcrumb & Score Overview */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-600 transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>กลับไปหน้ารายการส่งงาน</span>
            </button>
            <div>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">
                ตรวจคำตอบรายข้อ
              </span>
              <h1 className="text-2xl font-black mt-1 text-slate-900 dark:text-white">
                {assignment.title}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                นักเรียน: <span className="font-bold text-slate-900 dark:text-white">{submission.studentName}</span>
              </p>
            </div>
          </div>

          <div className="p-4 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 text-right min-w-44 shadow-xs">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              คะแนนรวมปัจจุบัน
            </p>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {totalScore.toFixed(2)}{" "}
              <span className="text-xs font-normal text-slate-400">/ {assignment.points} คะแนน</span>
            </p>
          </div>
        </div>

        {/* Stepper / Question Pagination */}
        <div className="flex items-center justify-between p-4 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
              ข้อที่ {questionIndex + 1} จาก {questions.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentQuestionIndex((index) => Math.max(0, index - 1))}
              disabled={questionIndex === 0}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" /> ก่อนหน้า
            </button>
            <button
              type="button"
              onClick={() => setCurrentQuestionIndex((index) => Math.min(questions.length - 1, index + 1))}
              disabled={questionIndex === questions.length - 1}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold disabled:opacity-30 cursor-pointer"
            >
              ถัดไป <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Question Review Display */}
        <section
          key={questionIndex}
          className="p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs space-y-5"
        >
          <QuizReviewItem
            question={question}
            questionIndex={questionIndex}
            studentAnswer={studentAnswer}
            showCorrectAnswer={true}
            showScore={true}
            earnedPoints={questionScores[questionIndex]}
            isTeacher={true}
          />

          {/* Teacher Score Adjustment Bar */}
          <div className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
            <label htmlFor={`question-score-${questionIndex}`} className="text-xs font-bold text-slate-700 dark:text-slate-300">
              คะแนนสำหรับข้อที่ {questionIndex + 1} (เต็ม {maximum} คะแนน)
            </label>
            <div className="flex items-center gap-2">
              <input
                id={`question-score-${questionIndex}`}
                type="number"
                min="0"
                max={maximum}
                step="0.01"
                value={questionScores[questionIndex] ?? 0}
                onChange={(event) => updateQuestionScore(questionIndex, event.target.value)}
                className="w-24 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-1.5 text-right text-xs font-black focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span className="text-xs font-semibold text-slate-500">คะแนน</span>
            </div>
          </div>
        </section>

        {/* Sticky Bottom Save Bar */}
        <div className="sticky bottom-6 flex justify-end p-4 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xl">
          <button
            type="button"
            onClick={saveScores}
            disabled={isSaving || questionScores.length !== questions.length}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>
              {isSaving
                ? "กำลังบันทึก..."
                : `บันทึกคะแนนรวม (${totalScore.toFixed(2)} / ${assignment.points} คะแนน)`}
            </span>
          </button>
        </div>
      </main>

      <footer className="py-6 mt-12 border-t border-slate-200/60 dark:border-slate-800/60 text-center text-xs text-slate-400">
        <p>© 2026 Math by Seng — Teacher Workspace Console</p>
      </footer>
    </div>
  );
}

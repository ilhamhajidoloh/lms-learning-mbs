"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useUser, type StudentSubmission } from "../../../context/UserContext";
import LoadingScreen from "../../../components/LoadingScreen";
import { QuizFocusShell } from "../../../components/QuizFocusShell";
import { QuizPlayer } from "../../_components/QuizPlayer";
import { closeOrRedirectQuizTab, notifyQuizTabSaved } from "../../../lib/quizTabSync";
import { lg, panelStyle, btn } from "../../../components/ledger";

function StudentQuizInner() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    isAuthenticated,
    loadingData,
    role,
    assignments,
    submissions,
    addSubmission,
    currentUserId,
    displayName,
  } = useUser();

  const [currentQuizQuestionIndex, setCurrentQuizQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<
    Record<number, number | number[] | string | Record<number, number>>
  >({});

  const quizId = params?.id ?? "";
  const isRetake = searchParams.get("retake") === "1";

  useEffect(() => {
    if (loadingData) return;
    if (!isAuthenticated) router.push("/login");
    else if (role !== "student") router.push("/");
  }, [isAuthenticated, loadingData, role, router]);

  if (loadingData) return <LoadingScreen />;
  if (!isAuthenticated || role !== "student") return null;

  const activeTask = assignments.find((a) => a.id === quizId && a.type === "quiz");

  const closeTab = () => {
    closeOrRedirectQuizTab("/student", router);
  };

  const handleSubmitted = () => {
    notifyQuizTabSaved();
    closeOrRedirectQuizTab("/student", router);
  };

  if (!activeTask) {
    return (
      <QuizFocusShell subtitle="ทำแบบทดสอบ" onCloseTab={closeTab}>
        <section className="p-8 text-center" style={panelStyle}>
          <h1 className="m-0 text-xl font-medium" style={{ color: lg.ink }}>
            ไม่พบแบบทดสอบนี้
          </h1>
          <p className="m-0 mt-2 text-sm" style={{ color: lg.muted }}>
            แบบทดสอบอาจถูกลบหรือคุณไม่มีสิทธิ์เข้าถึง
          </p>
          <div className="mt-5">
            <button type="button" onClick={closeTab} className={btn.base} style={btn.ghost}>
              ปิดแท็บ
            </button>
          </div>
        </section>
      </QuizFocusShell>
    );
  }

  const mySubs = submissions.filter(
    (s) => s.assignmentId === activeTask.id && s.studentId === currentUserId
  );
  const latestSub = mySubs.reduce<StudentSubmission | undefined>(
    (latest, candidate) =>
      !latest || candidate.submittedAt >= latest.submittedAt ? candidate : latest,
    undefined
  );
  const effectiveSub = isRetake ? undefined : latestSub;

  return (
    <QuizFocusShell subtitle={activeTask.title} onCloseTab={closeTab}>
      <QuizPlayer
        key={activeTask.id}
        activeTask={activeTask}
        sub={effectiveSub}
        currentQuizQuestionIndex={currentQuizQuestionIndex}
        setCurrentQuizQuestionIndex={setCurrentQuizQuestionIndex}
        quizAnswers={quizAnswers}
        setQuizAnswers={setQuizAnswers}
        setSelectedAssignmentId={(next) => {
          if (next === null) closeTab();
        }}
        onQuizSubmitted={handleSubmitted}
        addSubmission={addSubmission}
        currentUserId={currentUserId}
        displayName={displayName}
        activeLessonId={activeTask.lessonId || ""}
      />
    </QuizFocusShell>
  );
}

export default function StudentQuizPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <StudentQuizInner />
    </Suspense>
  );
}

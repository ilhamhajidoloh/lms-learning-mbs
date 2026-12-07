"use client";

import React, { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "../../context/UserContext";
import LoadingScreen from "../../components/LoadingScreen";
import { QuizFocusShell } from "../../components/QuizFocusShell";
import { QuizEditorPanel } from "../_components/QuizEditorPanel";
import { closeOrRedirectQuizTab, notifyQuizTabSaved } from "../../lib/quizTabSync";

function TeacherQuizEditorInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    isAuthenticated,
    loadingData,
    role,
    courses,
    lessons,
    chapters,
    topics,
    assignments,
    setContentClassContext,
  } = useUser();

  const courseId = searchParams.get("courseId") ?? "";
  const assignmentId = searchParams.get("assignmentId") ?? "";
  const mode = searchParams.get("mode") ?? "create";
  const initialLessonId = searchParams.get("lessonId");
  const classContextParam = searchParams.get("classContext");

  useEffect(() => {
    if (classContextParam) {
      setContentClassContext(classContextParam);
    }
  }, [classContextParam, setContentClassContext]);

  useEffect(() => {
    if (loadingData) return;
    if (!isAuthenticated) router.push("/login");
    else if (role !== "teacher" && role !== "admin") router.push("/");
  }, [isAuthenticated, loadingData, role, router]);

  if (loadingData) return <LoadingScreen />;
  if (!isAuthenticated || (role !== "teacher" && role !== "admin")) return null;

  const course = courses.find((c) => c.id === courseId);
  const existingAssignment = assignmentId ? assignments.find((a) => a.id === assignmentId) : undefined;
  const resolvedCourseId = courseId || existingAssignment?.courseId || "";

  const courseChapterIds = new Set(chapters.filter((ch) => ch.courseId === resolvedCourseId).map((ch) => ch.id));
  const courseTopicIds = new Set(topics.filter((t) => courseChapterIds.has(t.chapterId)).map((t) => t.id));
  const courseLessons = lessons.filter((l) => courseTopicIds.has(l.topicId));

  const isNew = mode !== "edit";
  const resolvedAssignment =
    mode === "copy" && existingAssignment
      ? {
          ...existingAssignment,
          title: `${existingAssignment.title} (สำเนา)`,
          questions: existingAssignment.questions?.map((question) => ({
            ...question,
            options: [...(question.options || [])],
            correctIndices: question.correctIndices ? [...question.correctIndices] : undefined,
            matchingPairs: question.matchingPairs?.map((pair) => ({ ...pair })),
          })),
        }
      : existingAssignment;

  const modeTitle =
    mode === "edit" ? "แก้ไขแบบทดสอบ" : mode === "copy" ? "คัดลอกแบบทดสอบ" : "สร้างแบบทดสอบ";

  const handleDone = () => {
    notifyQuizTabSaved();
    closeOrRedirectQuizTab("/teacher", router);
  };

  const handleCancel = () => {
    closeOrRedirectQuizTab("/teacher", router);
  };

  return (
    <QuizFocusShell
      subtitle={course ? `${modeTitle} · ${course.title}` : modeTitle}
      onCloseTab={handleCancel}
    >
      <QuizEditorPanel
        key={`${mode}-${existingAssignment?.id ?? `new-${resolvedCourseId}`}`}
        assignment={resolvedAssignment}
        isNew={isNew}
        courseId={resolvedCourseId}
        initialLessonId={mode === "copy" ? "" : (initialLessonId ?? undefined)}
        onBack={handleDone}
        lessons={courseLessons}
        standalone={true}
      />
    </QuizFocusShell>
  );
}

export default function TeacherQuizEditorPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <TeacherQuizEditorInner />
    </Suspense>
  );
}

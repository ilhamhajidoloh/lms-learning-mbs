"use client";

import React, { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "../context/UserContext";
import LoadingScreen from "../components/LoadingScreen";
import { lg } from "../components/ledger";
import { StudentHeader } from "./_components/StudentHeader";
import { DashboardTab } from "./_components/DashboardTab";
import { CoursesTab } from "./_components/CoursesTab";
import { StudyTab } from "./_components/StudyTab";
import { ProfileTab } from "./_components/ProfileTab";
import { EnrollModal } from "./_components/EnrollModal";

type StudentTab = "dashboard" | "courses" | "study" | "profile";
const STUDENT_TABS: StudentTab[] = ["dashboard", "courses", "study", "profile"];

function StudentDashboardContent() {
  const { role, isAuthenticated, displayName, logout, darkMode, toggleDarkMode, assignments, submissions, addSubmission, chapters, topics, lessons, courses, loadingData, enrollInCourse, currentUserId } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  // Other pages (e.g. /profile) link back with ?tab=…
  const [tab, setTab] = useState<StudentTab>(() => {
    const requested = searchParams.get("tab") as StudentTab | null;
    return requested && STUDENT_TABS.includes(requested) ? requested : "dashboard";
  });
  const [search,       setSearch]       = useState("");
  const [levelFilter,  setLevelFilter]  = useState<string>("all");
  const [enrollTarget, setEnrollTarget] = useState<{ courseId: string; requiresCode: boolean } | null>(null);
  const [studyTab,     setStudyTab]     = useState<"overview"|"resources"|"tasks"|"scores"|"booking">("overview");

  // Student task states
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);

  // File submission state
  const [fileNameInput, setFileNameInput] = useState("");

  // Interactive Quiz state
  const [currentQuizQuestionIndex, setCurrentQuizQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number | string | Record<number, number>>>({});

  const enrolledCourses = courses.filter(c => c.isEnrolled);

  const handleEnroll = (courseId: string, requiresCode: boolean) => {
    setEnrollTarget({ courseId, requiresCode });
  };

  useEffect(() => {
    if (loadingData) return;
    if (!isAuthenticated) {
      router.push("/login");
    } else if (role !== "student") {
      router.push(role === "admin" ? "/admin" : "/teacher");
    }
  }, [isAuthenticated, role, router, loadingData]);

  if (loadingData) {
    return <LoadingScreen variant="page" />;
  }

  if (!isAuthenticated || role !== "student") {
    return null;
  }

  const visibleCourses = courses.filter(c => c.isEnrolled || c.isOpen || c.enrollCodeRequired);

  const filtered = visibleCourses.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) &&
    (levelFilter === "all" || c.level === "all" || c.level === levelFilter)
  );

  return (
    <div className="ledger-page flex min-h-screen flex-col antialiased">

      <StudentHeader
        displayName={displayName}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        logout={logout}
        tab={tab}
        setTab={setTab}
        router={router}
      />

      {/* MAIN CONTAINER */}
      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-8 sm:px-8">

        {/* ─── 1. TAB: DASHBOARD ─── */}
        {tab === "dashboard" && (
          <DashboardTab
            displayName={displayName}
            enrolledCourses={enrolledCourses}
            setTab={setTab}
            setSelectedCourseId={setSelectedCourseId}
            setActiveLessonId={setActiveLessonId}
            setStudyTab={setStudyTab}
          />
        )}

        {/* ─── 2. TAB: COURSES ─── */}
        {tab === "courses" && (
          <CoursesTab
            courses={courses}
            filtered={filtered}
            search={search}
            setSearch={setSearch}
            levelFilter={levelFilter}
            setLevelFilter={setLevelFilter}
            setSelectedCourseId={setSelectedCourseId}
            setTab={setTab}
            handleEnroll={handleEnroll}
          />
        )}

        {/* ─── 3. TAB: STUDY (INTERACTIVE STUDY ROOM) ─── */}
        {tab === "study" && (
          <StudyTab
            enrolledCourses={enrolledCourses}
            courses={courses}
            chapters={chapters}
            topics={topics}
            lessons={lessons}
            assignments={assignments}
            submissions={submissions}
            currentUserId={currentUserId}
            displayName={displayName}
            addSubmission={addSubmission}
            setTab={setTab}
            selectedCourseId={selectedCourseId}
            setSelectedCourseId={setSelectedCourseId}
            activeLessonId={activeLessonId}
            setActiveLessonId={setActiveLessonId}
            selectedAssignmentId={selectedAssignmentId}
            setSelectedAssignmentId={setSelectedAssignmentId}
            studyTab={studyTab}
            setStudyTab={setStudyTab}
            fileNameInput={fileNameInput}
            setFileNameInput={setFileNameInput}
            currentQuizQuestionIndex={currentQuizQuestionIndex}
            setCurrentQuizQuestionIndex={setCurrentQuizQuestionIndex}
            quizAnswers={quizAnswers}
            setQuizAnswers={setQuizAnswers}
          />
        )}

        {/* ─── 4. TAB: PROFILE (ACHIEVEMENT DASHBOARD) ─── */}
        {tab === "profile" && (
          <ProfileTab displayName={displayName} />
        )}

      </main>

      {/* FOOTER */}
      <footer className="num mt-12 py-8 text-center text-xs" style={{ borderTop: `1px solid ${lg.line}`, color: lg.muted }}>
        <p>© 2026 Math by Seng</p>
      </footer>

      {enrollTarget && courses.find(c => c.id === enrollTarget.courseId) && (
        <EnrollModal
          course={courses.find(c => c.id === enrollTarget.courseId)!}
          requiresCode={enrollTarget.requiresCode}
          onClose={() => setEnrollTarget(null)}
          onEnroll={enrollInCourse}
        />
      )}
    </div>
  );
}

export default function StudentDashboard() {
  return (
    <Suspense fallback={<LoadingScreen variant="page" />}>
      <StudentDashboardContent />
    </Suspense>
  );
}

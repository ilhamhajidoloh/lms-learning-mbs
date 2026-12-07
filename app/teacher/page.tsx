"use client";

import React, { Suspense, useState, useEffect, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser, type Assignment, type Lesson } from "../context/UserContext";
import LoadingScreen from "../components/LoadingScreen";
import { TeacherHeader } from "./_components/TeacherHeader";
import { CourseCreationModal } from "./_components/CourseCreationModal";
import { DashboardTab } from "./_components/DashboardTab";
import { CoursesTab } from "./_components/CoursesTab";
import { LessonEditModal } from "./_components/LessonEditModal";
import { AssignmentFormModal } from "./_components/AssignmentFormModal";
import { CourseEnrollSettingsModal } from "./_components/CourseEnrollSettingsModal";
import { AddLessonModal } from "./_components/AddLessonModal";
import { AddStudentModal } from "./_components/AddStudentModal";
import { TeacherPrivateLessonAvailabilityPanel } from "./_components/TeacherPrivateLessonAvailabilityPanel";
import { useTeacherToday } from "./_components/useTeacherToday";

function TeacherDashboardContent() {
  const {
    role,
    isAuthenticated,
    displayName,
    logout,
    darkMode,
    toggleDarkMode,
    assignments,
    addAssignment,
    submissions,
    lessons,
    addLesson,
    updateLesson,
    courses,
    currentUserId,
    createCourse,
    updateCourseDetails,
    deleteCourse,
    loadingData,
    enrollments,
    teacherRemoveStudent,
    teacherAddStudents,
    updateCourseSettings,
    appUsers,
    levels,
    chapters,
    addChapter,
    topics,
    addTopic,
    contentClass,
  } = useUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<"dashboard" | "courses" | "students" | "availability">(() => {
    const requested = searchParams.get("tab");
    return requested === "courses" || requested === "students" ? requested : "dashboard";
  });

  // Course Creation state
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseDesc, setCourseDesc] = useState("");
  const [courseGradient, setCourseGradient] = useState("from-emerald-600 to-teal-600");
  const [courseMode, setCourseMode] = useState<"multi" | "single">("multi");
  const [courseLevelValue, setCourseLevelValue] = useState("");
  const [courseSaving, setCourseSaving] = useState(false);
  const [courseError, setCourseError] = useState("");

  // Modal states
  const [showEnrollSettingsModal, setShowEnrollSettingsModal] = useState(false);
  const [showAddLessonModal, setShowAddLessonModal] = useState(false);
  const [addLessonTitle, setAddLessonTitle] = useState("");
  const [addLessonDescription, setAddLessonDescription] = useState("");
  const [addLessonVideoUrl, setAddLessonVideoUrl] = useState("");
  const [selectedTopicId, setSelectedTopicId] = useState("");
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);

  const handleCreateLesson = async (e: FormEvent, customTopicId?: string) => {
    e.preventDefault();
    if (contentClass === "all") return;
    const topicIdToUse = customTopicId || selectedTopicId;
    if (!addLessonTitle.trim() || !topicIdToUse) return;
    const res = await addLesson({
      topicId: topicIdToUse,
      title: addLessonTitle.trim(),
      description: addLessonDescription.trim(),
      videoUrl: addLessonVideoUrl.trim() || undefined,
    });
    if (res.success) {
      setAddLessonTitle("");
      setAddLessonDescription("");
      setAddLessonVideoUrl("");
      setSelectedTopicId("");
      setShowAddLessonModal(false);
    }
  };

  const handleCreateCourse = async (e: FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim()) return;

    const selectedLevel = levels.find((level) => level.value === courseLevelValue);
    if (courseMode === "single" && !selectedLevel) {
      setCourseError("กรุณาเลือกชั้นเรียนสำหรับคอร์สชั้นเรียนเดียว");
      return;
    }

    setCourseSaving(true);
    setCourseError("");

    if (createCourse) {
      const { success, error } = await createCourse({
        title: courseTitle,
        description: courseDesc,
        level: courseMode === "multi" ? "all" : selectedLevel!.value,
        levelLabel: courseMode === "multi" ? "ทุกชั้นเรียน" : selectedLevel!.label,
        gradientClass: courseGradient,
      });

      if (success) {
        setShowCourseForm(false);
        setCourseTitle("");
        setCourseDesc("");
        setCourseGradient("from-emerald-600 to-teal-600");
        setCourseMode("multi");
        setCourseLevelValue("");
      } else {
        setCourseError(error || "Unknown error occurred");
      }
    } else {
      setCourseError("createCourse is not available");
    }
    setCourseSaving(false);
  };

  // Course Detail states
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<
    "assignments" | "lessons" | "students" | "announcements" | "private_lessons"
  >("assignments");
  const [viewingAssignmentId, setViewingAssignmentId] = useState<string | null>(null);
  const [viewingStudentId, setViewingStudentId] = useState<string | null>(null);

  // Lesson Edit states
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [editLessonTitle, setEditLessonTitle] = useState("");
  const [editLessonDescription, setEditLessonDescription] = useState("");
  const [editLessonVideoUrl, setEditLessonVideoUrl] = useState("");

  // Assignment Form state
  const [showForm, setShowForm] = useState(false);
  const [assignTitle, setAssignTitle] = useState("");
  const [assignPoints, setAssignPoints] = useState(10);
  const [assignDueDate, setAssignDueDate] = useState(() => {
    const d = new Date(Date.now() + 7 * 86400000);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  });
  const [assignInstructions, setAssignInstructions] = useState("");
  const [assignLessonId, setAssignLessonId] = useState("");

  const teacherCourses = courses.filter((c) => c.instructorId === currentUserId);
  const today = useTeacherToday(teacherCourses);
  const selectedCourse = selectedCourseId ? teacherCourses.find((c) => c.id === selectedCourseId) || null : null;

  const courseChapters = React.useMemo(() => {
    return selectedCourse ? chapters.filter((ch) => ch.courseId === selectedCourse.id) : [];
  }, [selectedCourse, chapters]);

  const courseTopics = React.useMemo(() => {
    return courseChapters.length > 0 ? topics.filter((t) => courseChapters.some((ch) => ch.id === t.chapterId)) : [];
  }, [courseChapters, topics]);

  const selectedCourseLessons = React.useMemo(() => {
    return courseTopics.length > 0 ? lessons.filter((lesson) => courseTopics.some((t) => t.id === lesson.topicId)) : [];
  }, [courseTopics, lessons]);

  const assignableLessons = React.useMemo(
    () => selectedCourseLessons.filter((lesson) => !lesson.targetGroup || lesson.targetGroup === contentClass),
    [selectedCourseLessons, contentClass]
  );
  const effectiveAssignLessonId =
    assignLessonId && assignableLessons.some((lesson) => lesson.id === assignLessonId)
      ? assignLessonId
      : assignableLessons[0]?.id ?? "";

  const handleCreateAssignment = (e: FormEvent) => {
    e.preventDefault();
    if (!assignTitle.trim() || contentClass === "all") return;

    const targetLessonId = assignLessonId || effectiveAssignLessonId;

    const newAssignment: Assignment = {
      id: "assign-" + Math.random().toString(36).substring(2, 9),
      courseId: selectedCourseId || "",
      lessonId: targetLessonId || undefined,
      type: "file",
      title: assignTitle,
      dueDate: assignDueDate,
      points: Number(assignPoints),
      createdAt: Date.now(),
      instructions: assignInstructions,
    };

    addAssignment(newAssignment);

    // Reset Form
    setAssignTitle("");
    setAssignPoints(10);
    const nextWeek = new Date(Date.now() + 7 * 86400000);
    const pad = (n: number) => String(n).padStart(2, "0");
    setAssignDueDate(`${nextWeek.getFullYear()}-${pad(nextWeek.getMonth() + 1)}-${pad(nextWeek.getDate())}`);
    setAssignInstructions("");
    setAssignLessonId("");
    setShowForm(false);
  };

  useEffect(() => {
    if (loadingData) return;
    if (!isAuthenticated) {
      router.push("/login");
    } else if (role !== "teacher") {
      router.push(role === "admin" ? "/admin" : "/student");
    }
  }, [isAuthenticated, role, router, loadingData]);

  const activeTab = searchParams.get("tab") === "availability" ? "availability" : tab;

  if (loadingData) {
    return <LoadingScreen variant="page" />;
  }

  if (!isAuthenticated || role !== "teacher") {
    return null;
  }

  return (
    <div className="ledger-page flex min-h-screen flex-col antialiased">
      {/* HEADER */}
      <TeacherHeader
        tab={activeTab}
        setTab={setTab}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        displayName={displayName}
        logout={logout}
        router={router}
        liveNow={today.liveNow.length}
        pendingCount={today.pendingTotal}
      />

      {/* COURSE CREATION MODAL */}
      {showCourseForm && (
        <CourseCreationModal
          setShowCourseForm={setShowCourseForm}
          courseTitle={courseTitle}
          setCourseTitle={setCourseTitle}
          courseDesc={courseDesc}
          setCourseDesc={setCourseDesc}
          courseMode={courseMode}
          setCourseMode={setCourseMode}
          courseLevelValue={courseLevelValue}
          setCourseLevelValue={setCourseLevelValue}
          levels={levels}
          courseGradient={courseGradient}
          setCourseGradient={setCourseGradient}
          courseSaving={courseSaving}
          courseError={courseError}
          handleCreateCourse={handleCreateCourse}
        />
      )}

      {/* MAIN CONTAINER */}
      <main className="mx-auto w-full max-w-[1240px] flex-1 space-y-8 px-4 py-8 sm:px-8">
        {activeTab === "dashboard" && (
          <DashboardTab
            displayName={displayName}
            teacherCourses={teacherCourses}
            today={today}
            setShowCourseForm={setShowCourseForm}
            setTab={setTab}
            setSelectedCourseId={setSelectedCourseId}
            setDetailTab={setDetailTab}
          />
        )}

        {activeTab === "courses" && (
          <div className="lg-enter">
          <CoursesTab
            selectedCourseId={selectedCourseId}
            teacherCourses={teacherCourses}
            setSelectedCourseId={setSelectedCourseId}
            deleteCourse={deleteCourse}
            updateCourseDetails={updateCourseDetails}
            setShowForm={setShowForm}
            setShowCourseForm={setShowCourseForm}
            detailTab={detailTab}
            setDetailTab={setDetailTab}
            setShowEnrollSettingsModal={setShowEnrollSettingsModal}
            assignments={assignments}
            submissions={submissions}
            viewingAssignmentId={viewingAssignmentId}
            setViewingAssignmentId={setViewingAssignmentId}
            lessons={lessons}
            chapters={chapters}
            topics={topics}
            setShowAddLessonModal={setShowAddLessonModal}
            setEditingLesson={setEditingLesson}
            setEditLessonTitle={setEditLessonTitle}
            setEditLessonDescription={setEditLessonDescription}
            setEditLessonVideoUrl={setEditLessonVideoUrl}
            enrollments={enrollments}
            viewingStudentId={viewingStudentId}
            setViewingStudentId={setViewingStudentId}
            setShowAddStudentModal={setShowAddStudentModal}
            teacherRemoveStudent={teacherRemoveStudent}
          />
          </div>
        )}

        {activeTab === "availability" && (
          <div className="lg-enter">
            <TeacherPrivateLessonAvailabilityPanel />
          </div>
        )}
      </main>

      {/* Lesson Edit Modal */}
      {editingLesson && (
        <LessonEditModal
          editingLesson={editingLesson}
          setEditingLesson={setEditingLesson}
          editLessonTitle={editLessonTitle}
          setEditLessonTitle={setEditLessonTitle}
          editLessonDescription={editLessonDescription}
          setEditLessonDescription={setEditLessonDescription}
          editLessonVideoUrl={editLessonVideoUrl}
          setEditLessonVideoUrl={setEditLessonVideoUrl}
          updateLesson={updateLesson}
        />
      )}

      {/* Creation Form Modal */}
      {showForm && (
        <AssignmentFormModal
          setShowForm={setShowForm}
          lessons={assignableLessons}
          assignLessonId={effectiveAssignLessonId}
          setAssignLessonId={setAssignLessonId}
          assignTitle={assignTitle}
          setAssignTitle={setAssignTitle}
          assignPoints={assignPoints}
          setAssignPoints={setAssignPoints}
          assignDueDate={assignDueDate}
          setAssignDueDate={setAssignDueDate}
          assignInstructions={assignInstructions}
          setAssignInstructions={setAssignInstructions}
          handleCreateAssignment={handleCreateAssignment}
        />
      )}

      {/* Course Enrollment Settings Modal */}
      {showEnrollSettingsModal && selectedCourse && (
        <CourseEnrollSettingsModal
          selectedCourse={selectedCourse}
          setShowEnrollSettingsModal={setShowEnrollSettingsModal}
          updateCourseSettings={updateCourseSettings}
        />
      )}

      {/* Add Lesson Modal */}
      {showAddLessonModal && (
        <AddLessonModal
          setShowAddLessonModal={setShowAddLessonModal}
          addLessonTitle={addLessonTitle}
          setAddLessonTitle={setAddLessonTitle}
          addLessonDescription={addLessonDescription}
          setAddLessonDescription={setAddLessonDescription}
          addLessonVideoUrl={addLessonVideoUrl}
          setAddLessonVideoUrl={setAddLessonVideoUrl}
          handleCreateLesson={handleCreateLesson}
          topics={topics}
          chapters={chapters}
          selectedCourseId={selectedCourseId}
          selectedTopicId={selectedTopicId}
          setSelectedTopicId={setSelectedTopicId}
          addChapter={addChapter}
          addTopic={addTopic}
        />
      )}

      {/* Direct Add Student Modal */}
      {showAddStudentModal && (
        <AddStudentModal
          setShowAddStudentModal={setShowAddStudentModal}
          appUsers={appUsers}
          enrollments={enrollments}
          selectedCourseId={selectedCourseId}
          levels={levels}
          teacherAddStudents={teacherAddStudents}
        />
      )}
    </div>
  );
}

export default function TeacherDashboard() {
  return (
    <Suspense fallback={<LoadingScreen variant="page" />}>
      <TeacherDashboardContent />
    </Suspense>
  );
}

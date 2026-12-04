"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Shield,
  RefreshCw,
  Radio,
  Trash2,
  Pencil,
  BookOpen,
  ClipboardList,
  Users,
  Bell,
  Calendar,
  Layers,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { alert, toast } from "@/lib/swal";
import {
  useUser,
  type Assignment,
  type Chapter,
  type Course,
  type Enrollment,
  type Lesson,
  type StudentSubmission,
  type Topic,
} from "../../context/UserContext";
import { AssignmentsPanel } from "./AssignmentsPanel";
import { LessonsPanel } from "./LessonsPanel";
import { StudentsPanel } from "./StudentsPanel";
import { PrivateLessonRequestsPanel } from "../../components/PrivateLessonRequestsPanel";
import { CourseAnnouncements } from "../../components/CourseAnnouncements";
import { CourseEditModal } from "./CourseEditModal";
import { apiFetch } from "../../../lib/api";
import Link from "next/link";

interface CourseDetailPanelProps {
  selectedCourse: Course;
  setSelectedCourseId: (id: string | null) => void;
  deleteCourse: (id: string) => Promise<{ success: boolean; error?: string }>;
  updateCourseDetails: (
    id: string,
    data: Pick<Course, "title" | "description" | "level" | "levelLabel" | "gradientClass">
  ) => Promise<{ success: boolean; error?: string }>;
  setShowForm: (show: boolean) => void;
  detailTab: "assignments" | "lessons" | "students" | "announcements" | "private_lessons";
  setDetailTab: (tab: "assignments" | "lessons" | "students" | "announcements" | "private_lessons") => void;
  setShowEnrollSettingsModal: (show: boolean) => void;

  assignments: Assignment[];
  submissions: StudentSubmission[];
  viewingAssignmentId: string | null;
  setViewingAssignmentId: (id: string | null) => void;

  lessons: Lesson[];
  chapters: Chapter[];
  topics: Topic[];
  setShowAddLessonModal: (show: boolean) => void;
  setEditingLesson: (lesson: Lesson | null) => void;
  setEditLessonTitle: (v: string) => void;
  setEditLessonDescription: (v: string) => void;
  setEditLessonVideoUrl: (v: string) => void;

  enrollments: Enrollment[];
  viewingStudentId: string | null;
  setViewingStudentId: (id: string | null) => void;
  setShowAddStudentModal: (show: boolean) => void;
  teacherRemoveStudent: (courseId: string, studentId: string) => Promise<{ success: boolean; error?: string }>;
}

export function CourseDetailPanel({
  selectedCourse,
  setSelectedCourseId,
  deleteCourse,
  updateCourseDetails,
  setShowForm,
  detailTab,
  setDetailTab,
  setShowEnrollSettingsModal,
  assignments,
  submissions,
  viewingAssignmentId,
  setViewingAssignmentId,
  lessons,
  chapters,
  topics,
  setShowAddLessonModal,
  setEditingLesson,
  setEditLessonTitle,
  setEditLessonDescription,
  setEditLessonVideoUrl,
  enrollments,
  viewingStudentId,
  setViewingStudentId,
  setShowAddStudentModal,
  teacherRemoveStudent,
}: CourseDetailPanelProps) {
  const { refreshData, levels, appUsers, setContentClassContext } = useUser();
  const [refreshing, setRefreshing] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [courseLevels, setCourseLevels] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("all");

  useEffect(() => {
    void apiFetch<{ levels: string[] }>(
      `/api/courses/classes?courseId=${encodeURIComponent(selectedCourse.id)}`
    ).then(({ data }) => {
      setCourseLevels(data?.levels ?? []);
      setSelectedClass("all");
    });
  }, [selectedCourse.id]);

  useEffect(() => {
    setContentClassContext(selectedClass);
    return () => setContentClassContext("all");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClass]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setTimeout(() => setRefreshing(false), 500);
    toast.success("อัปเดตข้อมูลบทเรียนและงานล่าสุดเรียบร้อยแล้ว!");
  };

  const handleDeleteCourse = async () => {
    const confirmed = await alert.confirm(
      `ยืนยันการลบคอร์ส "${selectedCourse.title}"?`,
      "เนื้อหา นักเรียน งาน และข้อมูลทั้งหมดในคอร์สนี้จะถูกลบอย่างถาวร",
      "ลบคอร์ส"
    );
    if (!confirmed) return;

    const result = await deleteCourse(selectedCourse.id);
    if (result.success) {
      setSelectedCourseId(null);
      setShowForm(false);
    }
  };

  const isReadOnly = selectedClass === "all";
  const courseAssignments = assignments.filter(
    (a) => a.courseId === selectedCourse.id && (isReadOnly || !a.targetGroup || a.targetGroup === selectedClass)
  );
  const visibleLessons = lessons.filter((lesson) => {
    const topic = topics.find((item) => item.id === lesson.topicId);
    const chapter = topic && chapters.find((item) => item.id === topic.chapterId);
    return chapter?.courseId === selectedCourse.id && (isReadOnly || !lesson.targetGroup || lesson.targetGroup === selectedClass);
  });
  const visibleEnrollments = enrollments.filter((enrollment) => {
    if (enrollment.courseId !== selectedCourse.id || isReadOnly) return enrollment.courseId === selectedCourse.id;
    return appUsers.find((user) => user.id === enrollment.studentId)?.studentLevel === selectedClass;
  });

  const tabs = [
    { id: "assignments" as const, label: "งาน & แบบทดสอบ", icon: ClipboardList, count: courseAssignments.length },
    { id: "lessons" as const, label: "โครงสร้างวิชา", icon: BookOpen, count: visibleLessons.length },
    { id: "students" as const, label: "รายชื่อนักเรียน", icon: Users, count: visibleEnrollments.length },
    { id: "announcements" as const, label: "ประกาศ", icon: Bell },
    { id: "private_lessons" as const, label: "คิวสอนส่วนตัว", icon: Calendar },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Breadcrumb & Quick Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <button
          onClick={() => {
            setSelectedCourseId(null);
            setShowForm(false);
          }}
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          <span>กลับหน้ารายการคอร์ส</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer disabled:opacity-50"
            title="รีเฟรชข้อมูลจากเซิร์ฟเวอร์"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-emerald-500 ${refreshing ? "animate-spin" : ""}`} />
            <span>{refreshing ? "กำลังอัปเดต..." : "รีเฟรช"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowEditModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
          >
            <Pencil className="h-3.5 w-3.5 text-indigo-500" />
            <span>แก้ไขคอร์ส</span>
          </button>

          <button
            type="button"
            onClick={() => setShowEnrollSettingsModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
          >
            <Shield className="h-3.5 w-3.5 text-amber-500" />
            <span>สิทธิ์และการเข้าเรียน</span>
          </button>

          <button
            type="button"
            onClick={handleDeleteCourse}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/30 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-all cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>ลบคอร์ส</span>
          </button>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-xl border border-indigo-500/20">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-white/10 text-emerald-300 border border-white/10 backdrop-blur-md">
                {selectedCourse.levelLabel || "ทุกชั้นเรียน"}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                ผู้สอน: {selectedCourse.instructor}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {selectedCourse.title}
            </h1>
            {selectedCourse.description && (
              <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
                {selectedCourse.description}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/teacher/live-classes"
              className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-2xl shadow-lg shadow-rose-600/30 transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              <Radio className="h-4 w-4 animate-pulse" />
              <span>ห้องเรียนสด (Live)</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Class Level Filter Bar */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-emerald-500" />
            <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              ชั้นเรียนในคอร์สนี้
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            เลือกชั้นเรียนเพื่อสร้างหรือแก้ไขเนื้อหาเฉพาะชั้น (โหมด &ldquo;ทุกชั้น&rdquo; ดูข้อมูลอย่างเดียว)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="course-class-view" className="text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">
            กำลังดูชั้น:
          </label>
          <select
            id="course-class-view"
            value={selectedClass}
            onChange={(event) => {
              setContentClassContext(event.target.value);
              setSelectedClass(event.target.value);
              setShowForm(false);
              setShowAddLessonModal(false);
              setEditingLesson(null);
              setViewingAssignmentId(null);
            }}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all cursor-pointer ${
              selectedClass === "all"
                ? "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800"
                : "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
            }`}
          >
            <option value="all">ทุกชั้น — ดูอย่างเดียว (Read-only)</option>
            {courseLevels.map((value) => (
              <option key={value} value={value}>
                {levels.find((level) => level.value === value)?.label ?? value}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Read-only Alert Bar if viewing all */}
      {isReadOnly && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/20 px-4 py-3 text-xs text-amber-800 dark:text-amber-300 animate-fadeIn">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            ขณะนี้อยู่ในโหมดดูข้อมูลทุกชั้นเรียน กรุณาเลือกชั้นเรียนจากตัวเลือกด้านบนก่อนเพิ่ม แก้ไข หรือลบเนื้อหา
          </span>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = detailTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setDetailTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                isActive
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Subpanels */}
      <div className="pt-2">
        {detailTab === "assignments" && (
          <AssignmentsPanel
            key={selectedClass}
            courseId={selectedCourse.id}
            courseAssignments={courseAssignments}
            assignments={assignments}
            submissions={submissions}
            viewingAssignmentId={viewingAssignmentId}
            setViewingAssignmentId={setViewingAssignmentId}
            setShowForm={setShowForm}
            selectedClass={selectedClass}
            readOnly={isReadOnly}
          />
        )}

        {detailTab === "lessons" && (
          <LessonsPanel
            key={selectedClass}
            lessons={visibleLessons}
            chapters={chapters}
            topics={topics}
            courseId={selectedCourse.id}
            setShowAddLessonModal={setShowAddLessonModal}
            setEditingLesson={setEditingLesson}
            setEditLessonTitle={setEditLessonTitle}
            setEditLessonDescription={setEditLessonDescription}
            setEditLessonVideoUrl={setEditLessonVideoUrl}
            selectedClass={selectedClass}
            readOnly={isReadOnly}
          />
        )}

        {detailTab === "students" && (
          <StudentsPanel
            enrollments={visibleEnrollments}
            courseId={selectedCourse.id}
            submissions={submissions}
            courseAssignments={courseAssignments}
            viewingStudentId={viewingStudentId}
            setViewingStudentId={setViewingStudentId}
            setShowAddStudentModal={setShowAddStudentModal}
            teacherRemoveStudent={teacherRemoveStudent}
          />
        )}

        {detailTab === "announcements" && (
          <CourseAnnouncements
            key={`${selectedCourse.id}:${selectedClass}`}
            courseId={selectedCourse.id}
            canManage
            selectedClass={selectedClass}
            courseLevels={courseLevels}
          />
        )}

        {detailTab === "private_lessons" && (
          <PrivateLessonRequestsPanel courseId={selectedCourse.id} courseTitle={selectedCourse.title} />
        )}
      </div>

      {/* Edit Course Modal */}
      {showEditModal && (
        <CourseEditModal
          course={selectedCourse}
          levels={levels}
          onClose={() => setShowEditModal(false)}
          updateCourseDetails={updateCourseDetails}
        />
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Plus, BookOpen, ChevronRight, Search, Sparkles, BookDashed, Users } from "lucide-react";
import type { Assignment, Chapter, Course, Enrollment, Lesson, StudentSubmission, Topic } from "../../context/UserContext";
import { CourseDetailPanel } from "./CourseDetailPanel";

interface CoursesTabProps {
  selectedCourseId: string | null;
  teacherCourses: Course[];
  setSelectedCourseId: (id: string | null) => void;
  deleteCourse: (id: string) => Promise<{ success: boolean; error?: string }>;
  updateCourseDetails: (
    id: string,
    data: Pick<Course, "title" | "description" | "level" | "levelLabel" | "gradientClass">
  ) => Promise<{ success: boolean; error?: string }>;
  setShowForm: (show: boolean) => void;
  setShowCourseForm: (show: boolean) => void;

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

export function CoursesTab({
  selectedCourseId,
  teacherCourses,
  setSelectedCourseId,
  deleteCourse,
  updateCourseDetails,
  setShowForm,
  setShowCourseForm,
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
}: CoursesTabProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCourses = teacherCourses.filter((course) =>
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (course.description && course.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return selectedCourseId && teacherCourses.find((c) => c.id === selectedCourseId) ? (
    // COURSE DETAILS SUBVIEW
    (() => {
      const selectedCourse = teacherCourses.find((c) => c.id === selectedCourseId)!;
      return (
        <CourseDetailPanel
          selectedCourse={selectedCourse}
          setSelectedCourseId={setSelectedCourseId}
          deleteCourse={deleteCourse}
          updateCourseDetails={updateCourseDetails}
          setShowForm={setShowForm}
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
      );
    })()
  ) : (
    // COURSE CATALOG VIEW
    <div className="space-y-6 animate-fadeIn">
      {/* Header with Search and Create button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            การจัดการคอร์สเรียน (My Courses)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            เลือกคอร์สเพื่อจัดการโครงสร้างวิชา วิดีโอการสอน การบ้าน และรายชื่อนักเรียน
          </p>
        </div>
        <button
          onClick={() => setShowCourseForm(true)}
          className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm px-5 py-3 rounded-2xl shadow-md shadow-emerald-500/20 transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer shrink-0 self-start sm:self-center"
        >
          <Plus className="h-4 w-4" />
          <span>สร้างคอร์สใหม่</span>
        </button>
      </div>

      {/* Search Bar */}
      {teacherCourses.length > 0 && (
        <div className="relative max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="ค้นหาตามชื่อคอร์สเรียน..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all shadow-xs"
          />
        </div>
      )}

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <div className="p-12 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-center space-y-4">
          <div className="h-16 w-16 mx-auto rounded-3xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <BookOpen className="h-8 w-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-200">
              {searchQuery ? "ไม่พบคอร์สที่ตรงกับคำค้นหา" : "ยังไม่มีคอร์สเรียนที่คุณเปิดสอน"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {searchQuery
                ? "ลองเปลี่ยนคำค้นหา หรือสร้างคอร์สใหม่ด้วยปุ่มด้านบน"
                : "สร้างคอร์สแรกของคุณเพื่อเริ่มใส่บทเรียนและจัดกิจกรรมการเรียนรู้"}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="group rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden hover:-translate-y-1"
            >
              <div>
                <div className={`h-24 w-full bg-gradient-to-r ${course.gradientClass || "from-emerald-600 to-teal-600"} p-5 flex items-end justify-between relative overflow-hidden`}>
                  <div className="absolute top-3 right-3 text-white/30 group-hover:text-white/50 transition-colors">
                    <BookOpen className="h-12 w-12" />
                  </div>
                  <span className="relative z-10 px-2.5 py-1 rounded-full text-[11px] font-bold bg-black/30 text-white backdrop-blur-md">
                    {course.levelLabel || "ทุกชั้นเรียน"}
                  </span>
                </div>

                <div className="p-6 space-y-3">
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
                    {course.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {course.description || "ยังไม่มีคำอธิบายคอร์สเรียน"}
                  </p>

                  <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400 pt-2">
                    <span className="flex items-center gap-1.5">
                      <BookDashed className="h-4 w-4 text-emerald-500" />
                      {course.lessonsCount} บทเรียน
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-blue-500" />
                      {enrollments.filter((e) => e.courseId === course.id).length} คน
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                  {course.instructor}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCourseId(course.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer group-hover:translate-x-0.5"
                >
                  <span>เข้าสู่ห้องเรียน</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

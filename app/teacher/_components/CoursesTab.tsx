"use client";

import React, { useState } from "react";
import { lg, panelStyle, btn, inputClass, inputStyle, SectionHead } from "../../components/ledger";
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
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h1 className="m-0 text-2xl font-medium">คอร์สของฉัน</h1>
          <p className="mt-1 text-[13px]" style={{ color: lg.muted }}>
            เลือกคอร์สเพื่อจัดการโครงสร้างวิชา วิดีโอ งานมอบหมาย และรายชื่อนักเรียน
          </p>
        </div>
        <button type="button" onClick={() => setShowCourseForm(true)} className={btn.base} style={btn.primary}>
          + สร้างคอร์สใหม่
        </button>
      </div>

      {teacherCourses.length > 0 && (
        <div className="max-w-md">
          <label htmlFor="teacher-course-search" className="sr-only">
            ค้นหาคอร์ส
          </label>
          <input
            id="teacher-course-search"
            type="search"
            placeholder="ค้นหาชื่อหรือคำอธิบายคอร์ส"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={inputClass}
            style={inputStyle}
          />
        </div>
      )}

      <section aria-label="รายการคอร์ส" style={panelStyle}>
        <SectionHead
          n={1}
          title="คอร์สทั้งหมด"
          meta={searchQuery ? `${filteredCourses.length}/${teacherCourses.length} คอร์ส` : `${teacherCourses.length} คอร์ส`}
        />
        {filteredCourses.length === 0 ? (
          <div className="px-6 py-6">
            <p className="m-0 text-[15px]">
              {searchQuery ? "ไม่พบคอร์สที่ตรงกับคำค้นหา" : "ยังไม่มีคอร์สที่เปิดสอน"}
            </p>
            <p className="mt-1 text-[13px]" style={{ color: lg.muted }}>
              {searchQuery
                ? "ลองเปลี่ยนคำค้นหา หรือสร้างคอร์สใหม่"
                : "สร้างคอร์สแรกเพื่อเริ่มใส่บทเรียนและจัดกิจกรรมการเรียนรู้"}
            </p>
          </div>
        ) : (
          <ul className="lg-stagger m-0 list-none p-0">
            {filteredCourses.map((course, i) => {
              const studentCount = enrollments.filter((e) => e.courseId === course.id).length;
              return (
                <li
                  key={course.id}
                  className="lg-row flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-4"
                  style={i === filteredCourses.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
                >
                  <span className="num w-8 text-[13px]" style={{ color: lg.accent }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1 basis-64">
                    <div className="truncate text-base">{course.title}</div>
                    <div className="line-clamp-1 text-[13px]" style={{ color: lg.muted }}>
                      {course.levelLabel || "ทุกชั้นเรียน"}
                      {course.description ? ` · ${course.description}` : ""}
                    </div>
                  </div>
                  <div className="num flex gap-x-6 text-[13px]" style={{ color: lg.ink2 }}>
                    <span>{course.lessonsCount} บท</span>
                    <span>{studentCount} คน</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCourseId(course.id)}
                    aria-label={`เปิดคอร์ส ${course.title}`}
                    className="num cursor-pointer text-xs hover:underline"
                    style={{ color: lg.accent }}
                  >
                    เปิดคอร์ส →
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

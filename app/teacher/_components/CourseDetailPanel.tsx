"use client";

import React, { useEffect, useState } from "react";
import { lg, panelStyle, btn, inputClass, inputStyle } from "../../components/ledger";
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
      // A single-class course has its class on the course itself, even before any student enrols.
      const fromCourse = selectedCourse.level && selectedCourse.level !== "all" ? [selectedCourse.level] : [];
      const merged = Array.from(new Set([...fromCourse, ...(data?.levels ?? [])]));
      setCourseLevels(merged);
      // Only one class to choose from: start in it rather than in the read-only "all" view.
      setSelectedClass(merged.length === 1 ? merged[0] : "all");
    });
  }, [selectedCourse.id, selectedCourse.level]);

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
    { id: "assignments" as const, label: "งาน & แบบทดสอบ", count: courseAssignments.length },
    { id: "lessons" as const, label: "โครงสร้างวิชา", count: visibleLessons.length },
    { id: "students" as const, label: "รายชื่อนักเรียน", count: visibleEnrollments.length },
    { id: "announcements" as const, label: "ประกาศ" },
    { id: "private_lessons" as const, label: "คิวสอนส่วนตัว" },
  ];

  const toolBtn = `${btn.base} !min-h-8 !px-3 !text-[13px]`;

  return (
    <div className="flex flex-col gap-6">
      <button
        type="button"
        onClick={() => {
          setSelectedCourseId(null);
          setShowForm(false);
        }}
        className="num cursor-pointer self-start text-xs hover:underline"
        style={{ color: lg.accent }}
      >
        ← กลับรายการคอร์ส
      </button>

      {/* Title + toolbar */}
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0 max-w-2xl">
          <div className="num text-[13px]" style={{ color: lg.muted }}>
            {selectedCourse.levelLabel || "ทุกชั้นเรียน"} · ผู้สอน {selectedCourse.instructor}
          </div>
          <h1 className="m-0 mt-1 text-2xl font-medium">{selectedCourse.title}</h1>
          {selectedCourse.description && (
            <p className="mb-0 mt-1.5 line-clamp-2 text-sm" style={{ color: lg.ink2 }}>
              {selectedCourse.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleRefresh} disabled={refreshing} className={toolBtn} style={btn.ghost} title="รีเฟรชข้อมูลจากเซิร์ฟเวอร์">
            {refreshing ? "กำลังอัปเดต…" : "รีเฟรช"}
          </button>
          <button type="button" onClick={() => setShowEditModal(true)} className={toolBtn} style={btn.ghost}>
            แก้ไขคอร์ส
          </button>
          <button type="button" onClick={() => setShowEnrollSettingsModal(true)} className={toolBtn} style={btn.ghost}>
            สิทธิ์และการเข้าเรียน
          </button>
          <Link href="/teacher/live-classes" className={toolBtn} style={btn.ghost}>
            ห้องเรียนสด
          </Link>
          <button type="button" onClick={handleDeleteCourse} className={toolBtn} style={btn.danger}>
            ลบคอร์ส
          </button>
        </div>
      </header>

      {/* Class level filter */}
      <section
        aria-label="เลือกชั้นเรียน"
        className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 px-6 py-4"
        style={panelStyle}
      >
        <div className="min-w-0 flex-1 basis-72">
          <div className="text-[15px]">ชั้นเรียนในคอร์สนี้</div>
          <p className="m-0 text-[13px]" style={{ color: lg.muted }}>
            {isReadOnly
              ? "ตอนนี้ดูข้อมูลทุกชั้นแบบอ่านอย่างเดียว เลือกชั้นเรียนก่อนเพิ่ม แก้ไข หรือลบเนื้อหา"
              : "เนื้อหาที่สร้างหรือแก้ไขจะผูกกับชั้นเรียนนี้เท่านั้น"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="course-class-view" className="shrink-0 text-[13px]" style={{ color: lg.muted }}>
            กำลังดูชั้น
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
            className={`${inputClass} cursor-pointer !w-auto min-w-52`}
            style={inputStyle}
          >
            <option value="all">ทุกชั้น — ดูอย่างเดียว</option>
            {courseLevels.map((value) => (
              <option key={value} value={value}>
                {levels.find((level) => level.value === value)?.label ?? value}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Tabs */}
      <nav
        role="tablist"
        aria-label="หมวดของคอร์ส"
        className="-mb-2 flex gap-1 overflow-x-auto"
        style={{ borderBottom: `1px solid ${lg.line}` }}
      >
        {tabs.map((tab) => {
          const selected = detailTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setDetailTab(tab.id)}
              className="-mb-px flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3 pb-3 pt-2 text-[15px]"
              style={{
                color: selected ? lg.ink : lg.ink2,
                fontWeight: selected ? 500 : 300,
                borderBottom: `2px solid ${selected ? lg.ink : "transparent"}`,
              }}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span className="num text-xs" style={{ color: lg.muted }}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Subpanels */}
      <div key={detailTab} className="lg-enter">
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

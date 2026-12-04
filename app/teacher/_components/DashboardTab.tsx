"use client";

import React, { useMemo } from "react";
import {
  Users,
  BookOpen,
  ClipboardCheck,
  CheckCircle2,
  Clock,
  Plus,
  ArrowUpRight,
  Sparkles,
  Radio,
  Calendar,
  Layers,
  ChevronRight,
  BookDashed,
  Award,
  TrendingUp,
  Hand,
} from "lucide-react";
import { tx } from "../../lib/theme";
import { useUser, type Course } from "../../context/UserContext";
import { EmptyState } from "../../components/EmptyState";
import Link from "next/link";

interface DashboardTabProps {
  displayName: string;
  teacherCourses: Course[];
  setShowCourseForm: (show: boolean) => void;
  setTab: (tab: "dashboard" | "courses" | "students" | "availability") => void;
  setSelectedCourseId: (id: string | null) => void;
  setDetailTab: (tab: "assignments" | "lessons" | "students" | "announcements" | "private_lessons") => void;
}

export function DashboardTab({
  displayName,
  teacherCourses,
  setShowCourseForm,
  setTab,
  setSelectedCourseId,
  setDetailTab,
}: DashboardTabProps) {
  const { assignments, submissions, enrollments } = useUser();

  const { enrolledStudentCount, assignmentCount, assignmentSubmissionRate, totalSubmissions } = useMemo(() => {
    const courseIds = new Set(teacherCourses.map((course) => course.id));
    const courseEnrollments = enrollments.filter((enrollment) => courseIds.has(enrollment.courseId));
    const enrolledStudentCount = new Set(
      courseEnrollments.map((enrollment) => enrollment.studentId).filter(Boolean)
    ).size;
    const courseAssignments = assignments.filter((assignment) => courseIds.has(assignment.courseId));
    const courseAssignmentIds = new Set(courseAssignments.map((assignment) => assignment.id));
    const expectedSubmissions = courseAssignments.reduce(
      (total, assignment) => total + courseEnrollments.filter((enrollment) => enrollment.courseId === assignment.courseId).length,
      0
    );
    const submittedCount = new Set(
      submissions
        .filter((submission) => courseAssignmentIds.has(submission.assignmentId))
        .map((submission) => `${submission.assignmentId}:${submission.studentId}`)
    ).size;

    return {
      enrolledStudentCount,
      assignmentCount: courseAssignments.length,
      assignmentSubmissionRate: expectedSubmissions > 0 ? Math.round((submittedCount / expectedSubmissions) * 100) : 0,
      totalSubmissions: submittedCount,
    };
  }, [assignments, enrollments, submissions, teacherCourses]);

  const stats = [
    {
      label: "นักเรียนที่สอนทั้งหมด",
      value: `${enrolledStudentCount} คน`,
      sub: "นับเฉพาะที่ลงทะเบียนในคอร์ส",
      icon: Users,
      color: "from-blue-500 to-indigo-600",
      lightBg: "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 border-blue-200/50 dark:border-blue-800/40",
    },
    {
      label: "คอร์สเรียนที่เปิดสอน",
      value: `${teacherCourses.length} คอร์ส`,
      sub: "หลักสูตรประจำตัวผู้สอน",
      icon: BookOpen,
      color: "from-emerald-500 to-teal-600",
      lightBg: "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/40",
    },
    {
      label: "งานและแบบทดสอบ",
      value: `${assignmentCount} รายการ`,
      sub: "การบ้านและควิซทั้งหมด",
      icon: ClipboardCheck,
      color: "from-purple-500 to-fuchsia-600",
      lightBg: "bg-purple-50 dark:bg-purple-950/30 text-purple-600 dark:text-purple-400 border-purple-200/50 dark:border-purple-800/40",
    },
    {
      label: "อัตราการส่งงาน",
      value: `${assignmentSubmissionRate}%`,
      sub: `ส่งแล้ว ${totalSubmissions} ครั้ง`,
      icon: TrendingUp,
      color: "from-amber-500 to-orange-600",
      lightBg: "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-amber-200/50 dark:border-amber-800/40",
    },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Modern Hero Greeting */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 md:p-10 text-white shadow-xl border border-indigo-500/20">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-10 h-48 w-48 rounded-full bg-indigo-500/15 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-emerald-300 border border-white/10 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              <span>ศูนย์ควบคุมผู้สอน (Teacher Dashboard)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white flex items-center gap-3 flex-wrap">
              <span>สวัสดีครับ, {displayName}</span>
              <Hand className="h-7 w-7 sm:h-8 sm:w-8 text-amber-300 shrink-0" />
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed font-medium">
              ยินดีต้อนรับสู่ระบบจัดการการเรียนการสอน Math by Seng วันนี้มีคอร์สและนักเรียนที่พร้อมสำหรับการเรียนรู้
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => setShowCourseForm(true)}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm px-5 py-3 rounded-2xl shadow-lg shadow-emerald-500/25 transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>สร้างคอร์สใหม่</span>
            </button>
            <button
              onClick={() => {
                setTab("availability");
              }}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white font-bold text-sm px-4 py-3 rounded-2xl border border-white/15 backdrop-blur-md transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              <Calendar className="h-4 w-4 text-slate-300" />
              <span>เวลาสอนส่วนตัว</span>
            </button>
          </div>
        </div>
      </section>

      {/* Key Metrics Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="group p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                    {stat.value}
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                    {stat.sub}
                  </p>
                </div>
                <div className={`p-3 rounded-2xl border ${stat.lightBg} shrink-0`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Course List & Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Courses list */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                คอร์สเรียนที่ฉันดูแล
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                รายวิชาที่คุณรับผิดชอบเนื้อหาและโครงสร้างบทเรียน
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTab("courses")}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline cursor-pointer"
              >
                <span>ดูทั้งหมด ({teacherCourses.length})</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {teacherCourses.length === 0 ? (
            <div className="p-8 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-center space-y-4">
              <div className="h-16 w-16 mx-auto rounded-3xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <BookOpen className="h-8 w-8" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-200">
                  ยังไม่มีคอร์สเรียนที่คุณเปิดสอน
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  เริ่มต้นด้วยการสร้างคอร์สแรกเพื่อใส่เนื้อหาวิดีโอ งานมอบหมาย และแบบทดสอบ
                </p>
              </div>
              <button
                onClick={() => setShowCourseForm(true)}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Plus className="h-4 w-4" /> สร้างคอร์สแรกเลย
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {teacherCourses.map((course) => (
                <div
                  key={course.id}
                  className="group rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between overflow-hidden"
                >
                  <div className={`h-2.5 w-full bg-gradient-to-r ${course.gradientClass || "from-emerald-600 to-teal-600"}`} />
                  <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {course.levelLabel || "ทุกชั้นเรียน"}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1">
                          <BookDashed className="h-3.5 w-3.5" />
                          {course.lessonsCount} บท
                        </span>
                      </div>
                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {course.title}
                      </h3>
                      {course.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {course.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCourseId(course.id);
                          setDetailTab("lessons");
                          setTab("courses");
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                      >
                        <span>จัดการบทเรียน</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCourseId(course.id);
                          setDetailTab("assignments");
                          setTab("courses");
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 font-bold text-xs transition-all cursor-pointer"
                      >
                        <ClipboardCheck className="h-3.5 w-3.5 text-emerald-500" />
                        <span>งาน & ควิซ</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Quick Studio & Hub Shortcuts */}
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
              ทางลัดการสอนด่วน
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              เข้าถึงเครื่องมือถ่ายทอดสดและจัดการเวลา
            </p>
          </div>

          <div className="space-y-3">
            {/* Live Class Launcher card */}
            <Link
              href="/teacher/live-classes"
              className="block group p-5 rounded-3xl border border-rose-200/80 dark:border-rose-900/50 bg-gradient-to-br from-rose-50/50 to-white dark:from-rose-950/20 dark:to-slate-900 shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                    </span>
                    <span className="text-xs font-extrabold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                      Live Studio
                    </span>
                  </div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    เปิดห้องเรียนสดทันที
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    สร้างห้องเรียนสด Jitsi / Meet ให้นักเรียนเข้าร่วมได้ทันที
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0">
                  <Radio className="h-5 w-5" />
                </div>
              </div>
            </Link>

            {/* OBS Broadcast Card */}
            <Link
              href="/teacher/broadcasts"
              className="block group p-5 rounded-3xl border border-indigo-200/80 dark:border-indigo-900/50 bg-gradient-to-br from-indigo-50/50 to-white dark:from-indigo-950/20 dark:to-slate-900 shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    OBS Streaming
                  </span>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    ถ่ายทอดสดตามบทเรียน
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    สตรีมภาพจาก OBS เข้าบทเรียนที่เลือกผ่าน YouTube Live
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0">
                  <Layers className="h-5 w-5" />
                </div>
              </div>
            </Link>

            {/* Private Schedule Card */}
            <button
              onClick={() => setTab("availability")}
              className="w-full text-left group p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    Schedule
                  </span>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    ตารางเวลาสอนส่วนตัว
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    กำหนดช่วงวันและเวลาว่างสำหรับการนัดสอนตัวต่อตัว
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                  <Calendar className="h-5 w-5" />
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

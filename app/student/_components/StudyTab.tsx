import React, { useEffect, useState, useMemo } from "react";
import { Check, Lock, RefreshCw } from "lucide-react";
import { toast } from "@/lib/swal";
import { apiFetch } from "@/lib/api";
import { useUser } from "../../context/UserContext";
import type { Assignment, Chapter, Course, Lesson, StudentSubmission, Topic } from "../../context/UserContext";
import { type LiveClassData } from "../../components/LiveClassCard";
import { LessonOverviewPanel } from "./LessonOverviewPanel";
import { TaskListPanel } from "./TaskListPanel";
import { FileSubmissionPanel } from "./FileSubmissionPanel";
import { QuizPlayer } from "./QuizPlayer";
import { JoinLiveClassButton } from "../../components/JoinLiveClassButton";
import { formatThaiShortDateTime } from "../../lib/date";
import { CourseScoresPanel } from "./CourseScoresPanel";
import { PrivateLessonBookingCard } from "../../components/PrivateLessonBookingCard";
import { CourseAnnouncements } from "../../components/CourseAnnouncements";
import { lg, panelStyle, btn } from "../../components/ledger";

type StudentTab = "dashboard" | "courses" | "study" | "profile";
type StudyTabId = "overview" | "resources" | "tasks" | "scores" | "booking";

interface StudyTabProps {
  enrolledCourses: Course[];
  courses: Course[];
  chapters: Chapter[];
  topics: Topic[];
  lessons: Lesson[];
  assignments: Assignment[];
  submissions: StudentSubmission[];
  currentUserId: string | null;
  displayName: string;
  addSubmission: (submission: StudentSubmission) => void;

  setTab: (tab: StudentTab) => void;

  selectedCourseId: string | null;
  setSelectedCourseId: React.Dispatch<React.SetStateAction<string | null>>;
  activeLessonId: string | null;
  setActiveLessonId: React.Dispatch<React.SetStateAction<string | null>>;
  selectedAssignmentId: string | null;
  setSelectedAssignmentId: React.Dispatch<React.SetStateAction<string | null>>;

  studyTab: StudyTabId;
  setStudyTab: React.Dispatch<React.SetStateAction<StudyTabId>>;

  fileNameInput: string;
  setFileNameInput: React.Dispatch<React.SetStateAction<string>>;

  currentQuizQuestionIndex: number;
  setCurrentQuizQuestionIndex: React.Dispatch<React.SetStateAction<number>>;
  quizAnswers: Record<number, number | string | Record<number, number>>;
  setQuizAnswers: React.Dispatch<React.SetStateAction<Record<number, number | string | Record<number, number>>>>;
}

interface LockInfo { isLocked: boolean; hint: string | null }

/** One lesson in the table of contents: number, title, and a state mark on the right. */
function LessonRow({ label, title, active, done, lockInfo, onSelect }: {
  label: string;
  title: string;
  active: boolean;
  done: boolean;
  lockInfo: LockInfo;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={active ? "true" : undefined}
      className="lg-row flex w-full cursor-pointer items-start gap-3 py-2.5 pl-4 pr-3 text-left"
      style={{
        borderLeft: `2px solid ${active ? lg.accent : "transparent"}`,
        backgroundColor: active ? lg.selected : undefined,
        opacity: lockInfo.isLocked ? 0.7 : 1,
      }}
    >
      <span className="num w-12 shrink-0 pt-0.5 text-xs" style={{ color: lg.muted }}>{label}</span>
      <span className="min-w-0 flex-1">
        <span
          className="block text-sm leading-snug"
          style={{ color: active ? lg.ink : lg.ink2, fontWeight: active ? 500 : 300 }}
        >
          {title}
        </span>
        {lockInfo.hint && (
          <span className="mt-0.5 block text-xs leading-snug" style={{ color: lg.muted }}>{lockInfo.hint}</span>
        )}
      </span>
      {lockInfo.isLocked ? (
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.6} style={{ color: lg.muted }} aria-label="ล็อกอยู่" />
      ) : done ? (
        <Check className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} style={{ color: lg.accent }} aria-label="เรียนแล้ว" />
      ) : null}
    </button>
  );
}

function PanelHead({ title, meta }: { title: string; meta?: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 px-5 py-3" style={{ borderBottom: `1px solid ${lg.ink}` }}>
      <h2 className="m-0 text-base font-medium">{title}</h2>
      {meta !== undefined && <span className="num text-xs" style={{ color: lg.muted }}>{meta}</span>}
    </div>
  );
}

export function StudyTab({
  enrolledCourses, courses, chapters, topics, lessons, assignments, submissions, currentUserId, displayName, addSubmission,
  setTab, selectedCourseId, setSelectedCourseId, activeLessonId, setActiveLessonId,
  selectedAssignmentId, setSelectedAssignmentId, studyTab, setStudyTab,
  fileNameInput, setFileNameInput,
  currentQuizQuestionIndex, setCurrentQuizQuestionIndex, quizAnswers, setQuizAnswers,
}: StudyTabProps) {
  const { completedLessonIds, toggleLessonComplete, refreshData } = useUser();
  const [refreshing, setRefreshing] = useState(false);
  const [activeLiveClass, setActiveLiveClass] = useState<LiveClassData | null>(null);
  const [courseLiveClasses, setCourseLiveClasses] = useState<LiveClassData[]>([]);
  const [quizRetakingId, setQuizRetakingId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedCourseId) {
      return;
    }
    let isCancelled = false;
    Promise.all([
      apiFetch<{ activeLiveClass: LiveClassData }>(`/api/live-classes/active?course_id=${selectedCourseId}`),
      apiFetch<{ liveClasses: LiveClassData[] }>(`/api/live-classes?course_id=${selectedCourseId}`),
    ])
      .then(([{ data: activeData }, { data: listData }]) => {
        if (isCancelled) return;
        setActiveLiveClass(activeData?.activeLiveClass || null);
        setCourseLiveClasses(listData?.liveClasses || []);
      })
      .catch(() => {
        if (isCancelled) return;
        setActiveLiveClass(null);
        setCourseLiveClasses([]);
      });

    return () => {
      isCancelled = true;
    };
  }, [selectedCourseId]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    if (selectedCourseId) {
      try {
        const [{ data: activeData }, { data: listData }] = await Promise.all([
          apiFetch<{ activeLiveClass: LiveClassData }>(`/api/live-classes/active?course_id=${selectedCourseId}`),
          apiFetch<{ liveClasses: LiveClassData[] }>(`/api/live-classes?course_id=${selectedCourseId}`),
        ]);
        setActiveLiveClass(activeData?.activeLiveClass || null);
        setCourseLiveClasses(listData?.liveClasses || []);
      } catch {
        setActiveLiveClass(null);
        setCourseLiveClasses([]);
      }
    }
    setTimeout(() => setRefreshing(false), 500);
    toast.success("อัปเดตบทเรียนและคะแนนล่าสุดเรียบร้อยแล้ว!");
  };

  const courseChapters = useMemo(() => {
    return selectedCourseId ? chapters.filter(ch => ch.courseId === selectedCourseId && ch.isPublished !== false) : [];
  }, [chapters, selectedCourseId]);

  const courseTopics = useMemo(() => {
    return selectedCourseId
      ? topics.filter(t => {
          const chapter = chapters.find(ch => ch.id === t.chapterId);
          return chapter?.courseId === selectedCourseId && chapter.isPublished !== false && t.isPublished !== false;
        })
      : [];
  }, [topics, chapters, selectedCourseId]);

  const courseLessons = useMemo(() => {
    if (!selectedCourseId) return [];
    if (courseChapters.length === 0) {
      return lessons.filter(
        l =>
          l.isPublished !== false &&
          (courseTopics.some(t => t.id === l.topicId) ||
            (l as { courseId?: string }).courseId === selectedCourseId)
      );
    }
    const ordered: Lesson[] = [];
    for (const chap of courseChapters) {
      const chTopics = courseTopics.filter(t => t.chapterId === chap.id);
      for (const top of chTopics) {
        const topLessons = lessons.filter(l => l.topicId === top.id && l.isPublished !== false);
        ordered.push(...topLessons);
      }
    }
    const directLessons = lessons.filter(
      l =>
        l.isPublished !== false &&
        (l as { courseId?: string }).courseId === selectedCourseId &&
        !ordered.some(o => o.id === l.id)
    );
    return [...ordered, ...directLessons];
  }, [lessons, courseChapters, courseTopics, selectedCourseId]);

  // Auto-sync lesson completion when all tasks for a lesson are submitted or unsubmitted
  useEffect(() => {
    if (!currentUserId || !selectedCourseId || courseLessons.length === 0) return;

    courseLessons.forEach((l) => {
      const lAssignments = assignments.filter((a) => {
        if (a.courseId !== selectedCourseId) return false;
        return a.lessonId === l.id;
      });

      if (lAssignments.length > 0) {
        const allDone = lAssignments.every((a) =>
          submissions.some((s) => s.assignmentId === a.id && s.studentId === currentUserId)
        );
        if (allDone && !completedLessonIds.includes(l.id)) {
          toggleLessonComplete(l.id, true);
        } else if (!allDone && completedLessonIds.includes(l.id)) {
          toggleLessonComplete(l.id, false);
        }
      }
    });
  }, [selectedCourseId, courseLessons, assignments, submissions, currentUserId, completedLessonIds, toggleLessonComplete]);

  if (selectedCourseId === null) {
    // COURSE SELECTOR
    return (
      <div className="lg-stagger flex flex-col gap-6 text-left">
        <div>
          <h1 className="m-0 text-2xl font-medium">ห้องเรียน</h1>
          <p className="mb-0 mt-1 text-[13px]" style={{ color: lg.muted }}>
            เลือกวิชาที่ลงทะเบียนไว้ เพื่อดูบทเรียน ทำงาน และตรวจคะแนน
          </p>
        </div>

        <section aria-label="วิชาที่ลงทะเบียน" style={panelStyle}>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3 px-6 py-4" style={{ borderBottom: `1px solid ${lg.ink}` }}>
            <h2 className="m-0 text-xl font-medium">วิชาที่ลงทะเบียน</h2>
            <span className="num text-[13px]" style={{ color: lg.muted }}>{enrolledCourses.length} วิชา</span>
          </div>
          {enrolledCourses.length === 0 ? (
            <div className="px-6 py-6">
              <p className="m-0 text-[15px]">ยังไม่ได้ลงทะเบียนวิชาใด</p>
              <p className="mb-4 mt-1 text-[13px]" style={{ color: lg.muted }}>
                ลงทะเบียนคอร์สก่อน จึงจะเข้าดูบทเรียนและงานในห้องเรียนได้
              </p>
              <button type="button" onClick={() => setTab("courses")} className={btn.base} style={btn.primary}>
                ดูคอร์สทั้งหมด →
              </button>
            </div>
          ) : (
            enrolledCourses.map((course, i) => (
              <button
                key={course.id}
                type="button"
                onClick={() => { setSelectedCourseId(course.id); setActiveLessonId(null); }}
                className="lg-row flex w-full cursor-pointer flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3.5 text-left"
                style={i === enrolledCourses.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
              >
                <span className="num w-8 text-[13px]" style={{ color: lg.accent }}>{String(i + 1).padStart(2, "0")}</span>
                <span className="min-w-0 flex-1 basis-56">
                  <span className="block truncate text-[15px]">{course.title}</span>
                  <span className="block text-[13px]" style={{ color: lg.muted }}>
                    {course.levelLabel || "ทุกชั้นเรียน"} · ครู{course.instructor}
                  </span>
                </span>
                <span className="flex w-44 items-center gap-3">
                  <span className="h-[3px] flex-1" style={{ backgroundColor: lg.track }}>
                    <span
                      className="lg-draw block h-full"
                      style={{ width: `${Math.min(100, Math.max(0, course.progress))}%`, backgroundColor: lg.accent }}
                    />
                  </span>
                  <span className="num w-10 text-right text-[13px]" style={{ color: lg.ink2 }}>{course.progress}%</span>
                </span>
                <span className="num text-xs" style={{ color: lg.accent }}>เข้าห้องเรียน →</span>
              </button>
            ))
          )}
        </section>
      </div>
    );
  }

  // STUDY AREA ROOM
  const currentCourse = courses.find(c => c.id === selectedCourseId);
  if (!currentCourse) return null;

  const allCourseAssignments = assignments.filter((assignment) => assignment.courseId === selectedCourseId);

  const checkLessonCompleted = (lesson: Lesson, _index?: number) => {
    const lAssignments = assignments.filter((a) => {
      if (a.courseId !== selectedCourseId) return false;
      return a.lessonId === lesson.id;
    });
    if (lAssignments.length > 0) {
      return lAssignments.every((a) =>
        submissions.some((s) => s.assignmentId === a.id && s.studentId === currentUserId)
      );
    }
    return completedLessonIds.includes(lesson.id);
  };

  const sequentialLessonLockMessage = (lessonId: string) => {
    const lesson = courseLessons.find(l => l.id === lessonId);
    const topic = courseTopics.find(t => t.id === lesson?.topicId);
    const chapter = courseChapters.find(ch => ch.id === topic?.chapterId);
    if (lesson?.isLocked === true || topic?.isLocked === true || chapter?.isLocked === true || !currentCourse?.sequentialLessons) return null;
    const lessonIdx = courseLessons.findIndex(l => l.id === lessonId);
    if (lessonIdx <= 0) return null;

    for (let i = 0; i < lessonIdx; i++) {
      const prevL = courseLessons[i];
      const prevCompleted = checkLessonCompleted(prevL, i);
      if (!prevCompleted) {
        return `เรียน “${prevL.title}” ให้เสร็จก่อนเพื่อปลดล็อก`;
      }
    }
    return null;
  };

  const getLessonLockInfo = (lessonId: string) => {
    const lesson = courseLessons.find(l => l.id === lessonId);
    const topic = courseTopics.find(t => t.id === lesson?.topicId);
    const chapter = courseChapters.find(ch => ch.id === topic?.chapterId);

    if (chapter?.isLocked === true) {
      return {
        isLocked: true,
        reason: "teacher" as const,
        message: `หน่วยการเรียน “${chapter.title}” ถูกล็อกโดยคุณครู`,
        hint: "ครูล็อกหน่วยการเรียนนี้ไว้",
      };
    }
    if (topic?.isLocked === true) {
      return {
        isLocked: true,
        reason: "teacher" as const,
        message: `หัวข้อ “${topic.title}” ถูกล็อกโดยคุณครู`,
        hint: "ครูล็อกหัวข้อนี้ไว้",
      };
    }
    if (lesson?.isLocked === true) {
      return {
        isLocked: true,
        reason: "teacher" as const,
        message: "บทเรียนนี้ถูกล็อกโดยคุณครู",
        hint: "ครูล็อกบทเรียนนี้ไว้",
      };
    }

    if (currentCourse?.sequentialLessons) {
      const seqMsg = sequentialLessonLockMessage(lessonId);
      if (seqMsg) {
        return {
          isLocked: true,
          reason: "sequential" as const,
          message: `บทเรียนนี้ถูกล็อก ${seqMsg}`,
          hint: seqMsg,
        };
      }
    }

    return {
      isLocked: false,
      reason: null,
      message: null,
      hint: null,
    };
  };

  const isLessonLocked = (lessonId: string) => {
    return getLessonLockInfo(lessonId).isLocked;
  };

  // Find active lesson (ensure not locked)
  const activeLesson = lessons.find(l => l.id === activeLessonId && !isLessonLocked(l.id)) || courseLessons.find(l => !isLessonLocked(l.id)) || null;
  const activeLessonIdResolved = activeLesson?.id || null;
  const firstUnlockedLessonId = courseLessons.find(l => !isLessonLocked(l.id))?.id || null;
  const courseAssignments = activeLessonIdResolved
    ? assignments.filter((assignment) => {
        if (assignment.courseId !== selectedCourseId) return false;
        if (assignment.lessonId) {
          return assignment.lessonId === activeLessonIdResolved;
        }
        return activeLessonIdResolved === firstUnlockedLessonId;
      })
    : [];

  const activeLessonHasTasks = courseAssignments.length > 0;
  const activeLessonTasksCompleted = activeLessonHasTasks && courseAssignments.every(a => submissions.some(s => s.assignmentId === a.id && s.studentId === currentUserId));

  const courseLessonsCount = courseLessons.length;
  const courseCompletedLessonsCount = courseLessons.filter((l, idx) => checkLessonCompleted(l, idx)).length;
  const courseSubmittedTasksCount = allCourseAssignments.filter((a) =>
    submissions.some((sub) => sub.assignmentId === a.id && sub.studentId === currentUserId)
  ).length;
  const realTimeProgress = courseLessonsCount > 0 ? Math.round((courseCompletedLessonsCount / courseLessonsCount) * 100) : 0;

  // Check if student is actively taking or reviewing a Quiz -> Render Full-Page Quiz View
  const activeQuizTask = selectedAssignmentId
    ? courseAssignments.find(a => a.id === selectedAssignmentId && a.type === "quiz")
    : null;

  if (activeQuizTask) {
    const sub = submissions.find(s => s.assignmentId === activeQuizTask.id && s.studentId === currentUserId);
    const effectiveSub = quizRetakingId === activeQuizTask.id ? undefined : sub;

    return (
      <div className="space-y-6 text-left lg-enter">
        <QuizPlayer
          key={activeQuizTask.id}
          activeTask={activeQuizTask}
          sub={effectiveSub}
          currentQuizQuestionIndex={currentQuizQuestionIndex}
          setCurrentQuizQuestionIndex={setCurrentQuizQuestionIndex}
          quizAnswers={quizAnswers}
          setQuizAnswers={setQuizAnswers}
          setSelectedAssignmentId={setSelectedAssignmentId}
          addSubmission={addSubmission}
          currentUserId={currentUserId}
          displayName={displayName}
          activeLessonId={activeLessonIdResolved}
        />
      </div>
    );
  }

  const lessonButtonProps = (l: Lesson, index: number) => {
    const lockInfo = getLessonLockInfo(l.id);
    return {
      title: l.title,
      active: !!activeLesson && l.id === activeLesson.id,
      done: checkLessonCompleted(l, index),
      lockInfo,
      onSelect: () => {
        if (lockInfo.isLocked) {
          toast.error(lockInfo.message || "บทเรียนนี้ถูกล็อก");
          return;
        }
        setActiveLessonId(l.id);
        setSelectedAssignmentId(null);
      },
    };
  };

  const roomTabs: { id: StudyTabId; label: string; selected: boolean }[] = [
    { id: "overview", label: "เนื้อหารายวิชา", selected: studyTab !== "scores" && studyTab !== "booking" },
    { id: "scores", label: "คะแนน", selected: studyTab === "scores" },
    { id: "booking", label: "จองเวลาเรียนส่วนตัว", selected: studyTab === "booking" },
  ];

  return (
    <div className="lg-enter flex flex-col gap-6 text-left">
      {/* Back + refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => { setSelectedCourseId(null); setActiveLessonId(null); setSelectedAssignmentId(null); }}
          className="num cursor-pointer text-xs hover:underline"
          style={{ color: lg.accent }}
        >
          ← ห้องเรียนทั้งหมด
        </button>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className={btn.base}
          style={btn.ghost}
          title="ดึงข้อมูลบทเรียนและงานล่าสุดจากเซิร์ฟเวอร์"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} strokeWidth={1.8} />
          {refreshing ? "กำลังอัปเดต…" : "รีเฟรชข้อมูล"}
        </button>
      </div>

      {/* Live now: one flat strip */}
      {activeLiveClass && (
        <section
          aria-label="ห้องเรียนสดที่เปิดอยู่"
          className="flex flex-wrap items-center gap-x-5 gap-y-3 px-6 py-4"
          style={{ backgroundColor: lg.ink, color: lg.onInk, borderRadius: 6 }}
        >
          <span className="num flex items-center gap-2 text-xs">
            <span aria-hidden="true" className="lg-pulse inline-block h-2 w-2 rounded-full" style={{ backgroundColor: lg.accent }} />
            สดอยู่
          </span>
          <div className="min-w-0 flex-1 basis-56">
            <div className="truncate text-base font-medium">{activeLiveClass.title}</div>
            <div className="text-[13px] opacity-75">
              {activeLiveClass.host_name ? `ครู${activeLiveClass.host_name}` : "ห้องเรียนสด"}
              {activeLiveClass.description && ` · ${activeLiveClass.description}`}
            </div>
          </div>
          <JoinLiveClassButton
            liveClassId={activeLiveClass.id}
            roomName={activeLiveClass.room_name}
            displayName={displayName}
            isActive={true}
            variant="ledger"
          >
            เข้าห้องเรียนสด
          </JoinLiveClassButton>
        </section>
      )}

      {/* Course heading: title + what it is, with the running totals beside it */}
      <section aria-label="วิชา" className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0 flex-1 basis-80">
          <p className="num m-0 text-[13px]" style={{ color: lg.muted }}>
            {currentCourse.levelLabel || "ทุกชั้นเรียน"} · ครู{currentCourse.instructor}
          </p>
          <h1 className="m-0 mt-1.5 text-3xl font-medium leading-tight">{currentCourse.title}</h1>
          {currentCourse.description && (
            <p className="mb-0 mt-2 line-clamp-2 max-w-2xl text-[15px] leading-relaxed" style={{ color: lg.ink2 }}>
              {currentCourse.description}
            </p>
          )}
        </div>

        <dl className="m-0 flex shrink-0" style={{ ...panelStyle }}>
          {[
            { label: "บทที่เรียนแล้ว", value: `${courseCompletedLessonsCount}/${courseLessonsCount}` },
            { label: "งานที่ส่งแล้ว", value: `${courseSubmittedTasksCount}/${allCourseAssignments.length}` },
            { label: "ความคืบหน้า", value: courseLessonsCount > 0 ? `${realTimeProgress}%` : "–", bar: courseLessonsCount > 0 },
          ].map((cell, i) => (
            <div
              key={cell.label}
              className="min-w-24 px-5 py-3"
              style={i === 0 ? undefined : { borderLeft: `1px solid ${lg.lineSoft}` }}
            >
              <dt className="text-xs" style={{ color: lg.muted }}>{cell.label}</dt>
              <dd className="num m-0 mt-0.5 text-2xl font-medium" style={{ color: lg.ink }}>{cell.value}</dd>
              {cell.bar && (
                <div
                  className="mt-1.5 h-[3px]"
                  role="progressbar"
                  aria-valuenow={realTimeProgress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="ความคืบหน้าของวิชา"
                  style={{ backgroundColor: lg.track }}
                >
                  <div className="lg-draw h-full" style={{ width: `${realTimeProgress}%`, backgroundColor: lg.accent }} />
                </div>
              )}
            </div>
          ))}
        </dl>
      </section>

      {/* Course tabs */}
      <div role="tablist" aria-label="หมวดในห้องเรียน" className="-mb-2 flex gap-1 overflow-x-auto" style={{ borderBottom: `1px solid ${lg.line}` }}>
        {roomTabs.map(({ id, label, selected }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => setStudyTab(id)}
            className="shrink-0 cursor-pointer whitespace-nowrap px-3 pb-3 pt-2 text-[15px]"
            style={{
              color: selected ? lg.ink : lg.ink2,
              fontWeight: selected ? 500 : 300,
              borderBottom: `2px solid ${selected ? lg.ink : "transparent"}`,
              marginBottom: -1,
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {studyTab === "booking" ? (
        <PrivateLessonBookingCard key={currentCourse.id} course={currentCourse} />
      ) : (
        <>
          <CourseAnnouncements courseId={currentCourse.id} />

          {/* Course live classes (active & upcoming) */}
          {courseLiveClasses.length > 0 && (
            <section aria-label="ห้องเรียนสดประจำวิชา" style={panelStyle}>
              <PanelHead title="ห้องเรียนสดประจำวิชา" meta={`${courseLiveClasses.length} คาบ`} />
              {courseLiveClasses.map((lc, i) => (
                <div
                  key={lc.id}
                  className="lg-row flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3"
                  style={i === courseLiveClasses.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
                >
                  {lc.is_active ? (
                    <span
                      className="num w-28 shrink-0 rounded-[3px] px-1.5 text-center text-xs"
                      style={{ backgroundColor: lg.accent, color: lg.onAccent }}
                    >
                      สดอยู่
                    </span>
                  ) : (
                    <span className="num w-28 shrink-0 text-[13px]" style={{ color: lg.ink2 }}>
                      {lc.scheduled_at ? formatThaiShortDateTime(lc.scheduled_at) : "กำหนดการ"}
                    </span>
                  )}
                  <div className="min-w-0 flex-1 basis-56">
                    <div className="truncate text-[15px]">{lc.title}</div>
                    <div className="text-[13px]" style={{ color: lg.muted }}>
                      {lc.host_name ? `ครู${lc.host_name} · ` : ""}{lc.duration_minutes} นาที
                    </div>
                  </div>
                  <JoinLiveClassButton
                    liveClassId={lc.id}
                    roomName={lc.room_name}
                    displayName={displayName}
                    isActive={lc.is_active}
                    variant="ledger"
                  />
                </div>
              ))}
            </section>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-start">
            {/* Left: table of contents */}
            <nav
              aria-label="สารบัญบทเรียน"
              className="flex flex-col lg:sticky lg:top-24"
              style={panelStyle}
            >
              <PanelHead title="บทเรียน" meta={`${courseCompletedLessonsCount}/${courseLessonsCount}`} />
              {courseLessons.length === 0 ? (
                <p className="m-0 px-5 py-4 text-sm" style={{ color: lg.muted }}>วิชานี้ยังไม่มีบทเรียน</p>
              ) : courseChapters.length === 0 ? (
                <div className="max-h-80 overflow-y-auto py-1 lg:max-h-[calc(100vh-12rem)]">
                  {courseLessons.map((l, index) => (
                    <LessonRow key={l.id} label={String(index + 1)} {...lessonButtonProps(l, index)} />
                  ))}
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto lg:max-h-[calc(100vh-12rem)]">
                  {courseChapters.map((chap, cIdx) => {
                    const chapTopics = topics.filter(t => t.chapterId === chap.id);
                    return (
                      <div key={chap.id} style={cIdx === 0 ? undefined : { borderTop: `1px solid ${lg.lineSoft}` }}>
                        <div className="flex items-baseline gap-3 px-4 pb-1 pt-3.5">
                          <span className="num w-12 shrink-0 text-xs" style={{ color: lg.accent }}>
                            หน่วย {cIdx + 1}
                          </span>
                          <span className="text-sm font-medium leading-snug">{chap.title}</span>
                        </div>
                        {chapTopics.map((top, tIdx) => {
                          const topicLessons = lessons.filter(l => l.topicId === top.id && l.isPublished !== false);
                          return (
                            <div key={top.id}>
                              <div className="flex items-baseline gap-3 px-4 pb-0.5 pt-2">
                                <span className="num w-12 shrink-0 text-xs" style={{ color: lg.muted }}>
                                  {cIdx + 1}.{tIdx + 1}
                                </span>
                                <span className="text-[13px] leading-snug" style={{ color: lg.ink2 }}>{top.title}</span>
                              </div>
                              {topicLessons.map((l, index) => (
                                <LessonRow
                                  key={l.id}
                                  label={`${cIdx + 1}.${tIdx + 1}.${index + 1}`}
                                  {...lessonButtonProps(l, index)}
                                />
                              ))}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              )}
            </nav>

            {/* Right: lesson / scores */}
            <div className="min-w-0 space-y-6">
              {studyTab === "scores" ? (
                <CourseScoresPanel
                  assignments={allCourseAssignments}
                  submissions={submissions}
                  currentUserId={currentUserId}
                />
              ) : !activeLesson ? (
                <section style={panelStyle} className="px-6 py-8">
                  {courseLessons.length === 0 ? (
                    <>
                      <p className="m-0 text-[15px]">ยังไม่มีเนื้อหาบทเรียน</p>
                      <p className="mb-0 mt-1 text-[13px]" style={{ color: lg.muted }}>
                        ครูกำลังเตรียมเนื้อหาของวิชานี้ เมื่อเผยแพร่แล้วจะแสดงที่นี่
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="m-0 flex items-center gap-2 text-[15px]">
                        <Lock className="h-4 w-4" strokeWidth={1.6} /> บทเรียนถูกล็อกอยู่
                      </p>
                      <p className="mb-0 mt-1 max-w-lg text-[13px] leading-relaxed" style={{ color: lg.muted }}>
                        ครูล็อกบทเรียนในวิชานี้ไว้ หรือต้องเรียนบทก่อนหน้าให้เสร็จก่อน จึงจะเปิดดูเนื้อหาได้
                      </p>
                    </>
                  )}
                </section>
              ) : (
                <section key={activeLesson.id} className="lg-enter space-y-5 p-5 sm:p-6" style={panelStyle}>
                  <LessonOverviewPanel
                    activeLesson={activeLesson}
                    studyTab={studyTab}
                    setStudyTab={setStudyTab}
                    hasTasks={activeLessonHasTasks}
                    tasksCompleted={activeLessonTasksCompleted}
                  />

                  {studyTab === "tasks" && (
                    <div>
                      {selectedAssignmentId === null ? (
                        <TaskListPanel
                          courseAssignments={courseAssignments}
                          submissions={submissions}
                          currentUserId={currentUserId}
                          setSelectedAssignmentId={setSelectedAssignmentId}
                          setCurrentQuizQuestionIndex={setCurrentQuizQuestionIndex}
                          setQuizAnswers={setQuizAnswers}
                          setFileNameInput={setFileNameInput}
                          setQuizRetakingId={setQuizRetakingId}
                        />
                      ) : (
                        (() => {
                          const activeTask = courseAssignments.find(a => a.id === selectedAssignmentId)!;
                          const sub = submissions.find(s => s.assignmentId === activeTask.id && s.studentId === currentUserId);
                          // When retaking, hide the existing submission so QuizPlayer shows the interactive quiz
                          const effectiveSub = quizRetakingId === activeTask.id ? undefined : sub;

                          if (activeTask.type === "file") {
                            return (
                              <FileSubmissionPanel
                                activeTask={activeTask}
                                fileNameInput={fileNameInput}
                                setFileNameInput={setFileNameInput}
                                setSelectedAssignmentId={setSelectedAssignmentId}
                                addSubmission={addSubmission}
                                currentUserId={currentUserId}
                                displayName={displayName}
                                activeLessonId={activeLessonIdResolved}
                              />
                            );
                          }
                          return (
                            <QuizPlayer
                              key={activeTask.id}
                              activeTask={activeTask}
                              sub={effectiveSub}
                              currentQuizQuestionIndex={currentQuizQuestionIndex}
                              setCurrentQuizQuestionIndex={setCurrentQuizQuestionIndex}
                              quizAnswers={quizAnswers}
                              setQuizAnswers={setQuizAnswers}
                              setSelectedAssignmentId={setSelectedAssignmentId}
                              addSubmission={addSubmission}
                              currentUserId={currentUserId}
                              displayName={displayName}
                              activeLessonId={activeLessonIdResolved}
                            />
                          );
                        })()
                      )}
                    </div>
                  )}
                </section>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

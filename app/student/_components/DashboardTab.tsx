import React, { useState, useEffect, useMemo } from "react";
import { useUser, type Assignment, type Course, type Lesson } from "../../context/UserContext";
import { JoinLiveClassButton } from "../../components/JoinLiveClassButton";
import { type LiveClassData } from "../../components/LiveClassCard";
import { apiFetch } from "@/lib/api";
import { formatThaiShortDateTime } from "../../lib/date";
import { lg, panelStyle, btn, SectionHead } from "../../components/ledger";
import { getSubmissionDeadlineMs, isAssignmentOpen } from "./deadline";

type StudentTab = "dashboard" | "courses" | "study" | "profile";
type StudyTabId = "overview" | "resources" | "tasks" | "scores" | "booking";

interface DashboardTabProps {
  displayName: string;
  enrolledCourses: Course[];
  setTab: (tab: StudentTab) => void;
  setSelectedCourseId: React.Dispatch<React.SetStateAction<string | null>>;
  setActiveLessonId: React.Dispatch<React.SetStateAction<string | null>>;
  setStudyTab: React.Dispatch<React.SetStateAction<StudyTabId>>;
}

const linkBtn = "num cursor-pointer text-xs hover:underline";

function Row({ children, last }: { children: React.ReactNode; last?: boolean }) {
  return (
    <div
      className="lg-row flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3.5"
      style={last ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
    >
      {children}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-6 py-5 text-sm" style={{ color: lg.muted }}>
      {children}
    </p>
  );
}

/** "ใน 2 วัน 4 ชม." / "ใน 35 นาที" — coarse on purpose, the task list shows the live countdown. */
function formatDueIn(ms: number): string {
  const minutes = Math.max(1, Math.round(ms / 60000));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return `อีก ${days} วัน${hours > 0 ? ` ${hours} ชม.` : ""}`;
  if (hours > 0) return `อีก ${hours} ชม. ${minutes % 60} นาที`;
  return `อีก ${minutes} นาที`;
}

function parseDurationMinutes(duration: string): number {
  const parts = duration.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
  if (!parts) return 0;
  const hours = Number(parts[3] ? parts[1] : 0);
  const minutes = Number(parts[3] ? parts[2] : parts[1]);
  const seconds = Number(parts[3] ? parts[3] : parts[2]);
  return hours * 60 + minutes + Math.round(seconds / 60);
}

export function DashboardTab({
  displayName, enrolledCourses, setTab, setSelectedCourseId, setActiveLessonId, setStudyTab,
}: DashboardTabProps) {
  const { assignments, submissions, chapters, topics, lessons, completedLessonIds, currentUserId } = useUser();
  const [liveClasses, setLiveClasses] = useState<LiveClassData[]>([]);
  const [liveLoading, setLiveLoading] = useState(true);
  // Captured once per mount so render stays pure.
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      apiFetch<{ activeLiveClasses: LiveClassData[] }>("/api/live-classes/active"),
      apiFetch<{ liveClasses: LiveClassData[] }>("/api/live-classes"),
    ])
      .then(([{ data: activeData }, { data: listData }]) => {
        if (cancelled) return;
        const merged = new Map<string, LiveClassData>();
        for (const lc of listData?.liveClasses ?? []) merged.set(lc.id, lc);
        for (const lc of activeData?.activeLiveClasses ?? []) merged.set(lc.id, { ...merged.get(lc.id), ...lc, is_active: true });
        setLiveClasses([...merged.values()]);
      })
      .catch((e) => console.warn("Failed to check live classes:", e))
      .finally(() => {
        if (!cancelled) setLiveLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const model = useMemo(() => {
    const enrolledIds = new Set(enrolledCourses.map((c) => c.id));
    const completed = new Set(completedLessonIds);
    const mySubmitted = new Set(
      submissions.filter((s) => s.studentId === currentUserId).map((s) => s.assignmentId),
    );

    // Lessons of a course in teaching order: chapter → topic → lesson, then lessons attached directly.
    const orderedLessons = (courseId: string): Lesson[] => {
      const chaps = chapters.filter((ch) => ch.courseId === courseId && ch.isPublished !== false);
      const ordered: Lesson[] = [];
      for (const chap of chaps) {
        for (const top of topics.filter((t) => t.chapterId === chap.id && t.isPublished !== false)) {
          ordered.push(...lessons.filter((l) => l.topicId === top.id && l.isPublished !== false));
        }
      }
      const topicIds = new Set(topics.filter((t) => chaps.some((ch) => ch.id === t.chapterId)).map((t) => t.id));
      const direct = lessons.filter(
        (l) =>
          l.isPublished !== false &&
          (l as { courseId?: string }).courseId === courseId &&
          !ordered.some((o) => o.id === l.id),
      );
      return chaps.length === 0
        ? lessons.filter((l) => l.isPublished !== false && (topicIds.has(l.topicId) || (l as { courseId?: string }).courseId === courseId))
        : [...ordered, ...direct];
    };

    // Same rule as the study room: a lesson with tasks is done when all are handed in.
    const lessonDone = (courseId: string, lesson: Lesson) => {
      const tasks = assignments.filter((a) => a.courseId === courseId && a.lessonId === lesson.id);
      if (tasks.length > 0) return tasks.every((a) => mySubmitted.has(a.id));
      return completed.has(lesson.id);
    };

    const lessonLockedByTeacher = (lesson: Lesson) => {
      const topic = topics.find((t) => t.id === lesson.topicId);
      const chapter = chapters.find((ch) => ch.id === topic?.chapterId);
      return lesson.isLocked === true || topic?.isLocked === true || chapter?.isLocked === true;
    };

    const perCourse = enrolledCourses.map((course) => {
      const all = orderedLessons(course.id);
      const remaining = all.filter((l) => !lessonDone(course.id, l));
      const next = remaining.find((l) => !lessonLockedByTeacher(l)) ?? null;
      return { course, next, remaining: remaining.length, total: all.length };
    });

    // "Where was I": the course furthest along that is not finished, else the first with something to do.
    const resumeCandidates = perCourse.filter((c) => c.next);
    const resume =
      [...resumeCandidates].sort((a, b) => b.course.progress - a.course.progress)[0] ?? null;

    const todo = assignments
      .filter(
        (a): a is Assignment =>
          enrolledIds.has(a.courseId) && !mySubmitted.has(a.id) && isAssignmentOpen(a, now),
      )
      .map((a) => ({
        assignment: a,
        course: enrolledCourses.find((c) => c.id === a.courseId)!,
        deadlineMs: getSubmissionDeadlineMs(a.closeAt, a.dueDate),
      }))
      .sort((a, b) => (a.deadlineMs ?? Infinity) - (b.deadlineMs ?? Infinity));

    let studyMinutes = 0;
    const courseOfLesson = new Map<string, string | undefined>();
    for (const l of lessons) {
      const topic = topics.find((t) => t.id === l.topicId);
      courseOfLesson.set(l.id, chapters.find((ch) => ch.id === topic?.chapterId)?.courseId);
    }
    for (const l of lessons) {
      const courseId = courseOfLesson.get(l.id);
      if (!completed.has(l.id) || !courseId || !enrolledIds.has(courseId)) continue;
      studyMinutes += (l.subLessons ?? []).reduce((sum, seg) => sum + parseDurationMinutes(seg.duration), 0);
    }

    const quizAssignments = new Map(
      assignments.filter((a) => a.type === "quiz" && enrolledIds.has(a.courseId)).map((a) => [a.id, a]),
    );
    const passedQuizzes = new Set(
      submissions
        .filter((s) => {
          const a = quizAssignments.get(s.assignmentId);
          return s.studentId === currentUserId && a && s.score !== undefined && s.score >= a.points * 0.5;
        })
        .map((s) => s.assignmentId),
    ).size;

    return { perCourse, resume, todo, studyMinutes, passedQuizzes };
  }, [assignments, chapters, completedLessonIds, currentUserId, enrolledCourses, lessons, now, submissions, topics]);

  const { perCourse, resume, todo, studyMinutes, passedQuizzes } = model;

  const liveNow = liveClasses.filter((lc) => lc.is_active);
  const upcoming = liveClasses
    .filter((lc) => {
      if (lc.is_active) return false;
      if (!lc.scheduled_at) return true;
      const start = new Date(lc.scheduled_at).getTime();
      return Number.isNaN(start) || start + lc.duration_minutes * 60000 >= now;
    })
    .sort(
      (a, b) =>
        (a.scheduled_at ? new Date(a.scheduled_at).getTime() : Infinity) -
        (b.scheduled_at ? new Date(b.scheduled_at).getTime() : Infinity),
    );
  const scheduleCount = liveNow.length + upcoming.length;

  const openStudy = (courseId: string, lessonId: string | null, studyTab: StudyTabId = "overview") => {
    setSelectedCourseId(courseId);
    setActiveLessonId(lessonId);
    setStudyTab(studyTab);
    setTab("study");
  };

  const hours = Math.floor(studyMinutes / 60);
  const mins = studyMinutes % 60;

  return (
    <div className="lg-stagger flex flex-col gap-8">
      {/* ── Live now: one flat strip, only while a room is open ─── */}
      {liveNow.length > 0 && (
        <section
          aria-label="ห้องเรียนสดที่เปิดอยู่"
          className="flex flex-wrap items-center gap-x-5 gap-y-3 px-6 py-4"
          style={{ backgroundColor: lg.ink, color: lg.onInk, borderRadius: 6 }}
        >
          <span className="num flex items-center gap-2 text-xs">
            <span
              aria-hidden="true"
              className="lg-pulse inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: lg.accent }}
            />
            สดอยู่
          </span>
          <div className="min-w-0 flex-1 basis-56">
            <div className="truncate text-base font-medium">{liveNow[0].title}</div>
            <div className="text-[13px] opacity-75">
              {liveNow[0].course_title ?? "ห้องเรียนสด"}
              {liveNow[0].host_name && ` · ครู${liveNow[0].host_name}`}
              {liveNow.length > 1 && ` · และอีก ${liveNow.length - 1} ห้อง`}
            </div>
          </div>
          <JoinLiveClassButton
            liveClassId={liveNow[0].id}
            roomName={liveNow[0].room_name}
            displayName={displayName}
            isActive={true}
            variant="ledger"
          >
            เข้าห้องเรียนสด
          </JoinLiveClassButton>
        </section>
      )}

      {/* ── Heading + one-line status ─────────────────────────── */}
      <section aria-label="สรุป">
        <h1 className="m-0 text-2xl font-medium">{displayName}</h1>
        <p className="num mt-1 text-[13px]" style={{ color: lg.muted }}>
          เรียนอยู่ {enrolledCourses.length} วิชา · งานที่ยังไม่ส่ง {todo.length} ชิ้น · ควิซที่ผ่าน {passedQuizzes} ชุด · เรียนสะสม{" "}
          {hours} ชม. {mins} นาที
        </p>
      </section>

      {/* ── 01 Continue ───────────────────────────────────────── */}
      <section aria-label="เรียนต่อ" style={panelStyle}>
        <SectionHead n={1} title="เรียนต่อ" />
        {enrolledCourses.length === 0 ? (
          <div className="px-6 py-6">
            <p className="m-0 text-[15px]">ยังไม่ได้ลงทะเบียนวิชาใด</p>
            <p className="mb-4 mt-1 text-[13px]" style={{ color: lg.muted }}>
              เลือกคอร์สที่ต้องการ แล้วลงทะเบียนเพื่อเริ่มเรียน ทำงาน และทำแบบทดสอบ
            </p>
            <button type="button" onClick={() => setTab("courses")} className={btn.base} style={btn.primary}>
              ดูคอร์สทั้งหมด →
            </button>
          </div>
        ) : resume ? (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-5">
            <div className="min-w-0 flex-1 basis-64">
              <div className="num text-xs" style={{ color: lg.muted }}>
                {resume.course.title}
              </div>
              <div className="mt-1 truncate text-lg font-medium">{resume.next!.title}</div>
              <div className="num mt-1 text-[13px]" style={{ color: lg.muted }}>
                เหลืออีก {resume.remaining} จาก {resume.total} บท
              </div>
            </div>
            <button
              type="button"
              className={btn.base}
              style={btn.primary}
              onClick={() => openStudy(resume.course.id, resume.next!.id)}
            >
              เรียนต่อ →
            </button>
          </div>
        ) : (
          <Empty>
            {perCourse.some((c) => c.total > 0)
              ? "เรียนครบทุกบทที่เปิดอยู่แล้ว — ถ้าครูเพิ่มบทใหม่จะแสดงที่นี่"
              : "วิชาที่ลงทะเบียนไว้ยังไม่มีบทเรียนที่เปิดให้เรียน"}
          </Empty>
        )}
      </section>

      {/* ── 02 To hand in ─────────────────────────────────────── */}
      <section aria-label="งานที่ต้องส่ง" style={panelStyle}>
        <SectionHead
          n={2}
          title="งานที่ต้องส่ง"
          meta={todo.length > 0 ? `${todo.length} ชิ้น` : undefined}
        />
        {todo.length === 0 ? (
          <Empty>ไม่มีงานหรือแบบทดสอบที่เปิดรับและยังไม่ได้ส่ง</Empty>
        ) : (
          <div>
            {todo.slice(0, 5).map(({ assignment: a, course, deadlineMs }, i, arr) => {
              const remaining = deadlineMs !== null ? deadlineMs - now : null;
              const urgent = remaining !== null && remaining <= 24 * 3600000;
              return (
                <Row key={a.id} last={i === arr.length - 1 && todo.length <= 5}>
                  <span
                    className="num w-28 shrink-0 text-[13px]"
                    style={{ color: urgent ? lg.danger : lg.ink2, fontWeight: urgent ? 500 : 400 }}
                  >
                    {remaining !== null ? formatDueIn(remaining) : "ไม่กำหนดส่ง"}
                  </span>
                  <div className="min-w-0 flex-1 basis-56">
                    <div className="truncate text-[15px]">{a.title}</div>
                    <div className="text-[13px]" style={{ color: lg.muted }}>
                      {course.title} · {a.type === "quiz" ? "แบบทดสอบ" : "ส่งไฟล์"} · {a.points} คะแนน
                    </div>
                  </div>
                  <button
                    type="button"
                    className={linkBtn}
                    style={{ color: lg.accent }}
                    onClick={() => openStudy(a.courseId, a.lessonId ?? null, "tasks")}
                  >
                    {a.type === "quiz" ? "ทำข้อสอบ →" : "ส่งงาน →"}
                  </button>
                </Row>
              );
            })}
            {todo.length > 5 && (
              <p className="num px-6 py-3 text-xs" style={{ color: lg.muted, borderTop: `1px solid ${lg.lineSoft}` }}>
                และอีก {todo.length - 5} ชิ้น — เปิดดูในห้องเรียนของแต่ละวิชา
              </p>
            )}
          </div>
        )}
      </section>

      {/* ── 03 Live classes ───────────────────────────────────── */}
      <section aria-label="ห้องเรียนสด" style={panelStyle}>
        <SectionHead n={3} title="ห้องเรียนสด" meta={scheduleCount > 0 ? `${scheduleCount} คาบ` : undefined} />
        {scheduleCount === 0 ? (
          <Empty>{liveLoading ? "กำลังโหลด…" : "ยังไม่มีคาบเรียนสดที่กำลังจะถึง"}</Empty>
        ) : (
          <div>
            {[...liveNow, ...upcoming].map((lc, i, arr) => (
              <Row key={lc.id} last={i === arr.length - 1}>
                {lc.is_active ? (
                  <span
                    className="num w-28 shrink-0 rounded-[3px] px-1.5 text-center text-xs"
                    style={{ backgroundColor: lg.accent, color: lg.onAccent }}
                  >
                    สดอยู่
                  </span>
                ) : (
                  <span className="num w-28 shrink-0 text-[13px]" style={{ color: lg.ink2 }}>
                    {lc.scheduled_at ? formatThaiShortDateTime(lc.scheduled_at) : "เร็วๆ นี้"}
                  </span>
                )}
                <div className="min-w-0 flex-1 basis-56">
                  <div className="truncate text-[15px]">{lc.title}</div>
                  <div className="text-[13px]" style={{ color: lg.muted }}>
                    {lc.course_title ?? "ห้องเรียนสด"}
                    {lc.host_name && ` · ครู${lc.host_name}`} · {lc.duration_minutes} นาที
                  </div>
                </div>
                <JoinLiveClassButton
                  liveClassId={lc.id}
                  roomName={lc.room_name}
                  displayName={displayName}
                  isActive={lc.is_active}
                  variant="ledger"
                />
              </Row>
            ))}
          </div>
        )}
      </section>

      {/* ── 04 Courses as a table of contents ─────────────────── */}
      <section aria-label="วิชาที่เรียน" style={panelStyle}>
        <SectionHead n={4} title="วิชาที่เรียน" meta={`${enrolledCourses.length} วิชา`}>
          <button type="button" className={linkBtn} style={{ color: lg.accent }} onClick={() => setTab("courses")}>
            คอร์สทั้งหมด →
          </button>
        </SectionHead>
        {enrolledCourses.length === 0 ? (
          <Empty>ยังไม่มีวิชาที่กำลังเรียน</Empty>
        ) : (
          <div>
            {perCourse.map(({ course, next, remaining, total }, i) => (
              <Row key={course.id} last={i === perCourse.length - 1}>
                <span className="num w-8 text-[13px]" style={{ color: lg.accent }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1 basis-56">
                  <div className="truncate text-[15px]">{course.title}</div>
                  <div className="text-[13px]" style={{ color: lg.muted }}>
                    {course.levelLabel || "ทุกชั้นเรียน"} · ครู{course.instructor}
                  </div>
                </div>
                <div className="flex w-44 items-center gap-3" title={`เรียนแล้ว ${total - remaining} จาก ${total} บท`}>
                  <div
                    className="h-[3px] flex-1"
                    role="progressbar"
                    aria-valuenow={course.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`ความคืบหน้า ${course.title}`}
                    style={{ backgroundColor: lg.track }}
                  >
                    <div
                      className="lg-draw h-full"
                      style={{ width: `${Math.min(100, Math.max(0, course.progress))}%`, backgroundColor: lg.accent }}
                    />
                  </div>
                  <span className="num w-10 text-right text-[13px]" style={{ color: lg.ink2 }}>
                    {course.progress}%
                  </span>
                </div>
                <button
                  type="button"
                  className={linkBtn}
                  style={{ color: lg.accent }}
                  onClick={() => openStudy(course.id, next?.id ?? null)}
                >
                  เข้าห้องเรียน →
                </button>
              </Row>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

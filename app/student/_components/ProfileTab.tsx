import React, { useMemo } from "react";
import { useUser, type StudentSubmission } from "../../context/UserContext";
import { lg, panelStyle, Initials, SectionHead } from "../../components/ledger";
import { formatThaiShortDateTime } from "../../lib/date";

interface ProfileTabProps {
  displayName: string;
}

function formatScore(score: number): string {
  return Number.isInteger(score) ? String(score) : score.toFixed(2);
}

const hasScore = (s: StudentSubmission) => typeof s.score === "number" && Number.isFinite(s.score);

/** Study record: what has been handed in and how each course is scoring so far. */
export function ProfileTab({ displayName }: ProfileTabProps) {
  const { courses, assignments, submissions, currentUserId } = useUser();

  const { recent, perCourse, handedIn, passedQuizzes } = useMemo(() => {
    const enrolled = courses.filter((c) => c.isEnrolled);
    const enrolledIds = new Set(enrolled.map((c) => c.id));
    const assignmentById = new Map(assignments.map((a) => [a.id, a]));
    const mine = submissions.filter((s) => s.studentId === currentUserId && assignmentById.has(s.assignmentId));

    // Latest attempt per assignment, same rule as the course score sheet.
    const latestByAssignment = new Map<string, StudentSubmission>();
    for (const s of mine) {
      const prev = latestByAssignment.get(s.assignmentId);
      if (!prev || s.submittedAt >= prev.submittedAt) latestByAssignment.set(s.assignmentId, s);
    }

    const perCourse = enrolled.map((course) => {
      const courseAssignments = assignments.filter((a) => a.courseId === course.id);
      let possible = 0;
      let earned = 0;
      let published = 0;
      let done = 0;
      for (const a of courseAssignments) {
        possible += Number(a.points || 0);
        const sub = latestByAssignment.get(a.id);
        if (sub) done += 1;
        if (sub && a.showScores !== false && hasScore(sub)) {
          earned += sub.score as number;
          published += 1;
        }
      }
      return { course, total: courseAssignments.length, done, possible, earned, published };
    });

    const quizIds = new Set(
      assignments.filter((a) => a.type === "quiz" && enrolledIds.has(a.courseId)).map((a) => a.id),
    );
    const passedQuizzes = new Set(
      mine
        .filter((s) => {
          const a = assignmentById.get(s.assignmentId);
          return quizIds.has(s.assignmentId) && a && hasScore(s) && (s.score as number) >= a.points * 0.5;
        })
        .map((s) => s.assignmentId),
    ).size;

    const recent = [...mine].sort((a, b) => b.submittedAt - a.submittedAt).slice(0, 10);
    return { recent, perCourse, handedIn: latestByAssignment.size, passedQuizzes };
  }, [assignments, courses, currentUserId, submissions]);

  return (
    <div className="lg-stagger flex flex-col gap-8 text-left">
      <section aria-label="สรุป" className="flex items-center gap-4">
        <Initials name={displayName} size={48} />
        <div>
          <h1 className="m-0 text-2xl font-medium">{displayName}</h1>
          <p className="num mb-0 mt-1 text-[13px]" style={{ color: lg.muted }}>
            ประวัติการเรียน · ส่งงานแล้ว {handedIn} ชิ้น · ควิซที่ผ่าน {passedQuizzes} ชุด
          </p>
        </div>
      </section>

      {/* 01 Scores by course */}
      <section aria-label="คะแนนรายวิชา" style={panelStyle}>
        <SectionHead n={1} title="คะแนนรายวิชา" meta={`${perCourse.length} วิชา`} />
        {perCourse.length === 0 ? (
          <p className="px-6 py-5 text-sm" style={{ color: lg.muted }}>ยังไม่ได้ลงทะเบียนวิชาใด</p>
        ) : (
          perCourse.map(({ course, total, done, possible, earned, published }, i) => {
            const percent = possible > 0 ? (earned / possible) * 100 : 0;
            return (
              <div
                key={course.id}
                className="lg-row flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3.5"
                style={i === perCourse.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
              >
                <span className="num w-8 text-[13px]" style={{ color: lg.accent }}>{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1 basis-56">
                  <div className="truncate text-[15px]">{course.title}</div>
                  <div className="num text-[13px]" style={{ color: lg.muted }}>
                    ส่งแล้ว {done}/{total} งาน · ประกาศคะแนน {published} งาน
                  </div>
                </div>
                <div className="flex w-44 items-center gap-3" title={`คิดจากคะแนนเต็มของงานทั้งหมด ${formatScore(possible)} คะแนน`}>
                  <div
                    className="h-[3px] flex-1"
                    role="progressbar"
                    aria-valuenow={Math.round(percent)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`คะแนนรวม ${course.title}`}
                    style={{ backgroundColor: lg.track }}
                  >
                    <div className="lg-draw h-full" style={{ width: `${Math.min(100, percent)}%`, backgroundColor: lg.accent }} />
                  </div>
                  <span className="num w-12 text-right text-[13px]" style={{ color: lg.ink2 }}>{percent.toFixed(0)}%</span>
                </div>
                <span className="num w-28 text-right text-[13px]" style={{ color: lg.ink }}>
                  {formatScore(earned)}
                  <span style={{ color: lg.muted }}> / {formatScore(possible)}</span>
                </span>
              </div>
            );
          })
        )}
      </section>

      {/* 02 Recent submissions */}
      <section aria-label="งานที่ส่งล่าสุด" style={panelStyle}>
        <SectionHead n={2} title="งานที่ส่งล่าสุด" meta={recent.length > 0 ? `${recent.length} รายการ` : undefined} />
        {recent.length === 0 ? (
          <p className="px-6 py-5 text-sm" style={{ color: lg.muted }}>ยังไม่เคยส่งงานหรือทำแบบทดสอบ</p>
        ) : (
          recent.map((sub, i) => {
            const a = assignments.find((x) => x.id === sub.assignmentId);
            const course = courses.find((c) => c.id === a?.courseId);
            const showScore = a?.showScores !== false && hasScore(sub);
            return (
              <div
                key={sub.id}
                className="lg-row flex flex-wrap items-center gap-x-5 gap-y-1.5 px-6 py-3.5"
                style={i === recent.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
              >
                <span className="num w-28 shrink-0 text-[13px]" style={{ color: lg.ink2 }}>
                  {formatThaiShortDateTime(sub.submittedAt)}
                </span>
                <div className="min-w-0 flex-1 basis-56">
                  <div className="truncate text-[15px]">{a?.title ?? "งานที่ถูกลบแล้ว"}</div>
                  <div className="text-[13px]" style={{ color: lg.muted }}>
                    {course?.title ?? "-"} · {sub.type === "quiz" ? "แบบทดสอบ" : "ส่งไฟล์"}
                  </div>
                </div>
                <span className="num text-[13px]" style={{ color: showScore ? lg.ink : lg.muted }}>
                  {showScore
                    ? `${formatScore(sub.score as number)} / ${formatScore(Number(a?.points ?? 0))}`
                    : a?.showScores === false
                      ? "รอประกาศคะแนน"
                      : "รอตรวจ"}
                </span>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}

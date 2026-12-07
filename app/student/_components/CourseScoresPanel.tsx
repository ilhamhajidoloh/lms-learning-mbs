import React, { useMemo } from "react";
import type { Assignment, StudentSubmission } from "../../context/UserContext";
import { lg, panelStyle, SectionHead } from "../../components/ledger";

interface CourseScoresPanelProps {
  assignments: Assignment[];
  submissions: StudentSubmission[];
  currentUserId: string | null;
}

function formatScore(score: number): string {
  return Number.isInteger(score) ? String(score) : score.toFixed(2);
}

export function CourseScoresPanel({ assignments, submissions, currentUserId }: CourseScoresPanelProps) {
  const scoreRows = useMemo(() => assignments.map((assignment) => {
    const latestSubmission = submissions
      .filter((submission) => submission.assignmentId === assignment.id && submission.studentId === currentUserId)
      .reduce<StudentSubmission | undefined>(
        (latest, submission) => !latest || submission.submittedAt >= latest.submittedAt ? submission : latest,
        undefined,
      );
    const score = latestSubmission?.score;
    const hasPublishedScore = assignment.showScores !== false && typeof score === "number" && Number.isFinite(score);
    return { assignment, latestSubmission, score: hasPublishedScore ? score : undefined };
  }), [assignments, currentUserId, submissions]);

  const totalPossible = scoreRows.reduce((total, { assignment }) => total + Number(assignment.points || 0), 0);
  const totalEarned = scoreRows.reduce((total, row) => total + (row.score ?? 0), 0);
  const percentage = totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0;
  const publishedScoreCount = scoreRows.filter((row) => row.score !== undefined).length;

  return (
    <section aria-label="ผลคะแนน" style={panelStyle} className="lg-enter">
      <SectionHead n={1} title="ผลคะแนน" meta={`${publishedScoreCount}/${scoreRows.length} งานที่ประกาศแล้ว`} />

      {/* Running total, like the bottom line of a gradebook */}
      <div className="px-6 py-5" style={{ borderBottom: `1px solid ${lg.lineSoft}` }}>
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
          <p className="num m-0 text-3xl font-medium" style={{ color: lg.ink }}>
            {formatScore(totalEarned)}
            <span className="text-lg" style={{ color: lg.muted }}> / {formatScore(totalPossible)}</span>
          </p>
          <p className="num m-0 text-lg" style={{ color: lg.accent }}>{percentage.toFixed(2)}%</p>
        </div>
        <div
          className="mt-3 h-[3px] max-w-md"
          role="progressbar"
          aria-valuenow={Math.round(percentage)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="คะแนนรวมคิดเป็นเปอร์เซ็นต์"
          style={{ backgroundColor: lg.track }}
        >
          <div className="lg-draw h-full" style={{ width: `${Math.min(100, percentage)}%`, backgroundColor: lg.accent }} />
        </div>
        <p className="mb-0 mt-2 text-[13px]" style={{ color: lg.muted }}>
          คิดจากคะแนนเต็มของงานทั้งหมดในรายวิชานี้ รวมงานที่ยังไม่ได้ส่งและยังไม่ประกาศคะแนน
        </p>
      </div>

      {scoreRows.length === 0 ? (
        <p className="px-6 py-5 text-sm" style={{ color: lg.muted }}>ยังไม่มีงานหรือแบบทดสอบในรายวิชานี้</p>
      ) : (
        <div>
          {scoreRows.map(({ assignment, latestSubmission, score }, i) => (
            <div
              key={assignment.id}
              className="lg-row flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3.5"
              style={i === scoreRows.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
            >
              <span className="num w-8 shrink-0 text-[13px]" style={{ color: lg.accent }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1 basis-56">
                <div className="text-[15px]">{assignment.title}</div>
                <div className="text-[13px]" style={{ color: lg.muted }}>
                  {assignment.type === "quiz" ? "แบบทดสอบ" : "ส่งไฟล์"} · {latestSubmission ? "ส่งแล้ว" : "ยังไม่ได้ส่ง"}
                </div>
              </div>
              <div className="num shrink-0 text-right">
                {score !== undefined ? (
                  <span className="text-lg font-medium" style={{ color: lg.ink }}>
                    {formatScore(score)}
                    <span className="text-[13px]" style={{ color: lg.muted }}> / {formatScore(Number(assignment.points || 0))}</span>
                  </span>
                ) : (
                  <span className="text-[13px]" style={{ color: lg.muted }}>
                    {assignment.showScores === false ? "รอประกาศคะแนน" : latestSubmission ? "รอตรวจคะแนน" : "ยังไม่มีคะแนน"}
                    <span className="ml-3">/ {formatScore(Number(assignment.points || 0))}</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

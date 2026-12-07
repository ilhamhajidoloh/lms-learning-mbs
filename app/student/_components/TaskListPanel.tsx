import React, { useEffect, useState } from "react";
import { tx, card } from "../../lib/theme";
import type { Assignment, StudentSubmission } from "../../context/UserContext";
import { useUser } from "../../context/UserContext";
import { lg, btn } from "../../components/ledger";
import { Lock, Clock } from "lucide-react";
import Swal from "sweetalert2";
import { formatThaiDate, formatThaiDateTime } from "../../lib/date";
import { getSubmissionDeadlineMs } from "./deadline";

interface TaskListPanelProps {
  courseAssignments: Assignment[];
  submissions: StudentSubmission[];
  currentUserId: string | null;
  setSelectedAssignmentId: React.Dispatch<React.SetStateAction<string | null>>;
  setCurrentQuizQuestionIndex: React.Dispatch<React.SetStateAction<number>>;
  setQuizAnswers: React.Dispatch<React.SetStateAction<Record<number, number | string | Record<number, number>>>>;
  setFileNameInput: React.Dispatch<React.SetStateAction<string>>;
  setQuizRetakingId: (id: string | null) => void;
}

function formatRemainingTime(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) return `${days} วัน ${hours} ชม.`;
  if (hours > 0) return `${hours} ชม. ${minutes} นาที`;
  return `${minutes}:${String(seconds).padStart(2, "0")} นาที`;
}

export function TaskListPanel({
  courseAssignments, submissions, currentUserId, setSelectedAssignmentId, setCurrentQuizQuestionIndex, setQuizAnswers, setFileNameInput, setQuizRetakingId,
}: TaskListPanelProps) {
  const { cancelFileSubmission } = useUser();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const handleCancelFile = async (a: Assignment, sub: StudentSubmission) => {
    const result = await Swal.fire({
      title: "ยกเลิกการส่งไฟล์?",
      text: "ไฟล์ที่ส่งไว้จะถูกลบออก และต้องส่งใหม่อีกครั้ง",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "ยกเลิกการส่ง",
      cancelButtonText: "กลับ",
      confirmButtonColor: "#ef4444",
      background: card.style.background ? String(card.style.background) : undefined,
      color: tx.primary,
    });
    if (!result.isConfirmed) return;
    await cancelFileSubmission(sub.id);
  };

  return (
    <div className="lg-enter">
      <p className="num m-0 pb-2 text-xs" style={{ color: lg.muted }}>งานและแบบทดสอบในบทเรียนนี้</p>
      {courseAssignments.length === 0 ? (
        <p className="m-0 py-4 text-sm" style={{ color: lg.muted }}>ไม่มีงานหรือแบบทดสอบที่ต้องส่งในบทเรียนนี้</p>
      ) : (
        <div style={{ borderTop: `1px solid ${lg.ink}` }}>
        {courseAssignments.map((a, index) => {
          const mySubs = submissions.filter(s => s.assignmentId === a.id && s.studentId === currentUserId);
          // Always show the most recent attempt, regardless of the API response order.
          const sub = mySubs.reduce<StudentSubmission | undefined>(
            (latest, candidate) => !latest || candidate.submittedAt >= latest.submittedAt ? candidate : latest,
            undefined,
          );
          const attemptCount = mySubs.length;
          // Per-assignment settings (fallback to show everything if not set)
          const showScores = a.showScores !== false;
          const quizReviewMode = a.quizReviewMode ?? "full";
          const attemptLimit = a.quizAttemptLimit ?? 0;

          // Scheduled open/close window
          const openAtMs = a.openAt ? new Date(a.openAt).getTime() : null;
          const deadlineMs = getSubmissionDeadlineMs(a.closeAt, a.dueDate);
          const notOpenYet = openAtMs !== null && nowMs < openAtMs;
          const alreadyClosed = deadlineMs !== null && nowMs > deadlineMs;
          const isOpen = a.isOpen !== false && !notOpenYet && !alreadyClosed;
          const quizExhausted = a.type === "quiz" && attemptLimit > 0 && attemptCount >= attemptLimit;
          const remainingMs = deadlineMs !== null ? deadlineMs - nowMs : null;

          let subStatusLabel = "ค้างส่งงาน";
          if (sub) {
            if (!showScores) {
              subStatusLabel = "ส่งแล้ว (รอประกาศคะแนน)";
            } else if (sub.type === "quiz") {
              const scoreText = sub.score !== undefined && sub.score !== null
                ? (typeof sub.score === "number" ? sub.score.toFixed(2) : sub.score)
                : "รอตรวจ";
              subStatusLabel = `ทำแล้วครั้งที่ ${attemptCount} (${scoreText}/${a.points})`;
            } else {
              if (sub.score !== undefined && sub.score !== null) {
                subStatusLabel = `ส่งแล้ว (${sub.score.toFixed(2)}/${a.points} คะแนน)`;
              } else if (sub.previousScore !== undefined && sub.previousScore !== null) {
                subStatusLabel = "ส่งแล้ว (แก้ไขไฟล์ - รอตรวจคะแนนใหม่)";
              } else {
                subStatusLabel = "ส่งแล้ว (รอตรวจคะแนน)";
              }
            }
          }

          const displayDeadline = a.closeAt ? formatThaiDateTime(a.closeAt) : formatThaiDate(a.dueDate);
          const windowLabel = notOpenYet
            ? `จะเปิดให้ทำวันที่ ${formatThaiDateTime(a.openAt)}`
            : alreadyClosed
              ? `หมดเวลาส่งแล้ว (ปิดรับส่งเมื่อ ${a.closeAt ? formatThaiDateTime(a.closeAt) : formatThaiDate(a.dueDate)})`
              : "";

          const submitted = !!sub;
          const statusColor = submitted ? lg.accent : !isOpen ? lg.muted : lg.ink2;
          const linkCls = "num inline-flex min-h-9 cursor-pointer items-center gap-1.5 px-1 text-xs hover:underline";
          const closedTag = (
            <span className="num inline-flex min-h-9 items-center gap-1.5 text-xs" style={{ color: lg.muted }}>
              <Lock className="h-3.5 w-3.5" strokeWidth={1.6} /> งานปิด
            </span>
          );

          return (
            <div
              key={a.id}
              className="lg-row flex flex-col gap-3 py-4"
              style={{
                borderBottom: `1px solid ${lg.lineSoft}`,
                opacity: isOpen || submitted ? 1 : 0.75,
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-x-5 gap-y-2">
                <div className="flex min-w-0 flex-1 basis-64 items-start gap-3">
                  <span className="num w-7 shrink-0 pt-0.5 text-[13px]" style={{ color: lg.accent }}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="num rounded-[3px] px-1.5 text-xs"
                        style={{ border: `1px solid ${lg.line}`, color: lg.ink2 }}
                      >
                        {a.type === "file" ? "ส่งไฟล์" : "ควิซ"}
                      </span>
                      <span className="text-[15px]" style={{ color: lg.ink }}>{a.title}</span>
                      {!isOpen && (
                        <span className="num inline-flex items-center gap-1 text-xs" style={{ color: alreadyClosed ? lg.danger : lg.muted }}>
                          {notOpenYet ? <Clock className="h-3 w-3" strokeWidth={1.6} /> : <Lock className="h-3 w-3" strokeWidth={1.6} />}
                          {notOpenYet ? "ยังไม่เปิด" : "ปิดอยู่"}
                        </span>
                      )}
                      {quizExhausted && (
                        <span className="num text-xs" style={{ color: lg.muted }}>ทำครบ {attemptLimit} ครั้งแล้ว</span>
                      )}
                    </div>
                    <p className="num m-0 text-[13px]" style={{ color: lg.muted }}>
                      กำหนดส่ง {displayDeadline} · เต็ม {a.points} คะแนน
                      {attemptLimit > 0 && a.type === "quiz" && ` · ทำได้ ${attemptLimit} ครั้ง`}
                    </p>
                    {!submitted && remainingMs !== null && remainingMs > 0 && (
                      <p
                        className="num m-0 flex items-center gap-1.5 text-[13px]"
                        style={{ color: remainingMs <= 3600000 ? lg.danger : lg.ink2, fontWeight: remainingMs <= 3600000 ? 500 : 400 }}
                      >
                        <Clock className="h-3.5 w-3.5" strokeWidth={1.6} /> เหลือเวลา {formatRemainingTime(remainingMs)}
                      </p>
                    )}
                    {windowLabel && (
                      <p className="m-0 text-[13px]" style={{ color: notOpenYet ? lg.ink2 : lg.danger }}>{windowLabel}</p>
                    )}
                  </div>
                </div>

                <span className="num shrink-0 text-[13px]" style={{ color: statusColor, fontWeight: submitted ? 500 : 400 }}>
                  {submitted ? "✓ " : ""}{subStatusLabel}
                </span>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 pl-10">
                {a.type === "quiz" ? (
                  <>
                    {sub && quizReviewMode !== "none" && (
                      <button
                        type="button"
                        onClick={() => {
                          const opened = window.open(`/student/quiz/${encodeURIComponent(a.id)}`, "_blank");
                          if (!opened) {
                            setSelectedAssignmentId(a.id);
                            setCurrentQuizQuestionIndex(0);
                          }
                        }}
                        className={btn.base}
                        style={btn.ghost}
                      >
                        {quizReviewMode === "answers_only" ? "ดูคำตอบของฉัน" : "ดูผลคะแนนและเฉลย"}
                      </button>
                    )}
                    {sub && isOpen && !quizExhausted ? (
                      <button
                        type="button"
                        onClick={() => {
                          const opened = window.open(`/student/quiz/${encodeURIComponent(a.id)}?retake=1`, "_blank");
                          if (!opened) {
                            setSelectedAssignmentId(a.id);
                            setQuizRetakingId(a.id);
                            setCurrentQuizQuestionIndex(0);
                            setQuizAnswers({});
                          }
                        }}
                        className={btn.base}
                        style={btn.primary}
                      >
                        ทำอีกครั้ง ({attemptLimit > 0 ? `${attemptCount}/${attemptLimit}` : `ครั้งที่ ${attemptCount + 1}`})
                      </button>
                    ) : !sub && isOpen ? (
                      <button
                        type="button"
                        onClick={() => {
                          const opened = window.open(`/student/quiz/${encodeURIComponent(a.id)}`, "_blank");
                          if (!opened) {
                            setSelectedAssignmentId(a.id);
                            setCurrentQuizQuestionIndex(0);
                            setQuizAnswers({});
                          }
                        }}
                        className={btn.base}
                        style={btn.primary}
                      >
                        เริ่มทำข้อสอบ
                      </button>
                    ) : !isOpen && !sub ? closedTag : null}
                  </>
                ) : (
                  <>
                    {sub && (
                      <button
                        type="button"
                        onClick={() =>
                          Swal.fire({
                            icon: "info",
                            title: "ไฟล์การบ้านที่ส่ง",
                            text: sub.fileName || "ไม่มีชื่อไฟล์",
                            confirmButtonText: "ตกลง",
                          })
                        }
                        className={`${linkCls} break-all text-left`}
                        style={{ color: lg.muted }}
                        title="คลิกเพื่อดูข้อมูลไฟล์"
                      >
                        ไฟล์: <span className="underline" style={{ color: lg.ink2 }}>{sub.fileName}</span>
                      </button>
                    )}
                    {sub && isOpen && a.allowEditSubmission && (
                      <button
                        type="button"
                        onClick={() => { setSelectedAssignmentId(a.id); setFileNameInput(sub.fileName ?? ""); }}
                        className={linkCls}
                        style={{ color: lg.accent }}
                      >
                        แก้ไขไฟล์
                      </button>
                    )}
                    {sub && isOpen && a.allowCancelSubmission && (
                      <button
                        type="button"
                        onClick={() => handleCancelFile(a, sub)}
                        className={linkCls}
                        style={{ color: lg.danger }}
                      >
                        ยกเลิกการส่ง
                      </button>
                    )}
                    {!sub && isOpen ? (
                      <button
                        type="button"
                        onClick={() => { setSelectedAssignmentId(a.id); setFileNameInput(""); }}
                        className={btn.base}
                        style={btn.primary}
                      >
                        ส่งการบ้าน
                      </button>
                    ) : !isOpen && !sub ? closedTag : null}
                  </>
                )}
              </div>

              {a.type === "file" && sub?.teacherComment && sub.teacherComment.trim() && (
                <div
                  className="ml-10 px-4 py-3"
                  style={{ borderLeft: `2px solid ${lg.ink}`, backgroundColor: lg.ground }}
                >
                  <p className="num m-0 text-xs font-medium" style={{ color: lg.ink }}>
                    ความคิดเห็นจากผู้สอน
                  </p>
                  <p className="mb-0 mt-1 whitespace-pre-wrap text-sm leading-relaxed" style={{ color: lg.ink2 }}>
                    {sub.teacherComment}
                  </p>
                </div>
              )}
            </div>
          );
        })}
        </div>
      )}
    </div>
  );
}

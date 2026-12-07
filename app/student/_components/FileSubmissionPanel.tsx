import React, { useState } from "react";
import { Lock, Clock } from "lucide-react";
import { tx, card } from "../../lib/theme";
import { useUser, type Assignment, type StudentSubmission } from "../../context/UserContext";
import Swal from "sweetalert2";
import { formatThaiDateTime } from "../../lib/date";
import { lg, btn, inputClass, inputStyle } from "../../components/ledger";

interface FileSubmissionPanelProps {
  activeTask: Assignment;
  fileNameInput: string;
  setFileNameInput: React.Dispatch<React.SetStateAction<string>>;
  setSelectedAssignmentId: React.Dispatch<React.SetStateAction<string | null>>;
  addSubmission: (submission: StudentSubmission) => void;
  currentUserId: string | null;
  displayName: string;
  activeLessonId?: string | null;
}

const notice = (color: string): React.CSSProperties => ({
  border: `1px solid ${lg.line}`,
  borderLeft: `3px solid ${color}`,
  borderRadius: 4,
  backgroundColor: lg.surface,
});

export function FileSubmissionPanel({
  activeTask, fileNameInput, setFileNameInput, setSelectedAssignmentId, addSubmission, currentUserId, displayName, activeLessonId,
}: FileSubmissionPanelProps) {
  const { toggleLessonComplete, submissions, editFileSubmission, cancelFileSubmission } = useUser();
  const [isDragging, setIsDragging] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const existingSub = submissions.find(s => s.assignmentId === activeTask.id && s.studentId === currentUserId);
  const isEdit = !!existingSub;

  const [nowMs] = useState(() => Date.now());
  const openAtMs = activeTask.openAt ? new Date(activeTask.openAt).getTime() : null;
  const closeAtMs = activeTask.closeAt ? new Date(activeTask.closeAt).getTime() : null;
  const notOpenYet = openAtMs !== null && nowMs < openAtMs;
  const alreadyClosed = closeAtMs !== null && nowMs > closeAtMs;
  const isOpen = activeTask.isOpen !== false && !notOpenYet && !alreadyClosed;

  const canEdit = !isEdit || activeTask.allowEditSubmission === true;

  const handleSubmit = async () => {
    if (!isOpen || !canEdit) return;
    const name = fileNameInput.trim();
    if (!name) return;
    setSubmitted(true);
    if (isEdit) {
      await editFileSubmission(existingSub.id, name);
    } else {
      await addSubmission({
        id: Math.random().toString(),
        studentId: currentUserId || "",
        studentName: displayName,
        assignmentId: activeTask.id,
        type: "file",
        fileName: name,
        submittedAt: Date.now()
      });
      const targetLessonId = activeTask.lessonId || activeLessonId;
      if (targetLessonId) {
        toggleLessonComplete(targetLessonId, true);
      }
    }
    setTimeout(() => {
      setFileNameInput("");
      setSelectedAssignmentId(null);
    }, 600);
  };

  return (
    <div className="lg-enter space-y-5 p-5" style={{ border: `1px solid ${lg.line}`, borderRadius: 6, backgroundColor: lg.surface }}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="num m-0 text-xs" style={{ color: lg.muted }}>
            {isEdit ? "แก้ไขไฟล์ที่ส่งแล้ว" : "ส่งไฟล์การบ้าน"}
          </p>
          <h3 className="m-0 mt-0.5 text-lg font-medium">{activeTask.title}</h3>
        </div>
        <button
          type="button"
          onClick={() => setSelectedAssignmentId(null)}
          className="num cursor-pointer text-xs hover:underline"
          style={{ color: lg.accent }}
        >
          ← กลับไปรายการงาน
        </button>
      </div>

      {!isOpen && (
        <div className="flex items-center gap-2 px-3 py-2.5 text-sm" style={notice(lg.danger)}>
          {notOpenYet ? <Clock className="h-4 w-4 shrink-0" strokeWidth={1.6} /> : <Lock className="h-4 w-4 shrink-0" strokeWidth={1.6} />}
          <span>
            {notOpenYet
              ? `งานนี้จะเปิดรับส่งในวันที่ ${formatThaiDateTime(activeTask.openAt)}`
              : alreadyClosed
                ? `งานนี้ปิดรับการส่งแล้ว (หมดเวลาส่งเมื่อ ${formatThaiDateTime(activeTask.closeAt)})`
                : "งานนี้ปิดรับการส่งแล้ว (ผู้สอนปิดการรับส่ง)"}
          </span>
        </div>
      )}

      {isEdit && !activeTask.allowEditSubmission && (
        <div className="flex items-center gap-2 px-3 py-2.5 text-sm" style={notice(lg.muted)}>
          <Lock className="h-4 w-4 shrink-0" strokeWidth={1.6} />
          <span>ผู้สอนไม่อนุญาตให้แก้ไขไฟล์ที่ส่งแล้ว</span>
        </div>
      )}

      {isEdit && existingSub.fileName && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 text-sm" style={notice(lg.accent)}>
          <div className="flex min-w-0 items-center gap-2">
            <span style={{ color: lg.muted }}>ไฟล์ที่ส่งอยู่ตอนนี้</span>
            <span className="num truncate font-medium">{existingSub.fileName}</span>
          </div>
          {activeTask.allowCancelSubmission && isOpen && (
            <button
              type="button"
              className="num cursor-pointer text-xs hover:underline"
              style={{ color: lg.danger }}
              onClick={async () => {
                const confirmed = await Swal.fire({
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
                if (confirmed.isConfirmed) {
                  await cancelFileSubmission(existingSub.id);
                  setFileNameInput("");
                  setSelectedAssignmentId(null);
                }
              }}
            >
              ยกเลิกการส่ง
            </button>
          )}
        </div>
      )}

      <div>
        <p className="num m-0 text-xs" style={{ color: lg.muted }}>คำสั่งการบ้าน</p>
        <p className="mb-0 mt-1 whitespace-pre-line text-sm leading-relaxed" style={{ color: lg.ink2 }}>
          {activeTask.instructions || "ไม่มีคำสั่งเฉพาะ"}
        </p>
      </div>

      <div className="space-y-4">
        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const text = e.dataTransfer.getData("text");
            if (text) setFileNameInput(text);
          }}
          className="px-4 py-6 text-center"
          style={{
            border: `1.5px dashed ${isDragging ? lg.accent : lg.line}`,
            borderRadius: 4,
            backgroundColor: isDragging ? lg.selected : "transparent",
          }}
        >
          <p className="m-0 text-sm" style={{ color: lg.ink2 }}>ลากไฟล์มาวางที่นี่ หรือกรอกชื่อไฟล์ด้านล่าง</p>
          <p className="num mb-0 mt-1 text-xs" style={{ color: lg.muted }}>รองรับทุกนามสกุลไฟล์ (.pdf, .docx, .jpg, ฯลฯ)</p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="student-file-name" className="num text-xs" style={{ color: lg.muted }}>
            ชื่อไฟล์ หรือลิงก์ไฟล์ส่งงาน
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="student-file-name"
              type="text"
              value={fileNameInput}
              onChange={(e) => setFileNameInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && fileNameInput.trim()) handleSubmit(); }}
              placeholder="เช่น homework_lesson1.pdf หรือ ลิงก์ไดรฟ์"
              className={`${inputClass} lg-focus min-w-0 flex-1 basis-56`}
              style={inputStyle}
            />
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!fileNameInput.trim() || submitted || !isOpen || !canEdit}
              className={btn.base}
              style={btn.primary}
            >
              {submitted ? (isEdit ? "บันทึกแล้ว ✓" : "ส่งแล้ว ✓") : isEdit ? "บันทึกการแก้ไข" : "ส่งการบ้าน"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

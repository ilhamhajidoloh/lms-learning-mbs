"use client";

import React, { useMemo, useState } from "react";
import {
  Eye,
  EyeOff,
  Clock,
  PencilLine,
  Undo2,
  RotateCcw,
  Settings,
  X,
  Lock,
  Unlock,
  Save,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useUser, type Assignment, type StudentSubmission } from "../../context/UserContext";
import Swal from "sweetalert2";
import { toast } from "@/lib/swal";
import { formatThaiDate, formatThaiDateTime, isoToDateInput, isoToLocalInput } from "../../lib/date";
import { EditAssignmentModal } from "./EditAssignmentModal";
import { QuizEditorPanel } from "./QuizEditorPanel";
import { Portal } from "@/app/components/Portal";
import { lg, panelStyle, btn, SectionHead } from "@/app/components/ledger";

interface AssignmentsPanelProps {
  courseId: string;
  courseAssignments: Assignment[];
  assignments: Assignment[];
  submissions: StudentSubmission[];
  viewingAssignmentId: string | null;
  setViewingAssignmentId: (id: string | null) => void;
  setShowForm: (show: boolean) => void;
  selectedClass: string;
  readOnly: boolean;
}

interface AssignmentControlModalProps {
  assignment: Assignment | null;
  onClose: () => void;
}

function dueDateToClosingTime(dueDate?: string): string {
  const date = isoToDateInput(dueDate);
  return date ? `${date}T23:59` : "";
}

function AssignmentControlModal({ assignment: a, onClose }: AssignmentControlModalProps) {
  const { updateAssignmentSettings, toggleAssignmentOpen, updateAssignmentAdvancedSettings } = useUser();
  const [isOpenState, setIsOpenState] = useState(a ? a.isOpen !== false : true);
  const [showScores, setShowScores] = useState(a ? a.showScores !== false : true);
  const [quizReviewMode, setQuizReviewMode] = useState<"full" | "answers_only" | "none">(
    a ? (a.quizReviewMode ?? "full") : "full"
  );
  const [openAtInput, setOpenAtInput] = useState(a ? isoToLocalInput(a.openAt) : "");
  const [closeAtInput, setCloseAtInput] = useState(a ? isoToLocalInput(a.closeAt) || dueDateToClosingTime(a.dueDate) : "");
  const [attemptInput, setAttemptInput] = useState(a && a.quizAttemptLimit ? String(a.quizAttemptLimit) : "");
  const [allowEdit, setAllowEdit] = useState(a ? a.allowEditSubmission === true : false);
  const [allowCancel, setAllowCancel] = useState(a ? a.allowCancelSubmission === true : false);
  const [saving, setSaving] = useState(false);

  if (!a) return null;

  const QUIZ_REVIEW_OPTIONS: { value: "full" | "answers_only" | "none"; label: string; desc: string }[] = [
    { value: "full", label: "เฉลยเต็มรูปแบบ", desc: "นักเรียนเห็นคำตอบของตนเอง + เฉลยที่ถูกต้อง + คำอธิบาย" },
    { value: "answers_only", label: "เฉพาะคำตอบนักเรียน", desc: "แสดงเฉพาะคำตอบที่ตนเองเลือก โดยไม่เฉลยคำตอบที่ถูก" },
    { value: "none", label: "ปิดการดูผล", desc: "ไม่แสดงคำตอบหรือเฉลยใดๆ ทั้งสิ้น" },
  ];

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      await updateAssignmentSettings(a.id, showScores, quizReviewMode);
      await toggleAssignmentOpen(a.id, isOpenState);
      await updateAssignmentAdvancedSettings(a.id, {
        dueDate: closeAtInput ? closeAtInput.slice(0, 10) : undefined,
        allowEditSubmission: allowEdit,
        allowCancelSubmission: allowCancel,
        quizAttemptLimit: attemptInput ? Number(attemptInput) : 0,
        openAt: openAtInput ? new Date(openAtInput).toISOString() : "",
        closeAt: closeAtInput ? new Date(closeAtInput).toISOString() : "",
      });
      toast.success(`อัปเดตการตั้งค่าสำหรับ "${a.title}" เรียบร้อยแล้ว`);
      onClose();
    } catch {
      toast.error("เกิดข้อผิดพลาดในการบันทึกการตั้งค่า");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/60 backdrop-blur-md animate-fadeIn">
        <div className="w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-5 animate-scaleIn overflow-y-auto max-h-[90vh] text-left border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
          {/* Modal Header */}
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-base line-clamp-1">{a.title}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  ตั้งค่าการเปิด/ปิด สิทธิ์นักเรียน และการแสดงผลคะแนน
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Section 1: Submission availability */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isOpenState ? <Unlock className="h-4 w-4 text-emerald-500" /> : <Lock className="h-4 w-4 text-rose-500" />}
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">เปิดให้นักเรียนทำ/ส่งงาน</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    หากปิด นักเรียนจะไม่สามารถส่งงานหรือทำควิซได้
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpenState(!isOpenState)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                  isOpenState ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    isOpenState ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-200 dark:border-slate-800 pt-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <Clock className="h-3 w-3 text-emerald-500" /> เริ่มรับส่งงาน
                </label>
                <input
                  type="datetime-local"
                  value={openAtInput}
                  onChange={(e) => setOpenAtInput(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-[11px] bg-white dark:bg-slate-900 font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold flex items-center gap-1 text-slate-600 dark:text-slate-400">
                  <Clock className="h-3 w-3 text-rose-500" /> สิ้นสุดการรับส่งงาน
                </label>
                <input
                  type="datetime-local"
                  value={closeAtInput}
                  onChange={(e) => setCloseAtInput(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-[11px] bg-white dark:bg-slate-900 font-mono"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Score Display & Quiz Review */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {showScores ? <Eye className="h-4 w-4 text-emerald-500" /> : <EyeOff className="h-4 w-4 text-slate-400" />}
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">แสดงคะแนนให้นักเรียนเห็น</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    หากปิด นักเรียนจะเห็นสถานะ &ldquo;ส่งแล้ว (รอประกาศผล)&rdquo;
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowScores(!showScores)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                  showScores ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    showScores ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {a.type === "quiz" && (
              <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2">
                <label className="text-[10px] font-bold text-slate-600 dark:text-slate-400 block">
                  โหมดเฉลยแบบทดสอบ (Quiz Review Mode)
                </label>
                <div className="space-y-1.5">
                  {QUIZ_REVIEW_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all ${
                        quizReviewMode === opt.value
                          ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200"
                          : "border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      <input
                        type="radio"
                        name="quizReviewMode"
                        value={opt.value}
                        checked={quizReviewMode === opt.value}
                        onChange={() => setQuizReviewMode(opt.value)}
                        className="mt-0.5 text-emerald-600"
                      />
                      <div>
                        <p className="text-xs font-bold">{opt.label}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Section 3: File Submission Rules OR Quiz Attempt Limits */}
          {a.type === "file" && (
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <PencilLine className="h-4 w-4 text-indigo-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">อนุญาตให้แก้ไขไฟล์ที่ส่งแล้ว</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      นักเรียนสามารถอัปโหลดไฟล์ใหม่มาส่งแทนไฟล์เดิมได้
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAllowEdit(!allowEdit)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                    allowEdit ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      allowEdit ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-3">
                <div className="flex items-center gap-2">
                  <Undo2 className="h-4 w-4 text-rose-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">อนุญาตให้ยกเลิก/ลบการส่งไฟล์</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      นักเรียนสามารถกดลบไฟล์เดิมออกเพื่อส่งใหม่ได้
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAllowCancel(!allowCancel)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                    allowCancel ? "bg-rose-500" : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      allowCancel ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {a.type === "quiz" && (
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-purple-500" />
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">จำนวนครั้งที่ทำควิซได้</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    ระบุตัวเลข (เช่น 1, 2, 3) หรือเว้นว่างเพื่อทำได้ไม่จำกัด
                  </p>
                </div>
              </div>
              <input
                type="number"
                min={1}
                value={attemptInput}
                onChange={(e) => setAttemptInput(e.target.value)}
                placeholder="ไม่จำกัด"
                className="w-24 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold bg-white dark:bg-slate-900 text-right font-mono"
              />
            </div>
          )}

          {/* Modal Actions */}
          <div className="flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "กำลังบันทึก..." : "บันทึกการตั้งค่า"}</span>
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

export function AssignmentsPanel({
  courseId,
  courseAssignments,
  assignments,
  submissions,
  viewingAssignmentId,
  setViewingAssignmentId,
  setShowForm,
  selectedClass,
  readOnly,
}: AssignmentsPanelProps) {
  const router = useRouter();
  const { gradeSubmission, cancelSubmissionScore, deleteAssignment, lessons, topics, chapters, enrollments } = useUser();
  const [managingAssignment, setManagingAssignment] = useState<Assignment | null>(null);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [editingQuiz, setEditingQuiz] = useState<Assignment | null>(null);
  const [copyingQuiz, setCopyingQuiz] = useState<Assignment | null>(null);
  const [isCreatingQuiz, setIsCreatingQuiz] = useState<boolean>(false);

  const startCopyQuiz = (quiz: Assignment) => {
    if (readOnly) return;
    setCopyingQuiz({
      ...quiz,
      title: `${quiz.title} (สำเนา)`,
      questions: quiz.questions?.map((question) => ({
        ...question,
        options: question.options ? [...question.options] : undefined,
        correctIndices: question.correctIndices ? [...question.correctIndices] : undefined,
        matchingPairs: question.matchingPairs?.map((pair) => ({ ...pair })),
      })),
    });
  };

  const courseLessons = useMemo(() => {
    const courseChapterIds = new Set(
      chapters.filter((chapter) => chapter.courseId === courseId).map((chapter) => chapter.id)
    );
    const courseTopics = topics.filter((topic) => courseChapterIds.has(topic.chapterId));

    return courseTopics.flatMap((topic) =>
      lessons.filter(
        (lesson) => lesson.topicId === topic.id && (!lesson.targetGroup || selectedClass === "all" || lesson.targetGroup === selectedClass)
      )
    );
  }, [chapters, courseId, lessons, topics, selectedClass]);

  const groupedAssignments = useMemo(() => {
    const map = new Map<string, Assignment[]>();
    const unassigned: Assignment[] = [];

    courseAssignments.forEach((a) => {
      if (a.lessonId) {
        if (!map.has(a.lessonId)) {
          map.set(a.lessonId, []);
        }
        map.get(a.lessonId)!.push(a);
      } else {
        unassigned.push(a);
      }
    });

    const groups: {
      lessonId: string | null;
      lessonTitle: string;
      chapterTopicBreadcrumb?: string;
      items: Assignment[];
    }[] = [];

    map.forEach((items, lessonId) => {
      const l = courseLessons.find((item) => item.id === lessonId);
      const lessonTitle = l ? l.title : "บทเรียน (ID: " + lessonId + ")";

      let breadcrumb = "";
      if (l?.topicId) {
        const top = topics.find((t) => t.id === l.topicId);
        if (top) {
          const chap = chapters.find((ch) => ch.id === top.chapterId);
          if (chap) {
            breadcrumb = `${chap.title} › ${top.title}`;
          } else {
            breadcrumb = top.title;
          }
        }
      }

      groups.push({
        lessonId,
        lessonTitle,
        chapterTopicBreadcrumb: breadcrumb,
        items,
      });
    });

    if (unassigned.length > 0) {
      groups.push({
        lessonId: null,
        lessonTitle: "บทเรียนทั่วไป / งานรวมประจำวิชา",
        items: unassigned,
      });
    }

    return groups;
  }, [courseAssignments, courseLessons, topics, chapters]);

  const handleGradeFileSubmission = async (subId: string, currentScore: number | undefined | null, maxPoints: number) => {
    const { value: inputScore } = await Swal.fire({
      title: "ให้คะแนนงาน (ส่งไฟล์)",
      input: "number",
      inputLabel: `ระบุคะแนนที่ต้องการให้ (เต็ม ${maxPoints} คะแนน)`,
      inputValue: currentScore ?? maxPoints,
      showCancelButton: true,
      confirmButtonText: "บันทึกคะแนน",
      cancelButtonText: "ยกเลิก",
      inputValidator: (value) => {
        if (value === "" || value === null || value === undefined) {
          return "กรุณาระบุคะแนน!";
        }
        const num = Number(value);
        if (isNaN(num) || num < 0 || num > maxPoints) {
          return `คะแนนต้องอยู่ระหว่าง 0 ถึง ${maxPoints}`;
        }
        return null;
      },
    });

    if (inputScore !== undefined && inputScore !== null && inputScore !== "") {
      await gradeSubmission(subId, Number(inputScore));
    }
  };

  const handleGradeQuizSubmission = async (subId: string, currentScore: number | undefined | null, maxPoints: number) => {
    const { value: inputScore } = await Swal.fire({
      title: "แก้ไขคะแนนแบบทดสอบ (Quiz)",
      input: "number",
      inputLabel: `ระบุคะแนนที่ต้องการแก้ไข (เต็ม ${maxPoints} คะแนน)`,
      inputValue: currentScore ?? maxPoints,
      showCancelButton: true,
      confirmButtonText: "บันทึกคะแนน",
      cancelButtonText: "ยกเลิก",
      inputValidator: (value) => {
        if (value === "" || value === null || value === undefined) {
          return "กรุณาระบุคะแนน!";
        }
        const num = Number(value);
        if (isNaN(num) || num < 0 || num > maxPoints) {
          return `คะแนนต้องอยู่ระหว่าง 0 ถึง ${maxPoints}`;
        }
        return null;
      },
    });

    if (inputScore !== undefined && inputScore !== null && inputScore !== "") {
      await gradeSubmission(subId, Number(inputScore));
    }
  };

  const handleResetScore = async (subId: string, studentName: string) => {
    const confirmed = await Swal.fire({
      title: `ยกเลิกคะแนนของ ${studentName}?`,
      text: "คะแนนจะถูกรีเซ็ตเป็นสถานะยังไม่ได้ตรวจคะแนน",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "ยืนยันยกเลิกคะแนน",
      cancelButtonText: "ยกเลิก",
    });
    if (confirmed.isConfirmed) {
      await cancelSubmissionScore(subId);
    }
  };

  const handleDeleteAssignment = async (assignment: Assignment) => {
    if (readOnly) return;
    const relatedSubmissions = submissions.filter((submission) => submission.assignmentId === assignment.id).length;
    const itemLabel = assignment.type === "quiz" ? "ควิซ" : "งาน";
    const confirmed = await Swal.fire({
      icon: "warning",
      title: `ยืนยันการลบ${itemLabel}นี้?`,
      text: `“${assignment.title}” และประวัติการส่ง/การทำข้อสอบของนักเรียนทั้งหมด ${relatedSubmissions} รายการจะถูกลบออกอย่างถาวร`,
      showCancelButton: true,
      confirmButtonText: "ยืนยันลบถาวร",
      cancelButtonText: "ยกเลิก",
      confirmButtonColor: "#dc2626",
      focusCancel: true,
    });
    if (!confirmed.isConfirmed) return;

    const result = await deleteAssignment(assignment.id);
    if (result.success) {
      setViewingAssignmentId(null);
      setManagingAssignment(null);
    }
  };

  if (isCreatingQuiz) {
    return (
      <QuizEditorPanel
        isNew={true}
        courseId={courseId}
        onBack={() => setIsCreatingQuiz(false)}
        lessons={courseLessons}
      />
    );
  }

  if (copyingQuiz) {
    return (
      <QuizEditorPanel
        key={copyingQuiz.id}
        assignment={copyingQuiz}
        isNew={true}
        courseId={courseId}
        initialLessonId=""
        onBack={() => setCopyingQuiz(null)}
        lessons={courseLessons}
      />
    );
  }

  if (editingQuiz) {
    return (
      <QuizEditorPanel
        assignment={editingQuiz}
        onBack={() => setEditingQuiz(null)}
        lessons={courseLessons}
      />
    );
  }

  const linkBtn = "num cursor-pointer text-xs hover:underline";
  const toolBtn = `${btn.base} !min-h-8 !px-3 !text-[13px]`;
  const th = "px-4 py-3 text-left text-[13px] font-normal";
  const dueText = (assignment: Assignment) =>
    assignment.closeAt ? formatThaiDateTime(assignment.closeAt) : formatThaiDate(assignment.dueDate);
  const typeTag = (type: Assignment["type"]) => (
    <span
      className="num shrink-0 rounded-[3px] px-1.5 text-xs"
      style={
        type === "quiz"
          ? { backgroundColor: lg.ink, color: lg.onInk, border: `1px solid ${lg.ink}` }
          : { color: lg.ink2, border: `1px solid ${lg.line}` }
      }
    >
      {type === "quiz" ? "Quiz" : "ส่งไฟล์"}
    </span>
  );

  return (
    <div className="flex flex-col gap-5">
      {!viewingAssignmentId && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-[13px]" style={{ color: lg.muted }}>
            การบ้านส่งไฟล์ หรือแบบทดสอบที่ตรวจคะแนนอัตโนมัติ
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => setShowForm(true)} disabled={readOnly} className={btn.base} style={btn.ghost}>
              + งานส่งไฟล์
            </button>
            <button
              type="button"
              onClick={() => setIsCreatingQuiz(true)}
              disabled={readOnly}
              className={btn.base}
              style={btn.primary}
            >
              + แบบทดสอบ
            </button>
          </div>
        </div>
      )}

      {/* Submissions detail view */}
      {viewingAssignmentId ? (
        (() => {
          const activeAssignment = assignments.find((a) => a.id === viewingAssignmentId);
          if (!activeAssignment) return null;

          const activeSubmissions = submissions.filter((s) => s.assignmentId === viewingAssignmentId);
          const enrolledInCourse = enrollments.filter((e) => e.courseId === activeAssignment.courseId);

          const latestSubmissionsByStudent = new Map<string, StudentSubmission>();
          activeSubmissions.forEach((s) => {
            const existing = latestSubmissionsByStudent.get(s.studentId);
            if (!existing || s.submittedAt > existing.submittedAt) {
              latestSubmissionsByStudent.set(s.studentId, s);
            }
          });

          const uniqueSubmittingStudentsCount = latestSubmissionsByStudent.size;
          const totalCourseStudents = Math.max(enrolledInCourse.length, uniqueSubmittingStudentsCount, 1);
          const submissionRate = Math.min(100, Math.round((uniqueSubmittingStudentsCount / totalCourseStudents) * 100));

          const scoredSubs = Array.from(latestSubmissionsByStudent.values()).filter((s) => Number.isFinite(Number(s.score)));
          const classAverage =
            scoredSubs.length > 0
              ? (scoredSubs.reduce((acc, curr) => acc + Number(curr.score), 0) / scoredSubs.length).toFixed(1)
              : null;
          const ungradedCount = uniqueSubmittingStudentsCount - scoredSubs.length;

          const submissionRows = Array.from(latestSubmissionsByStudent.values()).map((submission) => ({
            id: submission.studentId,
            name: submission.studentName,
            submission,
          }));

          return (
            <div className="flex flex-col gap-5">
              <button
                type="button"
                onClick={() => setViewingAssignmentId(null)}
                className="num cursor-pointer self-start text-xs hover:underline"
                style={{ color: lg.accent }}
              >
                ← กลับรายการงาน
              </button>

              {/* Assignment summary */}
              <section aria-label="สรุปงาน" style={panelStyle}>
                <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4 px-6 py-5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      {typeTag(activeAssignment.type)}
                      <span className="num text-[13px]" style={{ color: lg.muted }}>
                        เต็ม {activeAssignment.points} · กำหนดส่ง {dueText(activeAssignment)}
                      </span>
                    </div>
                    <h3 className="m-0 mt-1.5 text-xl font-medium">{activeAssignment.title}</h3>
                  </div>

                  {!readOnly && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        className={toolBtn}
                        style={btn.ghost}
                        onClick={() =>
                          activeAssignment.type === "quiz"
                            ? setEditingQuiz(activeAssignment)
                            : setEditingAssignment(activeAssignment)
                        }
                      >
                        {activeAssignment.type === "quiz" ? "แก้ไขควิซ" : "แก้ไขงาน"}
                      </button>
                      {activeAssignment.type === "quiz" && (
                        <button type="button" className={toolBtn} style={btn.ghost} onClick={() => startCopyQuiz(activeAssignment)}>
                          คัดลอก Quiz
                        </button>
                      )}
                      <button type="button" className={toolBtn} style={btn.ghost} onClick={() => setManagingAssignment(activeAssignment)}>
                        ตั้งค่า
                      </button>
                      <button type="button" className={toolBtn} style={btn.danger} onClick={() => handleDeleteAssignment(activeAssignment)}>
                        ลบ
                      </button>
                    </div>
                  )}
                </div>

                <div
                  className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))]"
                  style={{ borderTop: `1px solid ${lg.lineSoft}` }}
                >
                  <div className="px-6 py-4" style={{ borderRight: `1px solid ${lg.lineSoft}` }}>
                    <div className="text-[13px]" style={{ color: lg.muted }}>
                      ส่งแล้ว
                    </div>
                    <div className="num text-3xl font-medium leading-tight">
                      {uniqueSubmittingStudentsCount}
                      <span className="text-lg" style={{ color: lg.muted }}>
                        /{totalCourseStudents}
                      </span>
                    </div>
                    <div className="num text-xs" style={{ color: lg.muted }}>
                      {submissionRate}%
                    </div>
                  </div>
                  <div className="px-6 py-4" style={{ borderRight: `1px solid ${lg.lineSoft}` }}>
                    <div className="text-[13px]" style={{ color: lg.muted }}>
                      รอตรวจ
                    </div>
                    <div
                      className="num text-3xl font-medium leading-tight"
                      style={{ color: ungradedCount > 0 ? lg.accent : lg.ink }}
                    >
                      {ungradedCount}
                    </div>
                  </div>
                  <div className="px-6 py-4">
                    <div className="text-[13px]" style={{ color: lg.muted }}>
                      คะแนนเฉลี่ยทั้งห้อง
                    </div>
                    <div className="num text-3xl font-medium leading-tight">
                      {classAverage !== null ? classAverage : "–"}
                      {classAverage !== null && (
                        <span className="text-lg" style={{ color: lg.muted }}>
                          /{activeAssignment.points}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* Submissions table */}
              <section aria-label="รายชื่อนักเรียนที่ส่งงาน" style={panelStyle}>
                <SectionHead n={1} title="นักเรียนที่ส่งงาน" meta={`${submissionRows.length} คน`} />
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr style={{ borderBottom: `1px solid ${lg.line}`, color: lg.muted }}>
                        <th scope="col" className={th}>
                          นักเรียน
                        </th>
                        <th scope="col" className={th}>
                          เวลาส่ง
                        </th>
                        <th scope="col" className={th}>
                          คะแนน
                        </th>
                        <th scope="col" className={`${th} text-right`}>
                          <span className="sr-only">การจัดการ</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {submissionRows.map(({ id, name, submission }, rowIndex) => {
                        const hasScore = Number.isFinite(Number(submission.score));

                        return (
                          <tr
                            key={submission.id}
                            className="lg-row"
                            style={
                              rowIndex === submissionRows.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }
                            }
                          >
                            <td className="px-4 py-3">
                              <div>{name}</div>
                              <div className="num text-xs" style={{ color: lg.muted }}>
                                {id}
                              </div>
                            </td>
                            <td className="num px-4 py-3 text-[13px]" style={{ color: lg.ink2 }}>
                              {formatThaiDateTime(submission.submittedAt)}
                            </td>
                            <td className="num px-4 py-3">
                              {hasScore ? (
                                <>
                                  {Number(submission.score).toFixed(2)}
                                  <span style={{ color: lg.muted }}> / {activeAssignment.points}</span>
                                </>
                              ) : (
                                <span
                                  className="rounded-[3px] px-1.5 text-xs"
                                  style={{ backgroundColor: lg.accent, color: lg.onAccent }}
                                >
                                  รอตรวจ
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <span className="inline-flex items-center gap-4">
                                {activeAssignment.type === "quiz" ? (
                                  <button
                                    type="button"
                                    className={linkBtn}
                                    style={{ color: lg.accent }}
                                    onClick={() => router.push(`/teacher/review/${submission.id}`)}
                                  >
                                    ตรวจคำตอบรายข้อ →
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    className={linkBtn}
                                    style={{ color: lg.accent }}
                                    onClick={() =>
                                      handleGradeFileSubmission(submission.id, submission.score, activeAssignment.points)
                                    }
                                  >
                                    {hasScore ? "แก้ไขคะแนน →" : "ให้คะแนน →"}
                                  </button>
                                )}
                                {hasScore && (
                                  <button
                                    type="button"
                                    className={linkBtn}
                                    style={{ color: lg.danger }}
                                    title="รีเซ็ตคะแนน"
                                    onClick={() => handleResetScore(submission.id, name)}
                                  >
                                    รีเซ็ต
                                  </button>
                                )}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {submissionRows.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-6 py-6 text-sm" style={{ color: lg.muted }}>
                            ยังไม่มีนักเรียนส่งงานชิ้นนี้
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          );
        })()
      ) : groupedAssignments.length === 0 ? (
        <section style={panelStyle} aria-label="ยังไม่มีงาน">
          <div className="px-6 py-6">
            <p className="m-0 text-[15px]">ยังไม่มีงานมอบหมายหรือแบบทดสอบในวิชานี้</p>
            <p className="mb-0 mt-1 text-[13px]" style={{ color: lg.muted }}>
              ใช้ปุ่มด้านบนเพื่อสร้างงานส่งไฟล์ หรือแบบทดสอบที่คำนวณคะแนนอัตโนมัติ
            </p>
          </div>
        </section>
      ) : (
        groupedAssignments.map((group, idx) => (
          <section key={idx} aria-label={group.lessonTitle} style={panelStyle}>
            <SectionHead
              n={idx + 1}
              title={group.lessonTitle}
              meta={group.chapterTopicBreadcrumb ? `${group.chapterTopicBreadcrumb} · ${group.items.length} งาน` : `${group.items.length} งาน`}
            />
            <ul className="m-0 list-none p-0">
              {group.items.map((assignment, itemIndex) => {
                const isClosed = assignment.closeAt && new Date(assignment.closeAt).getTime() < Date.now();
                const latest = new Map<string, StudentSubmission>();
                for (const s of submissions) {
                  if (s.assignmentId !== assignment.id) continue;
                  const existing = latest.get(s.studentId);
                  if (!existing || s.submittedAt > existing.submittedAt) latest.set(s.studentId, s);
                }
                const subCount = latest.size;
                const ungraded = Array.from(latest.values()).filter((s) => !Number.isFinite(Number(s.score))).length;

                return (
                  <li
                    key={assignment.id}
                    className="lg-row flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3.5"
                    style={itemIndex === group.items.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
                  >
                    {typeTag(assignment.type)}
                    <div className="min-w-0 flex-1 basis-56">
                      <div className="truncate text-[15px]">{assignment.title}</div>
                      <div className="num text-xs" style={{ color: lg.muted }}>
                        กำหนดส่ง {dueText(assignment)}
                        {isClosed ? " · ปิดรับแล้ว" : ""}
                      </div>
                    </div>
                    <div className="num flex gap-x-5 text-[13px]" style={{ color: lg.ink2 }}>
                      <span>เต็ม {assignment.points}</span>
                      <span>ส่ง {subCount}</span>
                      {ungraded > 0 && <span style={{ color: lg.accent }}>รอตรวจ {ungraded}</span>}
                    </div>
                    <div className="flex items-center gap-4">
                      {!readOnly && (
                        <button
                          type="button"
                          className={linkBtn}
                          style={{ color: lg.ink2 }}
                          onClick={() => setManagingAssignment(assignment)}
                          title="ตั้งค่าและเปิด/ปิดงาน"
                        >
                          ตั้งค่า
                        </button>
                      )}
                      <button
                        type="button"
                        className={linkBtn}
                        style={{ color: lg.accent }}
                        onClick={() => setViewingAssignmentId(assignment.id)}
                      >
                        ตรวจงาน / ดูผล →
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ))
      )}

      {/* Control Settings Modal */}
      {managingAssignment && (
        <AssignmentControlModal
          assignment={managingAssignment}
          onClose={() => setManagingAssignment(null)}
        />
      )}

      {/* Edit File Assignment Modal */}
      {editingAssignment && (
        <EditAssignmentModal
          assignment={editingAssignment}
          lessons={courseLessons}
          onClose={() => setEditingAssignment(null)}
        />
      )}
    </div>
  );
}

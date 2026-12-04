"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  ArrowLeft,
  Users,
  Eye,
  EyeOff,
  BookOpen,
  Clock,
  PencilLine,
  Undo2,
  RotateCcw,
  Settings,
  X,
  Lock,
  Unlock,
  Check,
  Save,
  Copy,
  Trash2,
  HelpCircle,
  FileText,
  Award,
  ChevronRight,
  TrendingUp,
  Sliders,
  Calendar,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useUser, type Assignment, type StudentSubmission } from "../../context/UserContext";
import Swal from "sweetalert2";
import { toast } from "@/lib/swal";
import { formatThaiDate, formatThaiDateTime, isoToDateInput, isoToLocalInput } from "../../lib/date";
import { EditAssignmentModal } from "./EditAssignmentModal";
import { QuizEditorPanel } from "./QuizEditorPanel";
import { Portal } from "@/app/components/Portal";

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

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div>
          <h3 className="text-lg font-black tracking-tight text-slate-900 dark:text-white">
            งานและแบบทดสอบทั้งหมดในวิชานี้
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            สร้างการบ้านส่งไฟล์ (PDF/รูปภาพ) หรือชุดแบบทดสอบอัตโนมัติ (Quiz)
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowForm(true)}
            disabled={readOnly}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4 text-emerald-500" />
            <span>สร้างงานส่งไฟล์</span>
          </button>
          <button
            type="button"
            onClick={() => setIsCreatingQuiz(true)}
            disabled={readOnly}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all active:scale-95 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4" />
            <span>สร้างแบบทดสอบ (Quiz)</span>
          </button>
        </div>
      </div>

      {/* Submissions Detail View */}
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

          const submissionRows = Array.from(latestSubmissionsByStudent.values()).map((submission) => ({
            id: submission.studentId,
            name: submission.studentName,
            submission,
          }));

          return (
            <div className="space-y-6 text-left animate-fadeIn">
              <button
                onClick={() => setViewingAssignmentId(null)}
                className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-600 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>กลับหน้ารายการงานทั้งหมด</span>
              </button>

              {/* Assignment Summary Card */}
              <div className="p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        activeAssignment.type === "file"
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                          : "bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"
                      }`}
                    >
                      {activeAssignment.type === "file" ? "ส่งไฟล์การบ้าน" : "แบบทดสอบ Quiz"}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      คะแนนเต็ม {activeAssignment.points} คะแนน
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    {activeAssignment.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    กำหนดส่ง: {activeAssignment.closeAt ? formatThaiDateTime(activeAssignment.closeAt) : formatThaiDate(activeAssignment.dueDate)}
                  </p>
                </div>

                {!readOnly && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        if (activeAssignment.type === "quiz") {
                          setEditingQuiz(activeAssignment);
                        } else {
                          setEditingAssignment(activeAssignment);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-all cursor-pointer"
                    >
                      <PencilLine className="h-4 w-4 text-emerald-500" />
                      <span>{activeAssignment.type === "quiz" ? "แก้ไขควิซ" : "แก้ไขงาน"}</span>
                    </button>

                    {activeAssignment.type === "quiz" && (
                      <button
                        type="button"
                        onClick={() => startCopyQuiz(activeAssignment)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-purple-200 dark:border-purple-900/40 bg-purple-50/50 dark:bg-purple-950/30 text-xs font-bold text-purple-600 dark:text-purple-300 hover:bg-purple-100 transition-all cursor-pointer"
                      >
                        <Copy className="h-4 w-4" />
                        <span>คัดลอก Quiz</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setManagingAssignment(activeAssignment)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-all cursor-pointer"
                    >
                      <Settings className="h-4 w-4 text-indigo-500" />
                      <span>ตั้งค่า</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteAssignment(activeAssignment)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900/40 bg-rose-50/50 dark:bg-rose-950/30 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-100 transition-all cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>ลบ</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 text-center">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    ส่งงานแล้ว / ทั้งหมด
                  </p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                    {uniqueSubmittingStudentsCount} / {totalCourseStudents} คน
                  </p>
                </div>

                <div className="p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 text-center">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    อัตราการส่งงาน
                  </p>
                  <p className="text-2xl font-black text-emerald-500 mt-1">
                    {submissionRate}%
                  </p>
                </div>

                <div className="p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 text-center">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    คะแนนเฉลี่ยทั้งห้อง
                  </p>
                  <p className="text-2xl font-black text-indigo-500 mt-1">
                    {classAverage !== null ? `${classAverage} / ${activeAssignment.points}` : "รอตรวจ"}
                  </p>
                </div>
              </div>

              {/* Submissions Table */}
              <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    รายชื่อนักเรียนที่ส่งงาน ({submissionRows.length} คน)
                  </h4>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 dark:text-slate-500">
                        <th className="py-3 px-5 font-bold">นักเรียน</th>
                        <th className="py-3 px-4 font-bold">เวลาส่งงาน</th>
                        <th className="py-3 px-4 font-bold">สถานะคะแนน</th>
                        <th className="py-3 px-5 font-bold text-right">การจัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {submissionRows.map(({ id, name, submission }) => {
                        const hasScore = Number.isFinite(Number(submission.score));

                        return (
                          <tr key={submission.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/50 transition-colors">
                            <td className="py-3.5 px-5">
                              <p className="font-extrabold text-slate-900 dark:text-white">{name}</p>
                              <p className="text-[10px] text-slate-400 font-mono">ID: {id}</p>
                            </td>
                            <td className="py-3.5 px-4 text-slate-500 font-medium">
                              {formatThaiDateTime(submission.submittedAt)}
                            </td>
                            <td className="py-3.5 px-4">
                              {hasScore ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                                  {Number(submission.score).toFixed(2)} / {activeAssignment.points} คะแนน
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                                  รอตรวจให้คะแนน
                                </span>
                              )}
                            </td>
                            <td className="py-3.5 px-5 text-right space-x-2">
                              {activeAssignment.type === "quiz" ? (
                                <button
                                  type="button"
                                  onClick={() => router.push(`/teacher/review/${submission.id}`)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 transition-colors cursor-pointer"
                                >
                                  ตรวจคำตอบรายข้อ
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleGradeFileSubmission(submission.id, submission.score, activeAssignment.points)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 transition-colors cursor-pointer"
                                >
                                  {hasScore ? "แก้ไขคะแนน" : "ให้คะแนน"}
                                </button>
                              )}

                              {hasScore && (
                                <button
                                  type="button"
                                  onClick={() => handleResetScore(submission.id, name)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                                  title="รีเซ็ตคะแนน"
                                >
                                  รีเซ็ต
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                      {submissionRows.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-xs text-slate-400">
                            ยังไม่มีนักเรียนส่งงานชิ้นนี้
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          );
        })()
      ) : (
        /* Assignments by Group List */
        <div className="space-y-6">
          {groupedAssignments.length === 0 ? (
            <div className="p-12 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-center space-y-3">
              <div className="h-12 w-12 mx-auto rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <FileText className="h-6 w-6" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  ยังไม่มีงานมอบหมายหรือแบบทดสอบในวิชานี้
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  เลือกปุ่มด้านบนเพื่อสร้างงานส่งไฟล์ หรือสร้างแบบทดสอบคำนวณคะแนนอัตโนมัติ
                </p>
              </div>
            </div>
          ) : (
            groupedAssignments.map((group, idx) => (
              <div key={idx} className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    {group.lessonTitle}
                  </h4>
                  {group.chapterTopicBreadcrumb && (
                    <span className="text-[11px] text-slate-400">
                      ({group.chapterTopicBreadcrumb})
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {group.items.map((assignment) => {
                    const isQuiz = assignment.type === "quiz";
                    const isClosed = assignment.closeAt && new Date(assignment.closeAt).getTime() < Date.now();
                    const subCount = submissions.filter((s) => s.assignmentId === assignment.id).length;

                    return (
                      <div
                        key={assignment.id}
                        className="p-5 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                isQuiz
                                  ? "bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300"
                                  : "bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                              }`}
                            >
                              {isQuiz ? "Quiz" : "ส่งไฟล์"}
                            </span>
                            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                              {assignment.points} คะแนน
                            </span>
                          </div>

                          <h4 className="font-extrabold text-base text-slate-900 dark:text-white line-clamp-2">
                            {assignment.title}
                          </h4>

                          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            <span>
                              กำหนดส่ง: {assignment.closeAt ? formatThaiDateTime(assignment.closeAt) : formatThaiDate(assignment.dueDate)}
                            </span>
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            ส่งแล้ว {subCount} คน
                          </span>

                          <div className="flex items-center gap-1.5">
                            {!readOnly && (
                              <button
                                type="button"
                                onClick={() => setManagingAssignment(assignment)}
                                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                                title="ตั้งค่าและเปิด/ปิดงาน"
                              >
                                <Settings className="h-4 w-4" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => setViewingAssignmentId(assignment.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-emerald-50 hover:text-emerald-700 transition-colors cursor-pointer"
                            >
                              <span>ตรวจงาน / ดูผล</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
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

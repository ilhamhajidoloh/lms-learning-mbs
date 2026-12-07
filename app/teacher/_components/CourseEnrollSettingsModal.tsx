"use client";

import React, { useState } from "react";
import type { Course } from "../../context/UserContext";
import { lg, btn } from "../../components/ledger";
import { LedgerModal, Field, FormSection, SwitchRow, OptionCards, inputClass, inputStyle } from "../../components/LedgerModal";
import { toast } from "@/lib/swal";

interface CourseEnrollSettingsModalProps {
  selectedCourse: Course;
  setShowEnrollSettingsModal: (show: boolean) => void;
  updateCourseSettings: (
    courseId: string,
    isOpen: boolean,
    enrollCode: string | null,
    showScores?: boolean,
    sequentialLessons?: boolean,
    quizReviewMode?: "full" | "answers_only" | "none"
  ) => Promise<{ success: boolean; error?: string }>;
}

const QUIZ_REVIEW_OPTIONS: { value: "full" | "answers_only" | "none"; label: string; desc: string }[] = [
  { value: "full", label: "เปิดเฉลยเต็มรูปแบบ ", desc: "นักเรียนเห็นคำตอบของตนเอง + เฉลยที่ถูกต้อง + คำอธิบาย" },
  { value: "answers_only", label: "แสดงเฉพาะคำตอบของนักเรียน", desc: "นักเรียนเห็นเฉพาะคำตอบที่ตนเองเลือก โดยไม่มีเฉลยหรือคำอธิบาย" },
  { value: "none", label: "ปิดการดูผล ", desc: "นักเรียนไม่สามารถดูผลลัพธ์หรือเฉลยใดๆ ได้" },
];

export function CourseEnrollSettingsModal({
  selectedCourse,
  setShowEnrollSettingsModal,
  updateCourseSettings,
}: CourseEnrollSettingsModalProps) {
  const [isOpen, setIsOpen] = useState(!!selectedCourse.isOpen);
  const [enrollCode, setEnrollCode] = useState(selectedCourse.enrollCode || "");
  const [showScores, setShowScores] = useState(selectedCourse.showScores !== false);
  const [sequentialLessons, setSequentialLessons] = useState(!!selectedCourse.sequentialLessons);
  const [quizReviewMode, setQuizReviewMode] = useState<"full" | "answers_only" | "none">(
    selectedCourse.quizReviewMode ?? "full"
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const res = await updateCourseSettings(
      selectedCourse.id,
      isOpen,
      isOpen ? null : enrollCode.trim() || null,
      showScores,
      sequentialLessons,
      quizReviewMode
    );
    setSaving(false);
    if (res.success) {
      toast.success("บันทึกการตั้งค่าคอร์สเรียนเรียบร้อยแล้ว!");
      setShowEnrollSettingsModal(false);
    } else {
      toast.error(res.error || "เกิดข้อผิดพลาดในการบันทึก");
    }
  };

  const close = () => setShowEnrollSettingsModal(false);

  return (
    <LedgerModal
      title="สิทธิ์และการเรียนรู้ของคอร์ส"
      subtitle={selectedCourse.title}
      onClose={close}
      busy={saving}
      footer={
        <>
          <button type="button" onClick={close} disabled={saving} className={btn.base} style={btn.ghost}>
            ยกเลิก
          </button>
          <button type="button" onClick={handleSave} disabled={saving} className={btn.base} style={btn.primary}>
            {saving ? "กำลังบันทึก…" : "บันทึกการตั้งค่า"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <FormSection n={1} title="การเข้าเรียนและการลงทะเบียน">
          <SwitchRow
            label="เปิดลงทะเบียนเสรี"
            desc="นักเรียนกดเข้าเรียนวิชานี้ได้ทันทีโดยไม่ต้องใส่รหัส"
            checked={isOpen}
            onChange={setIsOpen}
          />
          {!isOpen && (
            <Field
              label="รหัสลงทะเบียนเข้าเรียน"
              htmlFor="enroll-code"
              hint="หากเว้นว่าง วิชาจะเป็นแบบส่วนตัว ครูต้องเพิ่มนักเรียนเองเท่านั้น"
            >
              <input
                id="enroll-code"
                type="text"
                value={enrollCode}
                onChange={(e) => setEnrollCode(e.target.value)}
                placeholder="เช่น MATH101"
                className={`${inputClass} num uppercase`}
                style={inputStyle}
              />
            </Field>
          )}
        </FormSection>

        <FormSection n={2} title="การแสดงผลคะแนนและลำดับการเรียน">
          <SwitchRow
            label="แสดงคะแนนให้นักเรียนเห็น"
            desc="หากปิด นักเรียนจะเห็นสถานะ “ส่งแล้ว (รอประกาศคะแนน)”"
            checked={showScores}
            onChange={setShowScores}
          />
          <SwitchRow
            label="บังคับเรียนตามลำดับบทเรียน"
            desc="ต้องเรียนบทก่อนหน้าให้เสร็จจึงจะปลดล็อกบทถัดไป"
            checked={sequentialLessons}
            onChange={setSequentialLessons}
          />
        </FormSection>

        <FormSection n={3} title="นโยบายการเฉลยแบบทดสอบ">
          <p className="m-0 text-xs" style={{ color: lg.muted }}>
            ค่าเริ่มต้นของทุกแบบทดสอบในคอร์สนี้ ตั้งค่ารายควิซแยกได้
          </p>
          <OptionCards name="courseQuizReviewMode" value={quizReviewMode} options={QUIZ_REVIEW_OPTIONS} onChange={setQuizReviewMode} />
        </FormSection>
      </div>
    </LedgerModal>
  );
}

"use client";

import React, { useState } from "react";
import type { Course, CourseLevelOption } from "../../context/UserContext";
import { lg, btn } from "../../components/ledger";
import { LedgerModal, Field, FormError, textareaClass, inputClass, inputStyle } from "../../components/LedgerModal";
import { CoverColorPicker } from "./CoverColorPicker";

interface CourseEditModalProps {
  course: Course;
  levels: CourseLevelOption[];
  onClose: () => void;
  updateCourseDetails: (
    id: string,
    data: Pick<Course, "title" | "description" | "level" | "levelLabel" | "gradientClass">
  ) => Promise<{ success: boolean; error?: string }>;
}

export function CourseEditModal({ course, levels, onClose, updateCourseDetails }: CourseEditModalProps) {
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description || "");
  const [level, setLevel] = useState(course.level);
  const [gradientClass, setGradientClass] = useState(course.gradientClass);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const selectedLevel =
      level === "all" ? { value: "all", label: "ทุกชั้นเรียน" } : levels.find((item) => item.value === level);
    if (!title.trim() || !selectedLevel) {
      setError("กรุณากรอกชื่อคอร์สและเลือกระดับชั้นเรียน");
      return;
    }
    setSaving(true);
    setError("");
    const result = await updateCourseDetails(course.id, {
      title: title.trim(),
      description: description.trim(),
      level: selectedLevel.value,
      levelLabel: selectedLevel.label,
      gradientClass,
    });
    setSaving(false);
    if (result.success) onClose();
    else setError(result.error || "ไม่สามารถบันทึกข้อมูลได้");
  };

  return (
    <LedgerModal
      title="แก้ไขรายละเอียดคอร์ส"
      onClose={onClose}
      busy={saving}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={saving} className={btn.base} style={btn.ghost}>
            ยกเลิก
          </button>
          <button type="submit" form="editCourseForm" disabled={saving} className={btn.base} style={btn.primary}>
            {saving ? "กำลังบันทึก…" : "บันทึกการแก้ไข"}
          </button>
        </>
      }
    >
      <form id="editCourseForm" onSubmit={save} className="flex flex-col gap-5">
        {error && <FormError>{error}</FormError>}

        <Field label="ชื่อคอร์สเรียน *" htmlFor="edit-course-title">
          <input
            id="edit-course-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            autoFocus
            className={inputClass}
            style={inputStyle}
          />
        </Field>

        <Field label="รายละเอียดคอร์ส" htmlFor="edit-course-desc">
          <textarea
            id="edit-course-desc"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            className={textareaClass}
            style={inputStyle}
          />
        </Field>

        <Field label="ระดับชั้นเรียน" htmlFor="edit-course-level">
          <select
            id="edit-course-level"
            value={level}
            onChange={(event) => setLevel(event.target.value)}
            required
            className={`${inputClass} cursor-pointer`}
            style={inputStyle}
          >
            <option value="all">ทุกชั้นเรียน</option>
            {levels.map((item) => (
              <option key={item.id} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>

        <div className="flex flex-col gap-1.5">
          <span className="text-[13px]" style={{ color: lg.muted }}>
            สีปกคอร์ส
          </span>
          <CoverColorPicker value={gradientClass} onChange={setGradientClass} />
          <p className="m-0 text-xs" style={{ color: lg.muted }}>
            นักเรียนจะเห็นสีนี้บนการ์ดคอร์สของตนเอง
          </p>
        </div>
      </form>
    </LedgerModal>
  );
}

"use client";

import React, { type FormEvent } from "react";
import type { CourseLevelOption } from "../../context/UserContext";
import { lg, btn } from "../../components/ledger";
import { LedgerModal, Field, FormError, textareaClass, inputClass, inputStyle } from "../../components/LedgerModal";
import { CoverColorPicker } from "./CoverColorPicker";

interface CourseCreationModalProps {
  setShowCourseForm: (show: boolean) => void;
  courseTitle: string;
  setCourseTitle: (v: string) => void;
  courseDesc: string;
  setCourseDesc: (v: string) => void;
  courseMode: "multi" | "single";
  setCourseMode: (v: "multi" | "single") => void;
  courseLevelValue: string;
  setCourseLevelValue: (v: string) => void;
  levels: CourseLevelOption[];
  courseGradient: string;
  setCourseGradient: (v: string) => void;
  courseSaving: boolean;
  courseError: string;
  handleCreateCourse: (e: FormEvent) => void;
}

const MODES = [
  { value: "multi" as const, label: "หลายชั้นเรียน", desc: "เปิดให้นักเรียนทุกชั้นเข้าเรียนได้ และแยกเนื้อหาตามชั้นได้" },
  { value: "single" as const, label: "เฉพาะชั้นเรียนเดียว", desc: "เจาะจงเฉพาะระดับชั้นที่เลือกเท่านั้น" },
];

export function CourseCreationModal({
  setShowCourseForm,
  courseTitle,
  setCourseTitle,
  courseDesc,
  setCourseDesc,
  courseMode,
  setCourseMode,
  courseLevelValue,
  setCourseLevelValue,
  levels,
  courseGradient,
  setCourseGradient,
  courseSaving,
  courseError,
  handleCreateCourse,
}: CourseCreationModalProps) {
  const close = () => setShowCourseForm(false);

  return (
    <LedgerModal
      title="สร้างคอร์สเรียนใหม่"
      subtitle="กรอกรายละเอียดเพื่อเริ่มเปิดห้องเรียนและเพิ่มเนื้อหา"
      onClose={close}
      busy={courseSaving}
      footer={
        <>
          <button type="button" onClick={close} disabled={courseSaving} className={btn.base} style={btn.ghost}>
            ยกเลิก
          </button>
          <button type="submit" form="createCourseForm" disabled={courseSaving} className={btn.base} style={btn.primary}>
            {courseSaving ? "กำลังสร้าง…" : "สร้างคอร์ส"}
          </button>
        </>
      }
    >
      <form id="createCourseForm" onSubmit={handleCreateCourse} className="flex flex-col gap-5">
        {courseError && <FormError>{courseError}</FormError>}

        <Field label="ชื่อคอร์สเรียน *" htmlFor="course-title">
          <input
            id="course-title"
            type="text"
            value={courseTitle}
            onChange={(e) => setCourseTitle(e.target.value)}
            required
            autoFocus
            placeholder="เช่น คณิตศาสตร์ ม.ปลาย: แคลคูลัสและการประยุกต์"
            className={inputClass}
            style={inputStyle}
          />
        </Field>

        <Field label="คำอธิบายรายวิชา" htmlFor="course-desc">
          <textarea
            id="course-desc"
            value={courseDesc}
            onChange={(e) => setCourseDesc(e.target.value)}
            rows={3}
            placeholder="จุดมุ่งหมาย เนื้อหาหลัก และผลลัพธ์การเรียนรู้"
            className={textareaClass}
            style={inputStyle}
          />
        </Field>

        <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
          <legend className="mb-1.5 p-0 text-[13px]" style={{ color: lg.muted }}>
            รูปแบบการรับนักเรียน
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {MODES.map((mode) => {
              const selected = courseMode === mode.value;
              return (
                <label
                  key={mode.value}
                  className="flex cursor-pointer flex-col gap-1 p-3.5"
                  style={{
                    border: `${selected ? 2 : 1}px solid ${selected ? lg.ink : lg.line}`,
                    borderRadius: 4,
                    backgroundColor: selected ? lg.selected : lg.surface,
                  }}
                >
                  <span className="flex items-center gap-2 text-[15px]">
                    <input
                      type="radio"
                      name="course-mode"
                      checked={selected}
                      onChange={() => setCourseMode(mode.value)}
                      style={{ accentColor: "var(--lg-accent)" }}
                    />
                    {mode.label}
                  </span>
                  <span className="pl-6 text-xs" style={{ color: lg.muted }}>
                    {mode.desc}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {courseMode === "single" && (
          <Field label="ระดับชั้นเรียน *" htmlFor="course-level">
            <select
              id="course-level"
              value={courseLevelValue}
              onChange={(e) => setCourseLevelValue(e.target.value)}
              required
              className={`${inputClass} cursor-pointer`}
              style={inputStyle}
            >
              <option value="" disabled>
                เลือกชั้นเรียน
              </option>
              {levels.map((level) => (
                <option key={level.id} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </Field>
        )}

        <div className="flex flex-col gap-1.5">
          <span className="text-[13px]" style={{ color: lg.muted }}>
            สีปกคอร์ส
          </span>
          <CoverColorPicker value={courseGradient} onChange={setCourseGradient} />
          <p className="m-0 text-xs" style={{ color: lg.muted }}>
            นักเรียนจะเห็นสีนี้บนการ์ดคอร์สของตนเอง
          </p>
        </div>
      </form>
    </LedgerModal>
  );
}

"use client";

import React, { useState } from "react";
import type { Course } from "../../context/UserContext";
import { lg, btn } from "../../components/ledger";
import { LedgerModal, Field, FormError, inputClass, inputStyle } from "../../components/LedgerModal";

interface EnrollModalProps {
  course: Course;
  /** The course needs an enrol code from the teacher. */
  requiresCode: boolean;
  onClose: () => void;
  onEnroll: (courseId: string, enrollCode?: string) => Promise<{ success: boolean; error?: string }>;
}

export function EnrollModal({ course, requiresCode, onClose, onEnroll }: EnrollModalProps) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (busy) return;
    const trimmed = code.trim();
    if (requiresCode && !trimmed) {
      setError("กรุณากรอกรหัสเข้าเรียนก่อนลงทะเบียน");
      return;
    }
    setBusy(true);
    setError(null);
    const result = await onEnroll(course.id, requiresCode ? trimmed : undefined);
    setBusy(false);
    if (result.success) onClose();
    else setError(result.error ?? "ลงทะเบียนไม่สำเร็จ");
  };

  return (
    <LedgerModal
      title="ลงทะเบียนเรียน"
      subtitle={course.title}
      onClose={onClose}
      maxWidth="max-w-md"
      busy={busy}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={busy} className={btn.base} style={btn.ghost}>
            ยกเลิก
          </button>
          <button type="submit" form="enroll-form" disabled={busy} className={btn.base} style={btn.primary}>
            {busy ? "กำลังลงทะเบียน…" : "ยืนยันลงทะเบียน"}
          </button>
        </>
      }
    >
      <form id="enroll-form" onSubmit={submit} className="flex flex-col gap-4">
        <p className="m-0 text-sm" style={{ color: lg.ink2 }}>
          {requiresCode
            ? "วิชานี้ต้องใช้รหัสเข้าเรียนจากครูผู้สอน"
            : `ลงทะเบียนเข้าเรียนวิชานี้ใช่หรือไม่? ครู${course.instructor}`}
        </p>
        {requiresCode && (
          <Field label="รหัสเข้าเรียน" htmlFor="enroll-code">
            <input
              id="enroll-code"
              autoFocus
              autoComplete="off"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError(null);
              }}
              placeholder="กรอกรหัสเข้าเรียน"
              className={`${inputClass} lg-focus num`}
              style={{ ...inputStyle, minHeight: 44, fontSize: 16 }}
            />
          </Field>
        )}
        {error && <FormError>{error}</FormError>}
      </form>
    </LedgerModal>
  );
}

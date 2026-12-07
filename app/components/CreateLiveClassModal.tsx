"use client";

import React, { useState } from "react";
import { apiFetch } from "@/lib/api";
import { toast } from "@/lib/swal";
import type { Course } from "../context/UserContext";
import type { LiveClassData } from "./LiveClassCard";
import { btn } from "./ledger";
import { LedgerModal, Field, textareaClass, inputClass, inputStyle } from "./LedgerModal";

interface CreateLiveClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (createdClass: LiveClassData) => void;
  courses: Course[];
  initialCourseId?: string;
}

export function CreateLiveClassModal({
  isOpen,
  onClose,
  onCreated,
  courses,
  initialCourseId = "",
}: CreateLiveClassModalProps) {
  const [courseId, setCourseId] = useState(initialCourseId || (courses[0]?.id ?? ""));
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledAt, setScheduledAt] = useState(() => {
    // Default to tomorrow 10:00 AM
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}T${pad(tomorrow.getHours())}:${pad(tomorrow.getMinutes())}`;
  });
  const [expectedDurationMin, setExpectedDurationMin] = useState(60);
  const [maxParticipants, setMaxParticipants] = useState<number | "">("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) {
      toast.warning("กรุณาเลือกคอร์สเรียน");
      return;
    }
    if (!title.trim()) {
      toast.warning("กรุณาระบุหัวข้อการสอนสด");
      return;
    }
    if (!scheduledAt) {
      toast.warning("กรุณาระบุวัน-เวลาที่เริ่มสอน");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await apiFetch<{ liveClass: LiveClassData }>("/api/live-classes", {
        method: "POST",
        body: JSON.stringify({
          course_id: courseId,
          title: title.trim(),
          description: description.trim() || undefined,
          scheduled_at: new Date(scheduledAt).toISOString(),
          duration_minutes: Number(expectedDurationMin) || 60,
        }),
      });

      if (error || !data) {
        throw new Error(error || "สร้างห้องเรียนสดไม่สำเร็จ");
      }

      toast.success("สร้างห้องเรียนสดสำเร็จแล้ว!");
      onCreated(data.liveClass);
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "เกิดข้อผิดพลาด";
      toast.error("สร้างห้องเรียนสดไม่สำเร็จ: " + msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LedgerModal
      title="สร้างห้องเรียนสด"
      subtitle="กำหนดการสอนสดผ่าน Jitsi Meet แบบไม่มีค่าใช้จ่าย"
      maxWidth="max-w-lg"
      onClose={onClose}
      busy={loading}
      footer={
        <>
          <button type="button" onClick={onClose} disabled={loading} className={btn.base} style={btn.ghost}>
            ยกเลิก
          </button>
          <button type="submit" form="createLiveClassForm" disabled={loading} className={btn.base} style={btn.primary}>
            {loading ? "กำลังสร้างห้อง…" : "สร้างห้องเรียนสด"}
          </button>
        </>
      }
    >
      <form id="createLiveClassForm" onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="วิชา / คอร์สเรียน *" htmlFor="live-course">
          <select
            id="live-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            required
            className={`${inputClass} cursor-pointer`}
            style={inputStyle}
          >
            {courses.length === 0 ? (
              <option value="">ไม่มีคอร์สเรียน</option>
            ) : (
              courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} ({c.levelLabel || c.level})
                </option>
              ))
            )}
          </select>
        </Field>

        <Field label="หัวข้อการสอนสด *" htmlFor="live-title">
          <input
            id="live-title"
            type="text"
            placeholder="เช่น เฉลยโจทย์เตรียมสอบเข้มข้น EP.1"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
            className={inputClass}
            style={inputStyle}
          />
        </Field>

        <Field label="รายละเอียดเพิ่มเติม" htmlFor="live-desc">
          <textarea
            id="live-desc"
            rows={2}
            placeholder="เนื้อหาที่สอนในคาบนี้"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={textareaClass}
            style={inputStyle}
          />
        </Field>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="วันและเวลาที่เริ่มเรียน" htmlFor="live-when">
            <input
              id="live-when"
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className={`${inputClass} num`}
              style={inputStyle}
            />
          </Field>
          <Field label="ระยะเวลา (นาที)" htmlFor="live-duration">
            <input
              id="live-duration"
              type="number"
              min={10}
              max={300}
              value={expectedDurationMin}
              onChange={(e) => setExpectedDurationMin(Number(e.target.value))}
              className={`${inputClass} num`}
              style={inputStyle}
            />
          </Field>
        </div>
      </form>
    </LedgerModal>
  );
}

export default CreateLiveClassModal;

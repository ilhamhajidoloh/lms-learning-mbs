"use client";

import React, { useMemo, useState } from "react";
import type { AppUser, CourseLevelOption, Enrollment } from "../../context/UserContext";
import { lg, btn } from "../../components/ledger";
import { LedgerModal, Field, OptionCards, inputClass, inputStyle } from "../../components/LedgerModal";
import { toast } from "@/lib/swal";

interface AddStudentModalProps {
  setShowAddStudentModal: (show: boolean) => void;
  appUsers: AppUser[];
  enrollments: Enrollment[];
  selectedCourseId: string | null;
  levels: CourseLevelOption[];
  teacherAddStudents: (courseId: string, studentIds: string[]) => Promise<{ success: boolean; error?: string }>;
}

export function AddStudentModal({
  setShowAddStudentModal,
  appUsers,
  enrollments,
  selectedCourseId,
  levels,
  teacherAddStudents,
}: AddStudentModalProps) {
  const [mode, setMode] = useState<"individual" | "class">("individual");
  const [levelFilter, setLevelFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [classLevel, setClassLevel] = useState("");
  const [saving, setSaving] = useState(false);

  const availableStudents = useMemo(() => {
    const enrolledIds = new Set(
      enrollments.filter((item) => item.courseId === selectedCourseId).map((item) => item.studentId)
    );
    return appUsers.filter((user) => user.role === "student" && !enrolledIds.has(user.id));
  }, [appUsers, enrollments, selectedCourseId]);

  const filteredStudents = useMemo(() => {
    return availableStudents.filter((student) => {
      const matchLevel = !levelFilter || student.studentLevel === levelFilter;
      const matchSearch =
        !searchQuery ||
        student.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.id.toLowerCase().includes(searchQuery.toLowerCase());
      return matchLevel && matchSearch;
    });
  }, [availableStudents, levelFilter, searchQuery]);

  const studentsInSelectedClass = useMemo(
    () => availableStudents.filter((student) => student.studentLevel === classLevel),
    [availableStudents, classLevel]
  );

  const availableStudentIds = new Set(availableStudents.map((student) => student.id));
  const selectedAvailableStudentIds = selectedStudentIds.filter((id) => availableStudentIds.has(id));
  const studentIdsToEnroll =
    mode === "individual" ? selectedAvailableStudentIds : studentsInSelectedClass.map((student) => student.id);

  const toggleStudent = (studentId: string) => {
    setSelectedStudentIds((current) =>
      current.includes(studentId) ? current.filter((id) => id !== studentId) : [...current, studentId]
    );
  };

  const close = () => setShowAddStudentModal(false);

  const handleEnroll = async () => {
    if (!selectedCourseId || studentIdsToEnroll.length === 0) return;
    setSaving(true);
    const result = await teacherAddStudents(selectedCourseId, studentIdsToEnroll);
    setSaving(false);
    if (result.success) {
      toast.success(`ดึงนักเรียนเข้าคอร์สเรียนสำเร็จแล้ว (${studentIdsToEnroll.length} คน)`);
      close();
    } else {
      toast.error(result.error || "ไม่สามารถเพิ่มนักเรียนได้");
    }
  };

  const submitLabel = saving ? "กำลังเพิ่ม…" : `เพิ่ม ${studentIdsToEnroll.length} คน`;
  const MODES = [
    { value: "individual" as const, label: "เลือกรายบุคคล", desc: "ค้นหาและเลือกได้หลายคน กรองตามชั้น" },
    { value: "class" as const, label: "ดึงยกชั้นเรียน", desc: "เพิ่มนักเรียนทั้งหมดของชั้นที่เลือกในครั้งเดียว" },
  ];

  return (
    <LedgerModal
      title="ดึงนักเรียนเข้าคอร์ส"
      subtitle="เพิ่มทีละคน หรือยกทั้งชั้นเข้าเรียนพร้อมกัน"
      onClose={close}
      busy={saving}
      footer={
        <>
          <button type="button" onClick={close} disabled={saving} className={btn.base} style={btn.ghost}>
            ยกเลิก
          </button>
          <button
            type="button"
            disabled={saving || studentIdsToEnroll.length === 0}
            onClick={handleEnroll}
            className={btn.base}
            style={btn.primary}
          >
            {submitLabel}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <OptionCards name="add-student-mode" value={mode} options={MODES} onChange={setMode} />

        {mode === "individual" ? (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label htmlFor="student-search-q" className="sr-only">
                  ค้นหานักเรียน
                </label>
                <input
                  id="student-search-q"
                  type="search"
                  placeholder="ค้นหาชื่อ หรือ username"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                />
              </div>
              <div>
                <label htmlFor="student-level-filter" className="sr-only">
                  กรองตามชั้นเรียน
                </label>
                <select
                  id="student-level-filter"
                  value={levelFilter}
                  onChange={(event) => setLevelFilter(event.target.value)}
                  className={`${inputClass} cursor-pointer`}
                  style={inputStyle}
                >
                  <option value="">ทุกชั้นเรียน</option>
                  {levels.map((level) => (
                    <option key={level.id} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between text-[13px]" style={{ color: lg.muted }}>
              <span className="num">
                เลือกแล้ว {selectedAvailableStudentIds.length} / {filteredStudents.length} คน
              </span>
              <button
                type="button"
                onClick={() =>
                  setSelectedStudentIds(
                    selectedAvailableStudentIds.length === filteredStudents.length ? [] : filteredStudents.map((s) => s.id)
                  )
                }
                className="num cursor-pointer text-xs hover:underline"
                style={{ color: lg.accent }}
              >
                {selectedAvailableStudentIds.length === filteredStudents.length ? "ล้างการเลือก" : "เลือกทั้งหมด"}
              </button>
            </div>

            <ul
              className="m-0 max-h-60 list-none overflow-y-auto p-0"
              style={{ border: `1px solid ${lg.line}`, borderRadius: 4 }}
            >
              {filteredStudents.map((student, i) => {
                const isChecked = selectedStudentIds.includes(student.id);
                return (
                  <li
                    key={student.id}
                    style={{
                      borderBottom: i === filteredStudents.length - 1 ? undefined : `1px solid ${lg.lineSoft}`,
                      backgroundColor: isChecked ? lg.selected : undefined,
                    }}
                  >
                    <label className="lg-row flex cursor-pointer items-center gap-3 px-3 py-2.5">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleStudent(student.id)}
                        style={{ accentColor: "var(--lg-accent)" }}
                      />
                      <span className="min-w-0 flex-1 truncate text-[15px]">
                        {student.displayName}
                        <span className="num ml-2 text-xs" style={{ color: lg.muted }}>
                          {student.username}
                        </span>
                      </span>
                      <span className="num text-xs" style={{ color: lg.muted }}>
                        {levels.find((level) => level.value === student.studentLevel)?.label ??
                          student.studentLevel ??
                          "ไม่ระบุชั้น"}
                      </span>
                    </label>
                  </li>
                );
              })}
              {filteredStudents.length === 0 && (
                <li className="px-4 py-6 text-sm" style={{ color: lg.muted }}>
                  ไม่พบนักเรียนที่ยังไม่ได้อยู่ในคอร์สนี้
                </li>
              )}
            </ul>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <Field label="ระดับชั้นเรียนที่จะดึงเข้าคอร์ส" htmlFor="class-level">
              <select
                id="class-level"
                value={classLevel}
                onChange={(event) => setClassLevel(event.target.value)}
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
            {classLevel && (
              <p
                className="m-0 px-3 py-2.5 text-sm"
                style={{ backgroundColor: lg.selected, border: `1px solid ${lg.line}`, borderRadius: 4 }}
              >
                จะเพิ่มนักเรียนที่ยังไม่อยู่ในคอร์สจำนวน <span className="num font-medium">{studentsInSelectedClass.length}</span> คน
              </p>
            )}
          </div>
        )}
      </div>
    </LedgerModal>
  );
}

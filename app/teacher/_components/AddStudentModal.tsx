"use client";

import React, { useMemo, useState } from "react";
import { X, Users, UserPlus, Check, Search, CheckSquare } from "lucide-react";
import type { AppUser, CourseLevelOption, Enrollment } from "../../context/UserContext";
import { Portal } from "@/app/components/Portal";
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

  return (
    <Portal>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/60 backdrop-blur-md animate-fadeIn">
        <div className="w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-white animate-scaleIn">
          {/* Header */}
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <UserPlus className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-black">ดึงนักเรียนเข้าคอร์สเรียน (Enroll Students)</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  เลือกเพิ่มนักเรียนทีละคน หรือดึงนักเรียนยกทั้งชั้นเข้าเรียนพร้อมกัน
                </p>
              </div>
            </div>
            <button
              onClick={close}
              disabled={saving}
              className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto flex-1 text-left space-y-5">
            {/* Mode Selector */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode("individual")}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                  mode === "individual"
                    ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-200 shadow-xs"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850"
                }`}
              >
                <UserPlus className="h-5 w-5 mb-2 text-emerald-500" />
                <p className="text-xs font-black">เลือกรายบุคคล (Individual)</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  ค้นหาและเลือกนักเรียนได้หลายคน กรองตามชั้น
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode("class")}
                className={`p-4 rounded-2xl border text-left cursor-pointer transition-all ${
                  mode === "class"
                    ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-200 shadow-xs"
                    : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850"
                }`}
              >
                <Users className="h-5 w-5 mb-2 text-indigo-500" />
                <p className="text-xs font-black">ดึงยกชั้นเรียน (Batch by Class)</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  เพิ่มนักเรียนทั้งหมดของชั้นเรียนที่เลือกในคลิกเดียว
                </p>
              </button>
            </div>

            {mode === "individual" ? (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="ค้นหาชื่อ หรือ username..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <select
                    value={levelFilter}
                    onChange={(event) => setLevelFilter(event.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                  >
                    <option value="">ทุกชั้นเรียน (All Levels)</option>
                    {levels.map((level) => (
                      <option key={level.id} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>เลือกแล้ว {selectedAvailableStudentIds.length} คน จากทั้งหมด {filteredStudents.length} คน</span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedStudentIds(
                        selectedAvailableStudentIds.length === filteredStudents.length
                          ? []
                          : filteredStudents.map((s) => s.id)
                      )
                    }
                    className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    {selectedAvailableStudentIds.length === filteredStudents.length ? "ล้างการเลือก" : "เลือกทั้งหมด"}
                  </button>
                </div>

                <div className="max-h-60 overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredStudents.map((student) => {
                    const isChecked = selectedStudentIds.includes(student.id);
                    return (
                      <label
                        key={student.id}
                        className={`flex items-center gap-3 p-3 cursor-pointer transition-colors ${
                          isChecked
                            ? "bg-emerald-50/60 dark:bg-emerald-950/20"
                            : "hover:bg-slate-50 dark:hover:bg-slate-850"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleStudent(student.id)}
                          className="h-4 w-4 rounded text-emerald-600"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {student.displayName}{" "}
                            <span className="font-normal text-slate-400">({student.username})</span>
                          </p>
                        </div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {levels.find((level) => level.value === student.studentLevel)?.label ??
                            student.studentLevel ??
                            "ไม่ระบุชั้น"}
                        </span>
                      </label>
                    );
                  })}
                  {filteredStudents.length === 0 && (
                    <p className="p-8 text-center text-xs text-slate-400">
                      ไม่พบนักเรียนที่ยังไม่ได้อยู่ในคอร์สนี้
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  เลือกระดับชั้นเรียนที่จะดึงเข้าคอร์ส
                </label>
                <select
                  value={classLevel}
                  onChange={(event) => setClassLevel(event.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold"
                >
                  <option value="" disabled>-- เลือกชั้นเรียน --</option>
                  {levels.map((level) => (
                    <option key={level.id} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>

                {classLevel && (
                  <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 text-xs text-emerald-900 dark:text-emerald-200">
                    จะเพิ่มนักเรียนที่ยังไม่อยู่ในคอร์สจำนวน <strong>{studentsInSelectedClass.length}</strong> คน
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-850">
            <button
              type="button"
              onClick={close}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              disabled={saving || studentIdsToEnroll.length === 0}
              onClick={handleEnroll}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              <span>{saving ? "กำลังเพิ่ม..." : `ยืนยันเพิ่ม ${studentIdsToEnroll.length} คน`}</span>
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

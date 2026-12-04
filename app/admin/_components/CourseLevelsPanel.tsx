import React, { useState } from "react";
import {
  BookOpen,
  Check,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  Layers,
  GraduationCap,
  Sparkles,
  Info,
} from "lucide-react";
import { apiFetch } from "../../../lib/api";
import { alert as swalAlert, toast } from "../../../lib/swal";
import { tx } from "../../lib/theme";
import type { Course, CourseLevelOption } from "../../context/UserContext";
import { EmptyState } from "../../components/EmptyState";
import { Portal } from "@/app/components/Portal";

interface CourseLevelsPanelProps {
  courses: Course[];
  levels: CourseLevelOption[];
  addLevel: (value: string, label: string) => Promise<{ success: boolean; error?: string }>;
  deleteLevel: (id: string) => Promise<{ success: boolean; error?: string }>;
  refreshData: () => Promise<void>;
}

interface CourseLevelFormState {
  id: string;
  level: string;
  levelLabel: string;
}

export function CourseLevelsPanel({
  courses,
  levels,
  addLevel,
  deleteLevel,
  refreshData,
}: CourseLevelsPanelProps) {
  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [form, setForm] = useState<CourseLevelFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [newLevelValue, setNewLevelValue] = useState("");
  const [newLevelLabel, setNewLevelLabel] = useState("");
  const [addingLevel, setAddingLevel] = useState(false);

  const filteredCourses = courses.filter((course) => {
    const query = search.toLowerCase();
    return (
      course.title.toLowerCase().includes(query) ||
      course.instructor.toLowerCase().includes(query) ||
      (course.levelLabel && course.levelLabel.toLowerCase().includes(query)) ||
      (course.level && course.level.toLowerCase().includes(query))
    );
  });

  const openEditor = (course: Course) => {
    setSelectedCourse(course);
    setForm({
      id: course.id,
      level: course.level,
      levelLabel: course.levelLabel || course.title,
    });
    setError("");
  };

  const closeEditor = () => {
    setSelectedCourse(null);
    setForm(null);
    setError("");
  };

  const handleLevelChange = (level: string) => {
    const preset = levels.find((item) => item.value === level);
    setForm((current) => {
      if (!current) return current;
      return {
        ...current,
        level,
        levelLabel: preset?.label ?? current.levelLabel,
      };
    });
  };

  const handleAddLevel = async (event: React.FormEvent) => {
    event.preventDefault();
    const value = newLevelValue.trim().toLowerCase();
    const label = newLevelLabel.trim();
    if (!value || !label) return;

    setAddingLevel(true);
    const { success } = await addLevel(value, label);
    setAddingLevel(false);
    if (success) {
      setNewLevelValue("");
      setNewLevelLabel("");
      toast.success("เพิ่มระดับชั้นเรียนสำเร็จ!");
    }
  };

  const handleDeleteLevel = async (id: string, label: string) => {
    const confirmed = await swalAlert.confirm(
      `ลบระดับชั้น "${label}"?`,
      "คอร์สที่ใช้ระดับนี้อยู่จะไม่ถูกลบ แต่จะไม่แสดงในตัวเลือกสร้างคอร์สใหม่อีกต่อไป"
    );
    if (!confirmed) return;
    const { success } = await deleteLevel(id);
    if (success) {
      toast.success("ลบระดับชั้นเรียบร้อยแล้ว");
    }
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form) return;

    const levelValue = form.level.trim();
    const levelLabel = form.levelLabel.trim();

    if (!levelValue || !levelLabel) {
      setError("กรุณากำหนดระดับและชื่อที่แสดงให้ครบถ้วน");
      return;
    }

    setSaving(true);
    setError("");
    const loadingToast = toast.loading("กำลังบันทึกระดับคอร์ส...");

    try {
      const { error: requestError } = await apiFetch("/api/courses", {
        method: "PUT",
        body: JSON.stringify({
          id: form.id,
          level: levelValue,
          levelLabel,
        }),
      });

      loadingToast.close();

      if (requestError) {
        setError("บันทึกไม่สำเร็จ: " + requestError);
        return;
      }

      toast.success("บันทึกระดับคอร์สสำเร็จ!");
      await refreshData();
      closeEditor();
    } catch (err: unknown) {
      loadingToast.close();
      const message = err instanceof Error ? err.message : "Unknown error";
      setError("บันทึกไม่สำเร็จ: " + message);
      swalAlert.error("บันทึกไม่สำเร็จ", message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* ── SECTION 1: MANAGE PRESETS ──────────────────────────── */}
      <div
        className="rounded-3xl border shadow-sm p-6 sm:p-7"
        style={{ backgroundColor: tx.surface, borderColor: tx.borderS }}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold" style={{ color: tx.primary }}>
                รายการระดับชั้นเรียนในระบบ
              </h2>
              <p className="text-xs mt-0.5" style={{ color: tx.muted }}>
                ระดับที่กำหนดที่นี่จะแสดงให้ครูและผู้ดูแลเลือกเมื่อสร้างหรือจัดการคอร์ส
              </p>
            </div>
          </div>
          <span
            className="px-3 py-1 rounded-full text-xs font-bold self-start md:self-auto"
            style={{ backgroundColor: tx.elevated, color: tx.secondary }}
          >
            {levels.length} ระดับชั้นที่เปิดใช้งาน
          </span>
        </div>

        {/* Existing levels chips */}
        <div className="flex flex-wrap gap-2.5 mb-6">
          {levels.length === 0 ? (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0" />
              <span>ยังไม่มีระดับชั้นในระบบ กรุณาเพิ่มระดับชั้นเรียนแรกจากฟอร์มด้านล่าง</span>
            </div>
          ) : (
            levels.map((lvl) => {
              const matchedCoursesCount = courses.filter((c) => c.level === lvl.value).length;

              return (
                <div
                  key={lvl.id}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all border group"
                  style={{
                    backgroundColor: tx.elevated,
                    borderColor: tx.borderS,
                    color: tx.primary,
                  }}
                >
                  <span className="h-2 w-2 rounded-full bg-indigo-500" />
                  <span>{lvl.label}</span>
                  <span className="text-[10px] font-mono opacity-60">({lvl.value})</span>
                  {matchedCoursesCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-500/10 text-indigo-500">
                      {matchedCoursesCount} คอร์ส
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteLevel(lvl.id, lvl.label)}
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    title={`ลบระดับ ${lvl.label}`}
                    aria-label={`ลบระดับ ${lvl.label}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Add New Level Inline Form */}
        <form
          onSubmit={handleAddLevel}
          className="p-4 rounded-2xl border flex flex-col md:flex-row items-center gap-3"
          style={{ backgroundColor: tx.elevated, borderColor: tx.borderS }}
        >
          <div className="w-full md:w-1/3">
            <input
              type="text"
              value={newLevelValue}
              onChange={(e) => setNewLevelValue(e.target.value)}
              placeholder="รหัสระดับ เช่น m4, p6"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              style={{
                backgroundColor: tx.surface,
                borderColor: tx.border,
                color: tx.primary,
              }}
            />
          </div>

          <div className="w-full md:flex-1">
            <input
              type="text"
              value={newLevelLabel}
              onChange={(e) => setNewLevelLabel(e.target.value)}
              placeholder="ชื่อที่แสดงผล เช่น มัธยมศึกษาปีที่ 4 (ม.4)"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              style={{
                backgroundColor: tx.surface,
                borderColor: tx.border,
                color: tx.primary,
              }}
            />
          </div>

          <button
            type="submit"
            disabled={addingLevel || !newLevelValue.trim() || !newLevelLabel.trim()}
            className="w-full md:w-auto px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>{addingLevel ? "กำลังเพิ่ม..." : "เพิ่มระดับชั้น"}</span>
          </button>
        </form>
      </div>

      {/* ── SECTION 2: COURSES LEVEL ASSIGNMENTS ───────────────── */}
      <div
        className="rounded-3xl border shadow-sm overflow-hidden"
        style={{ backgroundColor: tx.surface, borderColor: tx.borderS }}
      >
        <div
          className="px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          style={{ borderBottom: `1px solid ${tx.borderS}` }}
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold" style={{ color: tx.primary }}>
                จัดการระดับชั้นของแต่ละคอร์ส
              </h3>
              <p className="text-xs mt-0.5" style={{ color: tx.muted }}>
                กำหนดหรือแก้ไขประเภทชั้นเรียนให้กับคอร์สที่มีอยู่ในระบบ
              </p>
            </div>
          </div>

          {/* Course Search */}
          <div className="relative w-full md:w-80">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none"
              style={{ color: tx.faint }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อคอร์ส, ครู หรือระดับ..."
              className="w-full pl-9 pr-9 py-2 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all"
              style={{
                backgroundColor: tx.elevated,
                borderColor: tx.borderS,
                color: tx.primary,
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Courses Grid */}
        <div className="p-6">
          {filteredCourses.length === 0 ? (
            <EmptyState
              illustration="search"
              variant="compact"
              accent="slate"
              title="ไม่พบคอร์สที่ตรงกับเงื่อนไข"
              description={search ? `ไม่มีคอร์สที่ตรงกับคำค้นหา "${search}"` : "ยังไม่มีคอร์สในระบบ"}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCourses.map((course) => (
                <div
                  key={course.id}
                  className="rounded-3xl p-5 border flex flex-col justify-between gap-4 transition-all duration-200 card-hover-sm group"
                  style={{
                    backgroundColor: tx.elevated,
                    borderColor: tx.borderS,
                  }}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h4
                          className="font-bold text-sm leading-snug line-clamp-2 group-hover:text-rose-500 transition-colors"
                          style={{ color: tx.primary }}
                        >
                          {course.title}
                        </h4>
                        <p className="text-xs mt-1 font-medium" style={{ color: tx.muted }}>
                          ผู้สอน: {course.instructor}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 whitespace-nowrap">
                        {course.levelLabel || "ไม่ระบุ"}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                      <span
                        className="px-2 py-0.8 rounded-lg"
                        style={{ backgroundColor: tx.surface, color: tx.secondary }}
                      >
                        รหัส: {course.level || "-"}
                      </span>
                      <span
                        className="px-2 py-0.8 rounded-lg flex items-center gap-1"
                        style={{ backgroundColor: tx.surface, color: tx.secondary }}
                      >
                        <BookOpen className="h-3 w-3 text-indigo-500" />
                        {course.lessonsCount} บทเรียน
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openEditor(course)}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-2 hover:bg-slate-500/10 active:scale-95 cursor-pointer"
                    style={{
                      backgroundColor: tx.surface,
                      borderColor: tx.borderS,
                      color: tx.primary,
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5 text-indigo-500" />
                    <span>แก้ไขระดับชั้นของคอร์ส</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── COURSE LEVEL EDIT MODAL ────────────────────────────── */}
      {selectedCourse && form && (
        <Portal>
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/70 backdrop-blur-md animate-fadeIn">
            <div
              className="w-full max-w-lg rounded-3xl shadow-2xl border overflow-hidden animate-scaleIn"
              style={{
                backgroundColor: tx.surface,
                borderColor: tx.borderS,
                color: tx.primary,
              }}
            >
              <div
                className="px-6 py-5 flex items-center justify-between"
                style={{ borderBottom: `1px solid ${tx.borderS}` }}
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                    <Pencil className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold" style={{ color: tx.primary }}>
                      แก้ไขระดับชั้นของคอร์ส
                    </h3>
                    <p className="text-xs mt-0.5 line-clamp-1" style={{ color: tx.muted }}>
                      {selectedCourse.title}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeEditor}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-500/10 transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-5">
                {error && (
                  <div className="p-3.5 rounded-2xl bg-rose-500/10 text-rose-500 text-xs font-bold border border-rose-500/20 animate-shake">
                    {error}
                  </div>
                )}

                {/* Level Preset Dropdown */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
                    ระดับชั้นหลัก (Preset)
                  </label>
                  {levels.length === 0 ? (
                    <p className="text-xs p-3.5 rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/20 font-bold">
                      ยังไม่มีระดับชั้นเรียนในระบบ กรุณาเพิ่มระดับในหน้าระดับชั้นเรียนก่อน
                    </p>
                  ) : (
                    <select
                      value={form.level}
                      onChange={(e) => handleLevelChange(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                      style={{
                        backgroundColor: tx.elevated,
                        borderColor: tx.border,
                        color: tx.primary,
                      }}
                    >
                      {levels.map((lvl) => (
                        <option key={lvl.id} value={lvl.value}>
                          {lvl.label} ({lvl.value})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Label Override Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider" style={{ color: tx.muted }}>
                    ป้ายกำกับที่แสดงผล (Custom Label)
                  </label>
                  <input
                    type="text"
                    value={form.levelLabel}
                    onChange={(e) => setForm({ ...form, levelLabel: e.target.value })}
                    placeholder="เช่น ม.4, ประถมปลาย หรือ ปูพื้นฐาน"
                    required
                    className="w-full px-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    style={{
                      backgroundColor: tx.elevated,
                      borderColor: tx.border,
                      color: tx.primary,
                    }}
                  />
                  <p className="text-[11px]" style={{ color: tx.muted }}>
                    ชื่อนี้จะแสดงบนการ์ดคอร์สและหน้ารายละเอียดคอร์สสำหรับผู้เรียน
                  </p>
                </div>

                <div
                  className="flex items-center justify-end gap-3 pt-3"
                  style={{ borderTop: `1px solid ${tx.borderS}` }}
                >
                  <button
                    type="button"
                    onClick={closeEditor}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold border hover:bg-slate-500/10 cursor-pointer transition-all"
                    style={{
                      backgroundColor: tx.elevated,
                      borderColor: tx.borderS,
                      color: tx.secondary,
                    }}
                  >
                    ยกเลิก
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 disabled:opacity-50 flex items-center gap-2 cursor-pointer transition-all"
                  >
                    <Check className="h-4 w-4" />
                    <span>{saving ? "กำลังบันทึก..." : "บันทึกข้อมูล"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}

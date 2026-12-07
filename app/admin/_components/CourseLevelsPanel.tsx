import React, { useState } from "react";
import { Search, X } from "lucide-react";
import { apiFetch } from "../../../lib/api";
import { alert as swalAlert, toast } from "../../../lib/swal";
import type { Course, CourseLevelOption } from "../../context/UserContext";
import { Portal } from "@/app/components/Portal";
import { lg, panelStyle, btn, inputClass, inputStyle, SectionHead } from "../../components/ledger";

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

  const th = "px-3 py-2.5 text-xs font-normal";

  return (
    <div className="lg-stagger flex flex-col gap-8">
      {/* ── 1. Level presets ─────────────────────────────────── */}
      <section style={panelStyle}>
        <SectionHead n={1} title="ระดับชั้นในระบบ" meta={`${levels.length} ระดับ`} />
        <p className="m-0 px-6 pt-3 text-[13px]" style={{ color: lg.muted }}>
          ระดับที่กำหนดที่นี่จะแสดงให้ครูและผู้ดูแลเลือกเมื่อสร้างหรือจัดการคอร์ส
        </p>

        {levels.length === 0 ? (
          <p className="m-0 px-6 py-5 text-sm" style={{ color: lg.ink2 }}>
            ยังไม่มีระดับชั้นในระบบ — เพิ่มระดับแรกจากแบบฟอร์มด้านล่าง
          </p>
        ) : (
          <>
            <div className="pt-2 md:hidden">
              {levels.map((lvl) => {
                const matched = courses.filter((c) => c.level === lvl.value).length;
                return (
                  <div
                    key={lvl.id}
                    className="lg-row flex items-center justify-between gap-3 px-5 py-3"
                    style={{ borderTop: `1px solid ${lg.lineSoft}` }}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[15px] font-normal">{lvl.label}</div>
                      <div className="num text-xs" style={{ color: lg.muted }}>
                        รหัส {lvl.value} · {matched} คอร์ส
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteLevel(lvl.id, lvl.label)}
                      className="min-h-9 shrink-0 cursor-pointer px-2 text-[13px] hover:underline"
                      style={{ color: lg.danger }}
                      aria-label={`ลบระดับ ${lvl.label}`}
                    >
                      ลบ
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="hidden overflow-x-auto pt-2 md:block">
            <table className="w-full min-w-[480px] border-collapse text-sm">
              <thead>
                <tr className="text-left" style={{ color: lg.muted }}>
                  <th className={`${th} pl-6`}>ชื่อที่แสดง</th>
                  <th className={th}>รหัส</th>
                  <th className={`${th} text-right`}>คอร์ส</th>
                  <th className={`${th} pr-6 text-right`}>
                    <span className="sr-only">จัดการ</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {levels.map((lvl) => {
                  const matched = courses.filter((c) => c.level === lvl.value).length;
                  return (
                    <tr key={lvl.id} className="lg-row" style={{ borderTop: `1px solid ${lg.lineSoft}` }}>
                      <td className="py-2.5 pl-6 pr-3 font-normal">{lvl.label}</td>
                      <td className="num px-3 py-2.5 text-[13px]" style={{ color: lg.muted }}>
                        {lvl.value}
                      </td>
                      <td className="num px-3 py-2.5 text-right">{matched}</td>
                      <td className="py-1.5 pl-3 pr-6 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteLevel(lvl.id, lvl.label)}
                          className="min-h-9 cursor-pointer px-2 text-[13px] hover:underline"
                          style={{ color: lg.danger }}
                          aria-label={`ลบระดับ ${lvl.label}`}
                        >
                          ลบ
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}

        <form
          onSubmit={handleAddLevel}
          className="flex flex-col gap-2.5 px-6 py-4 md:flex-row md:items-end"
          style={{ borderTop: `1px solid ${lg.lineSoft}` }}
        >
          <label className="flex flex-col gap-1 md:w-48">
            <span className="text-xs" style={{ color: lg.muted }}>
              รหัสระดับ
            </span>
            <input
              type="text"
              value={newLevelValue}
              onChange={(e) => setNewLevelValue(e.target.value)}
              placeholder="m4, p6"
              required
              className={`${inputClass} num`}
              style={inputStyle}
            />
          </label>
          <label className="flex flex-1 flex-col gap-1">
            <span className="text-xs" style={{ color: lg.muted }}>
              ชื่อที่แสดง
            </span>
            <input
              type="text"
              value={newLevelLabel}
              onChange={(e) => setNewLevelLabel(e.target.value)}
              placeholder="มัธยมศึกษาปีที่ 4 (ม.4)"
              required
              className={inputClass}
              style={inputStyle}
            />
          </label>
          <button
            type="submit"
            disabled={addingLevel || !newLevelValue.trim() || !newLevelLabel.trim()}
            className={btn.base}
            style={btn.ink}
          >
            {addingLevel ? "กำลังเพิ่ม…" : "+ เพิ่มระดับชั้น"}
          </button>
        </form>
      </section>

      {/* ── 2. Course → level assignment ─────────────────────── */}
      <section style={panelStyle}>
        <SectionHead n={2} title="ระดับชั้นของแต่ละคอร์ส" meta={`${courses.length} คอร์ส`}>
          <label
            className="flex min-h-9 flex-[0_1_300px] items-center gap-2 rounded px-2.5"
            style={{ border: `1px solid ${lg.line}` }}
          >
            <Search className="h-[15px] w-[15px] shrink-0" style={{ color: lg.muted }} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="ค้นหาคอร์ส"
              placeholder="ชื่อคอร์ส, ครู หรือระดับ"
              className="w-full bg-transparent text-sm outline-none"
              style={{ color: lg.ink }}
            />
          </label>
        </SectionHead>

        <div className="md:hidden">
          {filteredCourses.length === 0 ? (
            <div className="px-5 py-6 text-[15px]" style={{ borderTop: `1px solid ${lg.lineSoft}`, color: lg.ink2 }}>
              {search ? `ไม่มีคอร์สที่ตรงกับ “${search}”` : "ยังไม่มีคอร์สในระบบ"}
            </div>
          ) : (
            filteredCourses.map((course) => (
              <div
                key={course.id}
                className="lg-row flex items-center justify-between gap-3 px-5 py-3.5"
                style={{ borderTop: `1px solid ${lg.lineSoft}` }}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="truncate text-[15px] font-normal">{course.title}</div>
                  <div className="text-xs" style={{ color: lg.ink2 }}>
                    ผู้สอน: {course.instructor}
                  </div>
                  <div className="num text-xs" style={{ color: lg.muted }}>
                    {course.levelLabel || "ไม่ระบุ"} ({course.level || "—"}) · {course.lessonsCount} บทเรียน
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openEditor(course)}
                  className="min-h-9 shrink-0 cursor-pointer px-2 text-[13px] hover:underline"
                  style={{ color: lg.accent }}
                  aria-label={`แก้ไขระดับชั้นของ ${course.title}`}
                >
                  แก้ไข
                </button>
              </div>
            ))
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[680px] border-collapse text-sm">
            <thead>
              <tr className="text-left" style={{ color: lg.muted }}>
                <th className={`${th} pl-6`}>คอร์ส</th>
                <th className={th}>ผู้สอน</th>
                <th className={th}>ระดับชั้น</th>
                <th className={`${th} text-right`}>บทเรียน</th>
                <th className={`${th} pr-6 text-right`}>
                  <span className="sr-only">จัดการ</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses.length === 0 ? (
                <tr style={{ borderTop: `1px solid ${lg.lineSoft}` }}>
                  <td colSpan={5} className="px-6 py-7 text-[15px]" style={{ color: lg.ink2 }}>
                    {search ? `ไม่มีคอร์สที่ตรงกับ “${search}”` : "ยังไม่มีคอร์สในระบบ"}
                  </td>
                </tr>
              ) : (
                filteredCourses.map((course) => (
                  <tr key={course.id} className="lg-row" style={{ borderTop: `1px solid ${lg.lineSoft}` }}>
                    <td className="py-2.5 pl-6 pr-3 font-normal">{course.title}</td>
                    <td className="px-3 py-2.5" style={{ color: lg.ink2 }}>
                      {course.instructor}
                    </td>
                    <td className="px-3 py-2.5">
                      {course.levelLabel || "ไม่ระบุ"}{" "}
                      <span className="num text-xs" style={{ color: lg.muted }}>
                        {course.level || "—"}
                      </span>
                    </td>
                    <td className="num px-3 py-2.5 text-right">{course.lessonsCount}</td>
                    <td className="py-1.5 pl-3 pr-6 text-right">
                      <button
                        type="button"
                        onClick={() => openEditor(course)}
                        className="min-h-9 cursor-pointer px-2 text-[13px] hover:underline"
                        style={{ color: lg.accent }}
                        aria-label={`แก้ไขระดับชั้นของ ${course.title}`}
                      >
                        แก้ไข
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Course level edit modal ──────────────────────────── */}
      {selectedCourse && form && (
        <Portal>
          <div className="lg-scope lg-modal-backdrop fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="course-level-title"
              className="lg-modal w-full max-w-lg"
              style={{ ...panelStyle, boxShadow: "0 24px 48px rgba(0,0,0,0.18)" }}
            >
              <div
                className="flex items-start justify-between gap-3 px-6 py-4"
                style={{ borderBottom: `1px solid ${lg.ink}` }}
              >
                <div className="min-w-0">
                  <h3 id="course-level-title" className="m-0 text-xl font-medium">
                    แก้ไขระดับชั้นของคอร์ส
                  </h3>
                  <p className="m-0 mt-0.5 truncate text-[13px]" style={{ color: lg.muted }}>
                    {selectedCourse.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeEditor}
                  aria-label="ปิด"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded"
                  style={{ color: lg.ink2 }}
                >
                  <X className="h-5 w-5" strokeWidth={1.6} />
                </button>
              </div>

              <form onSubmit={handleSave} className="flex flex-col gap-5 p-6">
                {error && (
                  <p
                    role="alert"
                    className="m-0 rounded px-3 py-2.5 text-sm"
                    style={{ border: `1px solid ${lg.danger}`, color: lg.danger }}
                  >
                    {error}
                  </p>
                )}

                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px]" style={{ color: lg.muted }}>
                    ระดับชั้นหลัก
                  </span>
                  {levels.length === 0 ? (
                    <span className="text-sm" style={{ color: lg.ink2 }}>
                      ยังไม่มีระดับชั้นในระบบ — เพิ่มในหัวข้อ 01 ก่อน
                    </span>
                  ) : (
                    <select
                      value={form.level}
                      onChange={(e) => handleLevelChange(e.target.value)}
                      className={`${inputClass} cursor-pointer`}
                      style={inputStyle}
                    >
                      {levels.map((lvl) => (
                        <option key={lvl.id} value={lvl.value}>
                          {lvl.label} ({lvl.value})
                        </option>
                      ))}
                    </select>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px]" style={{ color: lg.muted }}>
                    ป้ายกำกับที่แสดงผล
                  </span>
                  <input
                    type="text"
                    value={form.levelLabel}
                    onChange={(e) => setForm({ ...form, levelLabel: e.target.value })}
                    placeholder="เช่น ม.4, ประถมปลาย หรือ ปูพื้นฐาน"
                    required
                    className={inputClass}
                    style={inputStyle}
                  />
                  <span className="text-xs" style={{ color: lg.muted }}>
                    ชื่อนี้จะแสดงบนการ์ดคอร์สและหน้ารายละเอียดคอร์สสำหรับผู้เรียน
                  </span>
                </label>

                <div className="flex justify-end gap-2.5 pt-4" style={{ borderTop: `1px solid ${lg.lineSoft}` }}>
                  <button type="button" onClick={closeEditor} className={btn.base} style={btn.ghost}>
                    ยกเลิก
                  </button>
                  <button type="submit" disabled={saving} className={btn.base} style={btn.primary}>
                    {saving ? "กำลังบันทึก…" : "บันทึก"}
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

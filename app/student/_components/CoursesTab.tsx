import React from "react";
import { lg, panelStyle, btn, inputClass, inputStyle, SectionHead } from "../../components/ledger";
import type { Course } from "../../context/UserContext";

type StudentTab = "dashboard" | "courses" | "study" | "profile";

interface CoursesTabProps {
  courses: Course[];
  filtered: Course[];
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  levelFilter: string;
  setLevelFilter: React.Dispatch<React.SetStateAction<string>>;
  setSelectedCourseId: React.Dispatch<React.SetStateAction<string | null>>;
  setTab: (tab: StudentTab) => void;
  handleEnroll: (courseId: string, requiresCode: boolean) => void;
}

export function CoursesTab({
  courses, filtered, search, setSearch, levelFilter, setLevelFilter, setSelectedCourseId, setTab, handleEnroll,
}: CoursesTabProps) {
  const levelsMap: Record<string, string> = {};
  courses.forEach((c) => {
    if (c.level && c.level !== "all") levelsMap[c.level] = c.levelLabel || c.level;
  });
  const levelsList = [{ code: "all", label: "ทั้งหมด" }, ...Object.entries(levelsMap).map(([code, label]) => ({ code, label }))];

  return (
    <div className="lg-stagger flex flex-col gap-6 text-left">
      <section aria-label="ค้นหา" className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 className="m-0 text-2xl font-medium">คอร์สทั้งหมด</h1>
          <p className="num mb-0 mt-1 text-[13px]" style={{ color: lg.muted }}>
            แสดง {filtered.length} คอร์ส{filtered.length !== courses.length && ` จากที่เปิดให้ดู ${courses.length} คอร์ส`}
          </p>
        </div>

        <div role="group" aria-label="กรองตามชั้น" className="flex flex-wrap items-center gap-2">
          {levelsList.map(({ code, label }) => {
            const selected = levelFilter === code;
            return (
              <button
                key={code}
                type="button"
                aria-pressed={selected}
                onClick={() => setLevelFilter(code)}
                className="num min-h-9 cursor-pointer px-3 text-[13px]"
                style={{
                  borderRadius: 4,
                  border: `1px solid ${selected ? lg.ink : lg.line}`,
                  backgroundColor: selected ? lg.ink : lg.surface,
                  color: selected ? lg.onInk : lg.ink2,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </section>

      <div>
        <label htmlFor="course-search" className="sr-only">ค้นหาชื่อคอร์ส</label>
        <input
          id="course-search"
          type="search"
          placeholder="ค้นหาชื่อคอร์ส"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`${inputClass} lg-focus`}
          style={{ ...inputStyle, minHeight: 44, fontSize: 16 }}
        />
      </div>

      <section aria-label="รายการคอร์ส" style={panelStyle}>
        <SectionHead n={1} title="คอร์ส" meta={`${filtered.length} คอร์ส`} />
        {filtered.length === 0 ? (
          <p className="px-6 py-5 text-sm" style={{ color: lg.muted }}>
            ไม่มีคอร์สที่ตรงกับคำค้นหาหรือชั้นที่เลือก ลองเปลี่ยนคำค้นหา หรือเลือก “ทั้งหมด”
          </p>
        ) : (
          filtered.map((course, i) => (
            <div
              key={course.id}
              className="lg-row flex flex-wrap items-center gap-x-5 gap-y-3 px-6 py-4"
              style={i === filtered.length - 1 ? undefined : { borderBottom: `1px solid ${lg.lineSoft}` }}
            >
              <span className="num w-8 text-[13px]" style={{ color: lg.accent }}>{String(i + 1).padStart(2, "0")}</span>
              <div className="min-w-0 flex-1 basis-60">
                <div className="text-[15px] leading-snug">{course.title}</div>
                <div className="text-[13px]" style={{ color: lg.muted }}>
                  {course.levelLabel || "ทุกชั้นเรียน"} · ครู{course.instructor}
                </div>
              </div>
              <span className="num w-16 text-[13px]" style={{ color: lg.ink2 }}>{course.lessonsCount} บท</span>

              <div className="flex w-52 items-center justify-end gap-3">
                {course.isEnrolled ? (
                  <>
                    <span className="num text-xs" style={{ color: lg.accent }}>✓ ลงทะเบียนแล้ว</span>
                    <button
                      type="button"
                      className="num cursor-pointer text-xs hover:underline"
                      style={{ color: lg.accent }}
                      onClick={() => {
                        setSelectedCourseId(course.id);
                        setTab("study");
                      }}
                    >
                      เข้าห้องเรียน →
                    </button>
                  </>
                ) : course.isOpen ? (
                  <button type="button" onClick={() => handleEnroll(course.id, false)} className={btn.base} style={btn.primary}>
                    ลงทะเบียน
                  </button>
                ) : course.enrollCodeRequired ? (
                  <button type="button" onClick={() => handleEnroll(course.id, true)} className={btn.base} style={btn.ghost}>
                    กรอกรหัสลงทะเบียน
                  </button>
                ) : (
                  <span className="num text-xs" style={{ color: lg.muted }}>เฉพาะผู้ได้รับเชิญ</span>
                )}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

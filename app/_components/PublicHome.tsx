"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Moon, Sun } from "lucide-react";
import { useUser } from "../context/UserContext";
import { lg, panelStyle } from "../components/ledger";

interface PublicCourse {
  id: string;
  title: string;
  /** A level value, or "all" for a multi-class course. */
  level: string;
  levelLabel: string;
  instructor: string;
  lessonsCount: number;
}

interface PublicLevel {
  id: string;
  value: string;
  label: string;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Stagger index / extra delay for the .lg-rise, .lg-draw and .lg-stamp animations (see globals.css). */
const motion = (i = 0, delayMs = 0) => ({ "--i": i, "--d": `${delayMs}ms` }) as CSSProperties;

/** Flips to true once the element scrolls into view (used for .lg-reveal). */
function useReveal<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

/** A multi-class course belongs to every level. */
const inLevel = (course: PublicCourse, level: string) => course.level === "all" || course.level === level;

export function PublicHome() {
  const { darkMode, toggleDarkMode } = useUser();
  const [courses, setCourses] = useState<PublicCourse[]>([]);
  const [levels, setLevels] = useState<PublicLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [coursesRef, coursesInView] = useReveal<HTMLElement>();
  const [howRef, howInView] = useReveal<HTMLElement>();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/public/catalog")
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to load catalog");
        return response.json() as Promise<{ courses: PublicCourse[]; levels: PublicLevel[] }>;
      })
      .then((data) => {
        if (cancelled) return;
        setCourses(data.courses);
        setLevels(data.levels);
      })
      .catch(() => {
        if (cancelled) return;
        setCourses([]);
        setLevels([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const selectedLabel = levels.find((l) => l.value === selectedLevel)?.label;
  const shownCourses = selectedLevel === "all" ? courses : courses.filter((c) => inLevel(c, selectedLevel));
  const levelRange =
    levels.length === 0
      ? null
      : levels.length === 1
        ? levels[0].label
        : `${levels[0].label} – ${levels[levels.length - 1].label}`;

  const courseLevelLabel = (course: PublicCourse) =>
    course.level === "all"
      ? "ทุกชั้น"
      : course.levelLabel || levels.find((l) => l.value === course.level)?.label || course.level;

  const pickLevel = (value: string) => {
    setSelectedLevel(value);
    document.getElementById("courses")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const tabs = [{ value: "all", label: "ทั้งหมด" }, ...levels.map((l) => ({ value: l.value, label: l.label }))];

  return (
    <div className="ledger-page flex min-h-screen flex-col">
      {/* ── Header ─────────────────────────────────────────────── */}
      <header style={{ backgroundColor: lg.ground, borderBottom: `1px solid ${lg.ink}` }}>
        <div className="mx-auto flex min-h-16 max-w-[1180px] flex-wrap items-center gap-x-7 gap-y-2 px-4 sm:px-8">
          <Link href="/" className="text-[19px] font-semibold tracking-tight" style={{ color: lg.ink }}>
            Math by Seng
          </Link>
          <nav aria-label="เมนูหลัก" className="hidden flex-1 gap-1 md:flex">
            <a href="#courses" className="px-3 py-2.5 text-[15px]" style={{ color: lg.ink2 }}>
              รายวิชา
            </a>
            <a href="#how" className="px-3 py-2.5 text-[15px]" style={{ color: lg.ink2 }}>
              เริ่มเรียนอย่างไร
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
              title={darkMode ? "เปลี่ยนเป็นโหมดสว่าง" : "เปลี่ยนเป็นโหมดมืด"}
              className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded"
              style={{ color: lg.ink2 }}
            >
              {darkMode ? <Sun className="h-[18px] w-[18px]" strokeWidth={1.6} /> : <Moon className="h-[18px] w-[18px]" strokeWidth={1.6} />}
            </button>
            <Link
              href="/signup"
              className="hidden min-h-11 items-center px-3.5 text-[15px] sm:inline-flex"
              style={{ color: lg.ink }}
            >
              สมัครสมาชิก
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center rounded px-[18px] text-[15px]"
              style={{ backgroundColor: lg.ink, color: lg.onInk }}
            >
              เข้าสู่ระบบ
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1180px] flex-1 flex-col gap-[72px] px-4 pb-[72px] pt-14 sm:px-8">
        {/* ── Hero: notebook cover label + table of contents ─────── */}
        <section aria-labelledby="hero-title" className="flex flex-wrap items-start gap-10">
          <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-7">
            <div>
              <h1
                id="hero-title"
                className="m-0 text-[40px] font-semibold leading-[1.15] tracking-tight sm:text-[52px]"
                style={{ color: lg.ink }}
              >
                <span className="lg-rise block" style={motion(0)}>
                  เปิดสมุด เลือกวิชา
                </span>
                <span className="lg-rise block" style={motion(1)}>
                  แล้วเริ่มเรียนได้เลย
                </span>
              </h1>
              <p
                className="lg-rise m-0 mt-[18px] max-w-[560px] text-lg leading-[1.7]"
                style={{ color: lg.ink2, ...motion(2) }}
              >
                รายวิชาออนไลน์หลายวิชา{levelRange ? ` ตั้งแต่ ${levelRange.replace(" – ", " ถึง ")}` : ""} ดูบทเรียน
                ส่งงาน และทำแบบทดสอบได้ในที่เดียว
              </p>
            </div>

            <div
              className="lg-stamp max-w-[520px] rounded-md"
              style={{
                backgroundColor: lg.surface,
                border: `1.5px solid ${lg.ink}`,
                boxShadow: `6px 6px 0 ${lg.ink}`,
                ...motion(0, 260),
              }}
            >
              <div
                className="flex items-baseline justify-between px-5 py-3"
                style={{ borderBottom: `1.5px solid ${lg.ink}` }}
              >
                <span className="text-[15px] font-medium">สมุดเรียน</span>
                <span className="num text-xs" style={{ color: lg.muted }}>
                  Math by Seng
                </span>
              </div>
              <dl className="m-0 flex flex-col px-5 pb-5 pt-2">
                {[
                  {
                    k: "ชื่อ",
                    v: (
                      <span style={{ color: lg.muted }}>
                        ของคุณ
                        <span aria-hidden="true" className="lg-caret" />
                      </span>
                    ),
                  },
                  {
                    k: "วิชา",
                    v: (
                      <>
                        ทุกวิชาที่เปิดสอน{" "}
                        <span className="num text-[13px]" style={{ color: lg.muted }}>
                          ({loading ? "—" : courses.length})
                        </span>
                      </>
                    ),
                  },
                  { k: "ชั้น", v: loading ? "—" : (levelRange ?? "ยังไม่ประกาศ") },
                ].map((row, i) => (
                  <div key={row.k} className="relative flex items-baseline gap-3.5 py-3">
                    <dt className="lg-rise w-11 text-sm" style={{ color: lg.muted, ...motion(i, 620) }}>
                      {row.k}
                    </dt>
                    <dd className="lg-rise m-0 flex-1 text-base" style={motion(i, 680)}>
                      {row.v}
                    </dd>
                    <span
                      aria-hidden="true"
                      className="lg-draw absolute inset-x-0 bottom-0"
                      style={{ borderBottom: `1px dotted ${lg.muted}`, ...motion(i, 560) }}
                    />
                  </div>
                ))}
                <div className="lg-rise mt-5 flex flex-wrap gap-2.5" style={motion(0, 900)}>
                  <Link
                    href="/signup"
                    className="inline-flex min-h-[46px] items-center rounded px-5 text-[15px] font-medium"
                    style={{ backgroundColor: lg.accent, color: lg.onAccent }}
                  >
                    สมัครสมาชิก
                  </Link>
                  <a
                    href="#courses"
                    className="inline-flex min-h-[46px] items-center rounded px-[18px] text-[15px]"
                    style={{ border: `1px solid ${lg.line}`, backgroundColor: lg.surface, color: lg.ink }}
                  >
                    ดูรายวิชาก่อน
                  </a>
                </div>
              </dl>
            </div>
          </div>

          <aside
            aria-labelledby="toc-title"
            className="lg-rise min-w-0 flex-[1_1_340px]"
            style={{ ...panelStyle, ...motion(0, 160) }}
          >
            <div
              className="flex items-baseline justify-between px-6 py-[18px]"
              style={{ borderBottom: `1px solid ${lg.ink}` }}
            >
              <h2 id="toc-title" className="m-0 text-xl font-medium">
                สารบัญ
              </h2>
              <span className="num text-xs" style={{ color: lg.muted }}>
                {loading ? "—" : levels.length} ระดับชั้น
              </span>
            </div>
            {loading ? (
              Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="px-6 py-3.5" style={{ borderBottom: `1px solid ${lg.track}` }}>
                  <div className="h-4 w-2/3 rounded skeleton-text" />
                </div>
              ))
            ) : levels.length === 0 ? (
              <p className="m-0 px-6 py-5 text-sm" style={{ color: lg.ink2 }}>
                ยังไม่มีระดับชั้นที่ประกาศ
              </p>
            ) : (
              <ol className="m-0 list-none p-0">
                {levels.map((level, i) => (
                  <li key={level.id} className="lg-rise" style={motion(Math.min(i, 12), 320)}>
                    <button
                      type="button"
                      onClick={() => pickLevel(level.value)}
                      className="lg-row flex w-full cursor-pointer items-baseline gap-2.5 px-6 py-[11px] text-left"
                      style={{ borderBottom: `1px solid ${lg.track}`, color: lg.ink }}
                    >
                      <span className="num w-[22px] text-xs" style={{ color: lg.muted }}>
                        {pad2(i + 1)}
                      </span>
                      <span className="text-base font-normal">{level.label}</span>
                      <span aria-hidden="true" className="flex-1 -translate-y-1">
                        <span
                          className="lg-draw block"
                          style={{ borderBottom: `1px dotted ${lg.muted}`, ...motion(Math.min(i, 12), 420) }}
                        />
                      </span>
                      <span className="num text-[13px]">
                        {courses.filter((c) => inLevel(c, level.value)).length} วิชา
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </aside>
        </section>

        {/* ── 01 Courses ─────────────────────────────────────────── */}
        <section
          ref={coursesRef}
          id="courses"
          aria-labelledby="courses-title"
          className={`lg-reveal scroll-mt-6 ${coursesInView ? "is-in" : ""}`}
          style={panelStyle}
        >
          <div
            className="flex flex-wrap items-baseline gap-x-3.5 gap-y-2 px-6 py-[18px]"
            style={{ borderBottom: `1px solid ${lg.ink}` }}
          >
            <span className="num text-[13px] font-semibold" style={{ color: lg.accent }}>
              01
            </span>
            <h2 id="courses-title" className="m-0 text-[22px] font-medium">
              รายวิชาที่เปิดสอน
            </h2>
            <span className="num text-[13px]" style={{ color: lg.muted }}>
              {loading ? "—" : shownCourses.length} วิชา · {selectedLabel ?? "ทุกระดับชั้น"}
            </span>
          </div>

          {levels.length > 0 && (
            <div
              role="tablist"
              aria-label="เลือกระดับชั้น"
              className="flex gap-0.5 overflow-x-auto px-4"
              style={{ borderBottom: `1px solid ${lg.lineSoft}` }}
            >
              {tabs.map((tab) => {
                const on = tab.value === selectedLevel;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setSelectedLevel(tab.value)}
                    className="shrink-0 cursor-pointer px-3 pb-2.5 pt-3 text-[15px]"
                    style={{
                      color: on ? lg.ink : lg.ink2,
                      fontWeight: on ? 500 : 300,
                      borderBottom: `2px solid ${on ? lg.accent : "transparent"}`,
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}

          {loading ? (
            Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="px-6 py-5" style={{ borderBottom: `1px solid ${lg.track}` }}>
                <div className="h-4 w-1/2 rounded skeleton-text" />
                <div className="mt-2 h-3 w-1/4 rounded skeleton-text" />
              </div>
            ))
          ) : shownCourses.length === 0 ? (
            <p className="m-0 px-6 py-7 text-[15px]" style={{ color: lg.ink2 }}>
              {courses.length === 0 ? "ยังไม่มีรายวิชาที่เปิดสอน" : "ยังไม่มีรายวิชาในระดับชั้นนี้"}
            </p>
          ) : (
            // Re-keyed so the rows replay their stagger on every tab change and when the section first appears.
            <ol key={`${selectedLevel}-${coursesInView}`} className="m-0 list-none p-0">
              {shownCourses.map((course, i) => (
                <li
                  key={course.id}
                  className="lg-row lg-rise group flex flex-wrap items-center gap-x-5 gap-y-2.5 px-6 py-4"
                  style={{ borderBottom: `1px solid ${lg.track}`, ...motion(Math.min(i, 10), 80) }}
                >
                  <span className="num w-[22px] text-xs" style={{ color: lg.muted }}>
                    {pad2(i + 1)}
                  </span>
                  <div className="min-w-0 flex-[1_1_280px]">
                    <h3 className="m-0 text-[17px] font-normal">{course.title}</h3>
                    <p className="m-0 mt-0.5 text-[13px]" style={{ color: lg.muted }}>
                      ผู้สอน {course.instructor}
                    </p>
                  </div>
                  <span className="w-[90px] text-sm">{courseLevelLabel(course)}</span>
                  <span className="num w-[84px] text-[13px]" style={{ color: lg.muted }}>
                    {course.lessonsCount} บทเรียน
                  </span>
                  <Link
                    href="/login"
                    className="inline-flex min-h-11 items-center text-sm hover:underline"
                    style={{ color: lg.accent }}
                  >
                    เข้าสู่ระบบเพื่อเรียน
                    <span
                      aria-hidden="true"
                      className="ml-1 inline-block transition-transform duration-200 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* ── 02 How to start ────────────────────────────────────── */}
        <section
          ref={howRef}
          id="how"
          aria-labelledby="how-title"
          className={`lg-reveal scroll-mt-6 ${howInView ? "is-in" : ""}`}
        >
          <div className="flex items-baseline gap-3.5 pb-3.5" style={{ borderBottom: `1px solid ${lg.ink}` }}>
            <span className="num text-[13px] font-semibold" style={{ color: lg.accent }}>
              02
            </span>
            <h2 id="how-title" className="m-0 text-[22px] font-medium">
              เริ่มเรียนอย่างไร
            </h2>
          </div>
          <ol className="m-0 grid list-none grid-cols-1 p-0 md:grid-cols-3">
            {[
              { t: "สมัครสมาชิก", d: "กรอกชื่อ อีเมล และเลือกว่าจะสมัครเป็นนักเรียนหรือครูผู้สอน" },
              { t: "รอผู้ดูแลอนุมัติ", d: "ผู้ดูแลระบบจะตรวจคำขอ แล้วเปิดบัญชีให้คุณเข้าใช้งาน" },
              { t: "เข้าเรียน", d: "เห็นรายวิชาตามระดับชั้นของคุณ เรียนบทเรียน ส่งงาน และทำแบบทดสอบ" },
            ].map((step, i) => (
              <li
                key={step.t}
                className={`py-6 md:px-6 ${i === 0 ? "md:pl-0" : ""} ${i === 2 ? "md:pr-0" : "md:border-r"} ${
                  i > 0 ? "border-t md:border-t-0" : ""
                }`}
                style={{ borderColor: lg.lineSoft }}
              >
                <div
                  key={String(howInView)}
                  className={`num text-4xl font-medium ${howInView ? "lg-rise" : ""}`}
                  style={motion(i, 200)}
                >
                  {i + 1}
                </div>
                <h3 className="m-0 mb-1.5 mt-1.5 text-lg font-medium">{step.t}</h3>
                <p className="m-0 text-[15px] leading-[1.7]" style={{ color: lg.ink2 }}>
                  {step.d}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer style={{ borderTop: `1px solid ${lg.line}` }}>
        <div
          className="mx-auto flex max-w-[1180px] flex-wrap justify-between gap-2 px-4 py-5 text-[13px] sm:px-8"
          style={{ color: lg.muted }}
        >
          <span>Math by Seng</span>
          <span className="num">© {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
